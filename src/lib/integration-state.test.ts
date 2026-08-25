import { describe, expect, it } from "vitest";
import { emptyIntegrationState, integrationStateSchema, syncRunSchema } from "./integration-state";
import { events } from "./mock-data";

describe("ticketing integration contracts", () => {
  it("accepts an uninitialized connection", () => {
    expect(integrationStateSchema.parse(emptyIntegrationState).status).toBe("connected");
  });

  it("validates a completed sync with warnings", () => {
    const run = syncRunSchema.parse({ id: "sync-1", startedAt: "2026-08-20T12:00:00.000Z", completedAt: "2026-08-20T12:00:01.000Z", status: "completed_with_warnings", recordsReceived: 3, recordsChanged: 1, opportunitiesCreated: 1, warnings: ["Ticket URL missing"], cursor: "ticketing-100" });
    expect(run.opportunitiesCreated).toBe(1);
    expect(run.warnings).toHaveLength(1);
  });

  it("preserves unique external provenance for every event", () => {
    const identifiers = events.map((event) => `${event.sourceSystem}:${event.externalId}`);
    expect(new Set(identifiers).size).toBe(events.length);
    expect(events.every((event) => !Number.isNaN(Date.parse(event.lastSyncedAt)))).toBe(true);
  });
});
