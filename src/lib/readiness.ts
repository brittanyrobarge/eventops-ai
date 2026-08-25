import { EventRecord, ReadinessFinding } from "./types";

export function auditEvent(event: EventRecord): ReadinessFinding[] {
  const findings: ReadinessFinding[] = [];

  if (!event.ticketUrl) {
    findings.push({
      code: "TICKET_URL_MISSING",
      severity: "critical",
      label: "Ticket link missing",
      detail: "Fans cannot complete the primary conversion action.",
      penalty: 28,
    });
  }

  if (!event.onSaleAt) {
    findings.push({
      code: "ON_SALE_DATE_MISSING",
      severity: "warning",
      label: "On-sale date missing",
      detail: "The page cannot clearly communicate when tickets become available.",
      penalty: 12,
    });
  }

  if (!event.doorsAt || !event.startsAt) {
    findings.push({
      code: "TIME_INFORMATION_INCOMPLETE",
      severity: "warning",
      label: "Time information incomplete",
      detail: "Door and start times should both be visible to reduce day-of questions.",
      penalty: 12,
    });
  } else if (event.doorsAt >= event.startsAt) {
    findings.push({
      code: "TIME_INFORMATION_CONFLICT",
      severity: "critical",
      label: "Door and start times conflict",
      detail: "Doors must open before the advertised event start.",
      penalty: 24,
    });
  }

  if (!event.accessibilityGuidance) {
    findings.push({
      code: "ACCESSIBILITY_GUIDANCE_MISSING",
      severity: "warning",
      label: "Accessibility guidance missing",
      detail: "Guests cannot easily locate the venue's approved accessible-entry information.",
      penalty: 10,
    });
  }

  if (!event.parkingGuidance) {
    findings.push({
      code: "PARKING_GUIDANCE_MISSING",
      severity: "warning",
      label: "Parking guidance missing",
      detail: "The event page does not help guests plan their arrival.",
      penalty: 8,
    });
  }

  if (event.description.trim().length < 100) {
    findings.push({
      code: "EVENT_DESCRIPTION_WEAK",
      severity: "suggestion",
      label: "Event summary could be stronger",
      detail: "The description is too short to give fans useful context.",
      penalty: 5,
    });
  }

  if (!event.schemaImageUrl) {
    findings.push({
      code: "STRUCTURED_DATA_INCOMPLETE",
      severity: "suggestion",
      label: "Event schema is incomplete",
      detail: "The structured event record is missing a required image URL.",
      penalty: 5,
    });
  }

  return findings;
}

export function readinessScore(findings: ReadinessFinding[]) {
  return Math.max(0, 100 - findings.reduce((total, finding) => total + finding.penalty, 0));
}

export function highestSeverity(findings: ReadinessFinding[]) {
  if (findings.some((finding) => finding.severity === "critical")) return "critical";
  if (findings.some((finding) => finding.severity === "warning")) return "warning";
  return findings.length ? "suggestion" : "ready";
}

