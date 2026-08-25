import { describe, expect, it } from "vitest";
import { events } from "./mock-data";
import { auditEvent, highestSeverity, readinessScore } from "./readiness";

describe("event readiness", () => {
  it("finds deterministic gaps on the hero event", () => {
    const findings = auditEvent(events[0]);
    expect(findings.map((finding) => finding.code)).toEqual(expect.arrayContaining([
      "TICKET_URL_MISSING",
      "ACCESSIBILITY_GUIDANCE_MISSING",
      "PARKING_GUIDANCE_MISSING",
    ]));
    expect(highestSeverity(findings)).toBe("critical");
    expect(readinessScore(findings)).toBeGreaterThanOrEqual(0);
  });

  it("passes a complete event", () => {
    const findings = auditEvent(events[1]);
    expect(findings).toHaveLength(0);
    expect(readinessScore(findings)).toBe(100);
    expect(highestSeverity(findings)).toBe("ready");
  });

  it("detects conflicting doors and start times", () => {
    const findings = auditEvent(events[2]);
    expect(findings.some((finding) => finding.code === "TIME_INFORMATION_CONFLICT")).toBe(true);
  });
});

