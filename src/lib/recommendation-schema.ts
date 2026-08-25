import { z } from "zod";

export const generatedRecommendationSchema = z.object({
  findingCode: z.enum([
    "TICKET_URL_MISSING",
    "ON_SALE_DATE_MISSING",
    "TIME_INFORMATION_INCOMPLETE",
    "TIME_INFORMATION_CONFLICT",
    "ACCESSIBILITY_GUIDANCE_MISSING",
    "PARKING_GUIDANCE_MISSING",
    "EVENT_DESCRIPTION_WEAK",
    "STRUCTURED_DATA_INCOMPLETE",
  ]),
  headline: z.string().min(3),
  rationale: z.string().min(10),
  proposedCopy: z.string().min(10),
  sourceChunkId: z.string().min(1),
  confidence: z.enum(["high", "medium"]),
});

export const generatedRecommendationListSchema = z.object({
  recommendations: z.array(generatedRecommendationSchema).max(6),
});

export const recommendationRequestSchema = z.object({
  eventId: z.string().min(1),
});

export type GeneratedRecommendation = z.infer<typeof generatedRecommendationSchema>;

