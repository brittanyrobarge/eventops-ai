import { describe, expect, it } from "vitest";
import { briefingToText, buildClientBriefing } from "./briefing";
import { emptyReviewState } from "./review-state";

describe("client opportunity briefing", () => {
  it("summarizes the full upcoming-event portfolio", () => {
    const briefing = buildClientBriefing(emptyReviewState, new Date("2026-08-20T12:00:00.000Z"));
    expect(briefing.metrics.upcomingEvents).toBe(6);
    expect(briefing.opportunities.length).toBeGreaterThan(0);
    expect(briefing.readyEvents.length).toBeGreaterThan(0);
    expect(briefing.periodLabel).toContain("August 20, 2026");
  });

  it("prioritizes the lowest-readiness event first", () => {
    const briefing = buildClientBriefing(emptyReviewState);
    expect(briefing.opportunities[0].title).toBe("The Midnight Echoes");
  });

  it("reflects approved and published workflow outcomes", () => {
    const briefing = buildClientBriefing({ ...emptyReviewState, decisions: { "rec-parking": "approved" }, publishedEventIds: ["midnight-echoes"] });
    expect(briefing.metrics.reviewedImprovements).toBe(1);
    expect(briefing.metrics.publishReady).toBeGreaterThan(briefing.readyEvents.length);
  });

  it("creates a copy-ready client summary", () => {
    const text = briefingToText(buildClientBriefing(emptyReviewState));
    expect(text).toContain("Priority opportunities:");
    expect(text).toContain("Accessibility coverage:");
  });
});

