import { afterEach, describe, expect, it } from "vitest";
import { generateRecommendations } from "./recommendation-provider";
import { auditEvent } from "./readiness";
import { events } from "./mock-data";
import { policyChunks } from "./policies";

const originalApiKey = process.env.OPENAI_API_KEY;

afterEach(() => {
  if (originalApiKey) process.env.OPENAI_API_KEY = originalApiKey;
  else delete process.env.OPENAI_API_KEY;
});

describe("recommendation contract", () => {
  it("uses the deterministic provider when no API key is configured", async () => {
    delete process.env.OPENAI_API_KEY;
    const result = await generateRecommendations("midnight-echoes");
    expect(result.provider).toBe("local");
    expect(result.recommendations).toHaveLength(3);
    expect(result.promptVersion).toBe("eventops-recommendations-v1");
    expect(result.inputTokens).toBe(0);
    expect(result.outputTokens).toBe(0);
  });

  it("only addresses findings detected by the rule engine", async () => {
    delete process.env.OPENAI_API_KEY;
    const result = await generateRecommendations("midnight-echoes");
    const validCodes = new Set(auditEvent(events[0]).map((finding) => finding.code));
    expect(result.recommendations.every((recommendation) => validCodes.has(recommendation.findingCode))).toBe(true);
  });

  it("returns source identifiers that exist in the approved corpus", async () => {
    delete process.env.OPENAI_API_KEY;
    const result = await generateRecommendations("midnight-echoes");
    const validChunkIds = new Set(policyChunks.map((chunk) => chunk.id));
    expect(result.retrievedChunkIds.every((id) => validChunkIds.has(id))).toBe(true);
  });

  it("does not fabricate a missing ticket URL", async () => {
    delete process.env.OPENAI_API_KEY;
    const result = await generateRecommendations("midnight-echoes");
    expect(result.recommendations.some((recommendation) => recommendation.findingCode === "TICKET_URL_MISSING")).toBe(false);
    expect(result.recommendations.some((recommendation) => /https?:\/\//.test(recommendation.proposedCopy))).toBe(false);
  });

  it("rejects an unknown event", async () => {
    delete process.env.OPENAI_API_KEY;
    await expect(generateRecommendations("unknown-event")).rejects.toThrow("Event not found");
  });

  it("supports every seeded event without relying on the model provider", async () => {
    delete process.env.OPENAI_API_KEY;
    const results = await Promise.all(events.map((event) => generateRecommendations(event.id)));
    expect(results).toHaveLength(events.length);
    expect(results.every((result) => result.provider === "local")).toBe(true);
  });

  it("drafts a source-grounded summary for Blue Note Sessions", async () => {
    delete process.env.OPENAI_API_KEY;
    const result = await generateRecommendations("blue-note");
    const description = result.recommendations.find((recommendation) => recommendation.findingCode === "EVENT_DESCRIPTION_WEAK");
    expect(description?.sourceLabel).toContain("Blue Note Sessions");
    expect(description?.proposedCopy).toContain("jazz");
  });
});
