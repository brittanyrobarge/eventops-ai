import { NextResponse } from "next/server";
import { events } from "@/lib/mock-data";
import { auditEvent, highestSeverity, readinessScore } from "@/lib/readiness";

export async function GET() {
  return NextResponse.json({
    source: "mock-primary-ticketing-feed",
    syncedAt: new Date().toISOString(),
    events: events.map((event) => {
      const findings = auditEvent(event);
      return { ...event, readiness: { score: readinessScore(findings), severity: highestSeverity(findings), findings } };
    }),
  });
}
