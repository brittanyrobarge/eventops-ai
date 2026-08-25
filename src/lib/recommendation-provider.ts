import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import { events, recommendations as fallbackRecommendations } from "./mock-data";
import { policyChunks, retrievePolicyChunks } from "./policies";
import { generatedRecommendationListSchema } from "./recommendation-schema";
import { auditEvent } from "./readiness";
import { Recommendation } from "./types";

type RecommendationResult = {
  recommendations: Recommendation[];
  provider: "local" | "openai";
  model: string;
  retrievedChunkIds: string[];
  latencyMs: number;
  promptVersion: string;
  inputTokens: number;
  outputTokens: number;
};

export const PROMPT_VERSION = "eventops-recommendations-v1";

function localRecommendations(eventId: string, startedAt: number): RecommendationResult {
  const event = events.find((candidate) => candidate.id === eventId);
  if (!event) throw new Error("Event not found");
  const findingCodes = new Set(auditEvent(event).map((finding) => finding.code));
  const selected = fallbackRecommendations
    .filter((recommendation) => findingCodes.has(recommendation.findingCode))
    .filter((recommendation) => recommendation.findingCode !== "EVENT_DESCRIPTION_WEAK" || event.id === "midnight-echoes");

  if (findingCodes.has("EVENT_DESCRIPTION_WEAK") && event.id === "blue-note") {
    selected.push({
      id: `rec-description-${event.id}`,
      findingCode: "EVENT_DESCRIPTION_WEAK",
      headline: "Strengthen the mobile event summary",
      rationale: "A concise, specific description helps fans understand the experience before continuing to tickets.",
      proposedCopy: "Blue Note Sessions brings a rotating ensemble of regional jazz artists to Harbor Center for an intimate night of modern arrangements, improvisation, and reimagined standards.",
      sourceLabel: "Mock promoter feed · Blue Note Sessions",
      sourceExcerpt: "Blue Note Sessions brings a rotating ensemble of Charlotte jazz artists together for an intimate set blending modern arrangements, improvisation, and classic standards.",
      confidence: "high",
    });
  }

  return {
    recommendations: selected,
    provider: "local",
    model: "deterministic-demo-v1",
    retrievedChunkIds: selected.map((recommendation) => {
      if (recommendation.findingCode === "ACCESSIBILITY_GUIDANCE_MISSING") return "accessibility-entry-01";
      if (recommendation.findingCode === "PARKING_GUIDANCE_MISSING") return "parking-event-01";
      if (event.id === "blue-note") return "promoter-blue-note-01";
      return "promoter-artist-01";
    }),
    latencyMs: Date.now() - startedAt,
    promptVersion: PROMPT_VERSION,
    inputTokens: 0,
    outputTokens: 0,
  };
}

export async function generateRecommendations(eventId: string): Promise<RecommendationResult> {
  const startedAt = Date.now();
  const event = events.find((candidate) => candidate.id === eventId);
  if (!event) throw new Error("Event not found");

  const findings = auditEvent(event);
  const query = findings.map((finding) => `${finding.label} ${finding.detail}`).join(" ");
  const retrieved = retrievePolicyChunks(query, 5);

  if (!process.env.OPENAI_API_KEY) return localRecommendations(eventId, startedAt);

  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const model = process.env.OPENAI_MODEL ?? "gpt-5.4-nano";
  const response = await client.responses.parse({
    model,
    input: [
      {
        role: "system",
        content: "You draft concise event-page improvements for venue marketers. Use only the supplied source chunks. Never invent a URL, date, policy, or venue fact. Return no recommendation for a problem that cannot be fixed from the sources.",
      },
      {
        role: "user",
        content: JSON.stringify({ event, findings, sources: retrieved }),
      },
    ],
    text: { format: zodTextFormat(generatedRecommendationListSchema, "event_recommendations") },
  });

  const parsed = response.output_parsed;
  if (!parsed) throw new Error("The model returned no structured recommendation output");

  const availableChunks = new Map(policyChunks.map((chunk) => [chunk.id, chunk]));
  const validFindingCodes = new Set(findings.map((finding) => finding.code));
  const recommendations: Recommendation[] = parsed.recommendations
    .filter((item) => validFindingCodes.has(item.findingCode) && availableChunks.has(item.sourceChunkId))
    .map((item, index) => {
      const source = availableChunks.get(item.sourceChunkId)!;
      return {
        id: `openai-${eventId}-${index}`,
        findingCode: item.findingCode,
        headline: item.headline,
        rationale: item.rationale,
        proposedCopy: item.proposedCopy,
        sourceLabel: source.document,
        sourceExcerpt: source.text,
        confidence: item.confidence,
      };
    });

  return {
    recommendations,
    provider: "openai",
    model,
    retrievedChunkIds: retrieved.map((chunk) => chunk.id),
    latencyMs: Date.now() - startedAt,
    promptVersion: PROMPT_VERSION,
    inputTokens: response.usage?.input_tokens ?? 0,
    outputTokens: response.usage?.output_tokens ?? 0,
  };
}
