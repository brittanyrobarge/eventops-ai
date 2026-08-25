import { z } from "zod";

export const syncRunSchema = z.object({
  id: z.string(),
  startedAt: z.string(),
  completedAt: z.string(),
  status: z.enum(["completed", "completed_with_warnings", "failed"]),
  recordsReceived: z.number().int().nonnegative(),
  recordsChanged: z.number().int().nonnegative(),
  opportunitiesCreated: z.number().int().nonnegative(),
  warnings: z.array(z.string()),
  cursor: z.string(),
});

export const integrationStateSchema = z.object({
  integration: z.literal("Primary Ticketing Event Feed"),
  status: z.enum(["connected", "degraded"]),
  lastSyncAt: z.string().nullable(),
  nextScheduledSyncAt: z.string().nullable(),
  cursor: z.string(),
  runs: z.array(syncRunSchema).max(20),
});

export type IntegrationState = z.infer<typeof integrationStateSchema>;

export const emptyIntegrationState: IntegrationState = {
  integration: "Primary Ticketing Event Feed",
  status: "connected",
  lastSyncAt: null,
  nextScheduledSyncAt: null,
  cursor: "initial",
  runs: [],
};
