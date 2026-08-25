import { describe, expect, it } from "vitest";
import { retrievePolicyChunks } from "./policies";

describe("policy retrieval", () => {
  it("ranks accessibility guidance for an accessibility query", () => {
    expect(retrievePolicyChunks("accessible entry and seating", 1)[0]?.id).toBe("accessibility-entry-01");
  });

  it("ranks parking guidance for an arrival query", () => {
    expect(retrievePolicyChunks("parking garage arrival directions", 1)[0]?.id).toBe("parking-event-01");
  });

  it("returns no chunks for an unrelated query", () => {
    expect(retrievePolicyChunks("weather forecast", 2)).toEqual([]);
  });
});

