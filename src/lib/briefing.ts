import { events } from "./mock-data";
import { auditEvent, highestSeverity, readinessScore } from "./readiness";
import type { ReviewState } from "./review-state";

export type ClientBriefing = ReturnType<typeof buildClientBriefing>;

export function buildClientBriefing(state: ReviewState, now = new Date()) {
  const audited = events.map((event) => {
    const findings = auditEvent(event);
    const relatedActivity = state.activity.filter((entry) => entry.eventId === event.id);
    const approvedCount = relatedActivity.filter((entry) => entry.action === "approved").length;
    const escalatedCount = relatedActivity.filter((entry) => entry.action === "escalated").length;
    return {
      eventId: event.id,
      title: event.title,
      eventDate: event.eventDate,
      score: readinessScore(findings),
      severity: highestSeverity(findings),
      issueCount: findings.length,
      approvedCount,
      escalatedCount,
      published: state.publishedEventIds.includes(event.id),
      highlights: findings.slice(0, 3).map((finding) => finding.label),
      recommendedAction: findings.some((finding) => finding.code === "TICKET_URL_MISSING" || finding.code === "TIME_INFORMATION_CONFLICT")
        ? "Confirm authoritative ticketing details"
        : findings.length
          ? "Review prepared content improvements"
          : "No action needed",
    };
  });

  const scores = audited.map((event) => event.score);
  const accessibilityCoverage = Math.round((events.filter((event) => event.accessibilityGuidance).length / events.length) * 100);

  return {
    venue: "Harbor Center",
    periodLabel: `Week of ${new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }).format(now)}`,
    preparedAt: now.toISOString(),
    executiveSummary: `${audited.filter((event) => event.issueCount > 0).length} upcoming event pages have actionable opportunities. ${audited.filter((event) => event.severity === "critical").length} require source-data confirmation, while ${audited.filter((event) => event.issueCount === 0).length} are publish ready.`,
    metrics: {
      upcomingEvents: audited.length,
      averageReadiness: Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length),
      publishReady: audited.filter((event) => event.issueCount === 0 || event.published).length,
      accessibilityCoverage,
      reviewedImprovements: Object.values(state.decisions).filter((decision) => decision === "approved").length,
    },
    opportunities: audited.filter((event) => event.issueCount > 0).sort((a, b) => a.score - b.score),
    readyEvents: audited.filter((event) => event.issueCount === 0),
  };
}

export function briefingToText(briefing: ClientBriefing) {
  const lines = [
    `EventOps opportunity briefing — ${briefing.venue}`,
    briefing.periodLabel,
    "",
    briefing.executiveSummary,
    "",
    `Average readiness: ${briefing.metrics.averageReadiness}/100`,
    `Publish ready: ${briefing.metrics.publishReady}/${briefing.metrics.upcomingEvents}`,
    `Accessibility coverage: ${briefing.metrics.accessibilityCoverage}%`,
    "",
    "Priority opportunities:",
    ...briefing.opportunities.map((item) => `- ${item.title}: ${item.highlights.join(", ")} — ${item.recommendedAction}`),
  ];
  return lines.join("\n");
}
