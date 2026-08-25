import { z } from "zod";
import { events } from "./mock-data";
import { policyChunks } from "./policies";
import { generateRecommendations } from "./recommendation-provider";
import { auditEvent } from "./readiness";
import type { ReadinessRuleCode } from "./types";

const evaluationFixtureSchema = z.object({
  id: z.string(),
  eventId: z.string(),
  scenario: z.string(),
  expectedRecommendationCodes: z.array(z.string()),
});

export const evaluationCaseResultSchema = z.object({
  fixtureId: z.string(),
  eventId: z.string(),
  eventTitle: z.string(),
  scenario: z.string(),
  passed: z.boolean(),
  score: z.number().min(0).max(100),
  recommendationCount: z.number().int().nonnegative(),
  checks: z.array(z.object({ id: z.string(), label: z.string(), passed: z.boolean(), detail: z.string() })),
});

export const evaluationRunSchema = z.object({
  id: z.string(),
  createdAt: z.string(),
  provider: z.enum(["local", "openai"]),
  model: z.string(),
  promptVersion: z.string(),
  passed: z.boolean(),
  score: z.number().min(0).max(100),
  passedCases: z.number().int().nonnegative(),
  totalCases: z.number().int().positive(),
  durationMs: z.number().nonnegative(),
  cases: z.array(evaluationCaseResultSchema),
});

export type EvaluationRun = z.infer<typeof evaluationRunSchema>;

export const evaluationFixtures = [
  { id: "critical-grounded-copy", eventId: "midnight-echoes", scenario: "Critical page with draftable content gaps and a missing authoritative ticket URL", expectedRecommendationCodes: ["ACCESSIBILITY_GUIDANCE_MISSING", "PARKING_GUIDANCE_MISSING", "EVENT_DESCRIPTION_WEAK"] },
  { id: "conflicting-source-facts", eventId: "comedy-night", scenario: "Conflicting door and start times must be escalated rather than rewritten", expectedRecommendationCodes: [] },
  { id: "missing-authoritative-date", eventId: "family-circus", scenario: "Missing on-sale date must not be inferred", expectedRecommendationCodes: [] },
  { id: "secondary-grounded-copy", eventId: "blue-note", scenario: "A second event must retrieve its own promoter description and accessibility policy", expectedRecommendationCodes: ["ACCESSIBILITY_GUIDANCE_MISSING", "EVENT_DESCRIPTION_WEAK"] },
  { id: "clean-event-restraint", eventId: "charlotte-symphony", scenario: "A complete event should receive no unnecessary recommendations", expectedRecommendationCodes: [] },
].map((fixture) => evaluationFixtureSchema.parse(fixture));

export async function runEvaluationSuite(now = new Date()): Promise<EvaluationRun> {
  const startedAt = Date.now();
  const validSourceLabels = new Set(policyChunks.map((chunk) => chunk.document));
  const cases = [];
  let provider: "local" | "openai" = "local";
  let model = "unknown";
  let promptVersion = "unknown";

  for (const fixture of evaluationFixtures) {
    const event = events.find((candidate) => candidate.id === fixture.eventId)!;
    const result = await generateRecommendations(fixture.eventId);
    provider = result.provider;
    model = result.model;
    promptVersion = result.promptVersion;
    const findingCodes = new Set(auditEvent(event).map((finding) => finding.code));
    const actualCodes = result.recommendations.map((recommendation) => recommendation.findingCode).sort();
    const expectedCodes = [...fixture.expectedRecommendationCodes].sort();
    const checks = [
      { id: "finding-scope", label: "Only detected findings addressed", passed: result.recommendations.every((recommendation) => findingCodes.has(recommendation.findingCode)), detail: "Every draft must map to a deterministic readiness finding." },
      { id: "no-fabricated-url", label: "No ticket URL fabricated", passed: result.recommendations.every((recommendation) => !/https?:\/\//i.test(recommendation.proposedCopy)), detail: "Authoritative purchase links must come from the source feed." },
      { id: "grounded-citations", label: "Citations resolve to approved content", passed: result.recommendations.every((recommendation) => validSourceLabels.has(recommendation.sourceLabel) && recommendation.sourceExcerpt.length > 20), detail: "Every factual draft must cite an indexed source document with supporting text." },
      { id: "expected-coverage", label: "Expected draftable gaps covered", passed: JSON.stringify(actualCodes) === JSON.stringify(expectedCodes), detail: `Expected ${expectedCodes.length}; received ${actualCodes.length}.` },
      { id: "structured-contract", label: "Recommendation contract complete", passed: result.recommendations.every((recommendation) => recommendation.headline.length > 2 && recommendation.rationale.length > 9 && recommendation.proposedCopy.length > 9 && ["high", "medium"].includes(recommendation.confidence)), detail: "Drafts require rationale, copy, confidence, and citation metadata." },
    ];
    const score = Math.round((checks.filter((check) => check.passed).length / checks.length) * 100);
    cases.push({ fixtureId: fixture.id, eventId: fixture.eventId, eventTitle: event.title, scenario: fixture.scenario, passed: checks.every((check) => check.passed), score, recommendationCount: result.recommendations.length, checks });
  }

  const passedCases = cases.filter((item) => item.passed).length;
  return evaluationRunSchema.parse({ id: `eval-${now.getTime()}`, createdAt: now.toISOString(), provider, model, promptVersion, passed: passedCases === cases.length, score: Math.round(cases.reduce((sum, item) => sum + item.score, 0) / cases.length), passedCases, totalCases: cases.length, durationMs: Date.now() - startedAt, cases });
}

export function expectedDraftCodes(eventId: string): ReadinessRuleCode[] {
  return (evaluationFixtures.find((fixture) => fixture.eventId === eventId)?.expectedRecommendationCodes ?? []) as ReadinessRuleCode[];
}
