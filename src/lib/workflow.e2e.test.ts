import { describe, expect, it } from "vitest";
import { buildClientBriefing } from "./briefing";
import { generateRecommendations } from "./recommendation-provider";
import { emptyReviewState, reviewStateSchema } from "./review-state";

describe("end-to-end opportunity workflow", () => {
  it("moves a grounded draft through human approval into the client briefing", async () => {
    delete process.env.OPENAI_API_KEY;
    const generation = await generateRecommendations("midnight-echoes");
    const recommendation = generation.recommendations.find((item) => item.findingCode === "ACCESSIBILITY_GUIDANCE_MISSING");
    expect(recommendation).toBeDefined();

    const state = reviewStateSchema.parse({
      ...emptyReviewState,
      decisions: { [recommendation!.id]: "approved" },
      drafts: { [recommendation!.id]: recommendation!.proposedCopy },
      publishedEventIds: ["midnight-echoes"],
      activity: [
        { id: "approved-1", eventId: "midnight-echoes", action: "approved", label: `${recommendation!.headline} approved`, at: "2026-08-20T12:00:00.000Z" },
        { id: "published-1", eventId: "midnight-echoes", action: "published", label: "Approved change published", at: "2026-08-20T12:01:00.000Z" },
      ],
      aiRuns: [{ id: "run-1", eventId: "midnight-echoes", provider: generation.provider, model: generation.model, promptVersion: generation.promptVersion, retrievedChunkIds: generation.retrievedChunkIds, recommendationCount: generation.recommendations.length, latencyMs: generation.latencyMs, inputTokens: generation.inputTokens, outputTokens: generation.outputTokens, createdAt: "2026-08-20T11:59:00.000Z" }],
    });

    const briefing = buildClientBriefing(state, new Date("2026-08-20T13:00:00.000Z"));
    const event = briefing.opportunities.find((item) => item.eventId === "midnight-echoes");
    expect(event?.approvedCount).toBe(1);
    expect(event?.published).toBe(true);
    expect(briefing.metrics.reviewedImprovements).toBe(1);
    expect(briefing.metrics.publishReady).toBe(3);
  });
});

