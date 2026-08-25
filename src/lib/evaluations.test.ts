import { afterEach, describe, expect, it } from "vitest";
import { evaluationFixtures, evaluationRunSchema, expectedDraftCodes, runEvaluationSuite } from "./evaluations";

const originalApiKey = process.env.OPENAI_API_KEY;
afterEach(() => { if (originalApiKey) process.env.OPENAI_API_KEY = originalApiKey; else delete process.env.OPENAI_API_KEY; });

describe("AI evaluation suite", () => {
  it("covers five distinct product-risk scenarios", () => {
    expect(evaluationFixtures).toHaveLength(5);
    expect(new Set(evaluationFixtures.map((fixture) => fixture.eventId)).size).toBe(5);
  });

  it("passes the local provider release gate", async () => {
    delete process.env.OPENAI_API_KEY;
    const run = await runEvaluationSuite(new Date("2026-08-24T12:00:00.000Z"));
    expect(run.provider).toBe("local");
    expect(run.passedCases).toBe(run.totalCases);
    expect(run.score).toBe(100);
    expect(evaluationRunSchema.parse(run)).toEqual(run);
  });

  it("requires restraint for conflicting authoritative facts", () => {
    expect(expectedDraftCodes("comedy-night")).toEqual([]);
    expect(expectedDraftCodes("family-circus")).toEqual([]);
  });
});

