import { z } from "zod";

export const activityEntrySchema = z.object({
  id: z.string(),
  eventId: z.string(),
  action: z.enum(["generated", "approved", "rejected", "edited", "escalated", "published"]),
  label: z.string(),
  at: z.string(),
});

export const aiRunSchema = z.object({
  id: z.string(),
  eventId: z.string(),
  provider: z.enum(["local", "openai"]),
  model: z.string(),
  promptVersion: z.string(),
  retrievedChunkIds: z.array(z.string()),
  recommendationCount: z.number().int().nonnegative(),
  latencyMs: z.number().nonnegative(),
  inputTokens: z.number().int().nonnegative(),
  outputTokens: z.number().int().nonnegative(),
  createdAt: z.string(),
});

export const reviewStateSchema = z.object({
  decisions: z.record(z.string(), z.enum(["pending", "approved", "rejected"])),
  drafts: z.record(z.string(), z.string()),
  activity: z.array(activityEntrySchema).max(100),
  publishedEventIds: z.array(z.string()),
  aiRuns: z.array(aiRunSchema).max(100).default([]),
});

export type ReviewState = z.infer<typeof reviewStateSchema>;

export const emptyReviewState: ReviewState = {
  decisions: {},
  drafts: {},
  activity: [],
  publishedEventIds: [],
  aiRuns: [],
};
