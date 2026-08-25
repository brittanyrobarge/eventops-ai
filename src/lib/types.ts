export type Severity = "critical" | "warning" | "suggestion";

export type ReadinessRuleCode =
  | "TICKET_URL_MISSING"
  | "ON_SALE_DATE_MISSING"
  | "TIME_INFORMATION_INCOMPLETE"
  | "TIME_INFORMATION_CONFLICT"
  | "ACCESSIBILITY_GUIDANCE_MISSING"
  | "PARKING_GUIDANCE_MISSING"
  | "EVENT_DESCRIPTION_WEAK"
  | "STRUCTURED_DATA_INCOMPLETE";

export type EventRecord = {
  id: string;
  sourceSystem: "Primary ticketing feed" | "Partner ticketing feed" | "Manual entry";
  externalId: string;
  lastSyncedAt: string;
  title: string;
  subtitle?: string;
  eventDate: string;
  doorsAt?: string;
  startsAt?: string;
  onSaleAt?: string;
  ticketUrl?: string;
  description: string;
  parkingGuidance?: string;
  accessibilityGuidance?: string;
  schemaImageUrl?: string;
  venueName: string;
};

export type ReadinessFinding = {
  code: ReadinessRuleCode;
  severity: Severity;
  label: string;
  detail: string;
  penalty: number;
};

export type Recommendation = {
  id: string;
  findingCode: ReadinessRuleCode;
  headline: string;
  rationale: string;
  proposedCopy: string;
  sourceLabel: string;
  sourceExcerpt: string;
  confidence: "high" | "medium";
};

export type RecommendationDecision = "pending" | "approved" | "rejected";
