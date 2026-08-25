import { describe, expect, it } from "vitest";
import { emptyReviewState, reviewStateSchema } from "./review-state";

describe("review state contract", () => {
  it("accepts the empty persisted state", () => {
    expect(reviewStateSchema.parse(emptyReviewState)).toEqual(emptyReviewState);
  });

  it("accepts an auditable approved recommendation", () => {
    const state = {
      decisions: { "rec-accessibility": "approved" },
      drafts: { "rec-accessibility": "Approved accessible entry copy" },
      publishedEventIds: ["midnight-echoes"],
      activity: [{ id: "activity-1", eventId: "midnight-echoes", action: "approved", label: "Accessibility copy approved", at: "2026-08-20T12:00:00.000Z" }],
      aiRuns: [{ id: "run-1", eventId: "midnight-echoes", provider: "local", model: "deterministic-demo-v1", promptVersion: "eventops-recommendations-v1", retrievedChunkIds: ["accessibility-entry-01"], recommendationCount: 1, latencyMs: 2, inputTokens: 0, outputTokens: 0, createdAt: "2026-08-20T12:00:00.000Z" }],
    };
    expect(reviewStateSchema.parse(state).activity[0].action).toBe("approved");
    expect(reviewStateSchema.parse(state).aiRuns[0].promptVersion).toBe("eventops-recommendations-v1");
  });

  it("rejects unrecognized workflow actions", () => {
    expect(() => reviewStateSchema.parse({ ...emptyReviewState, activity: [{ id: "1", eventId: "event", action: "auto-published", label: "Unsafe", at: "now" }] })).toThrow();
  });
});
