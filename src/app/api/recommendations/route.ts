import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { generateRecommendations } from "@/lib/recommendation-provider";
import { recommendationRequestSchema } from "@/lib/recommendation-schema";

export async function POST(request: Request) {
  try {
    const input = recommendationRequestSchema.parse(await request.json());
    return NextResponse.json(await generateRecommendations(input.eventId));
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json({ error: "Invalid recommendation request", issues: error.issues }, { status: 400 });
    }
    if (error instanceof Error && error.message === "Event not found") {
      return NextResponse.json({ error: error.message }, { status: 404 });
    }
    console.error("Recommendation generation failed", error);
    return NextResponse.json({ error: "Recommendation generation failed" }, { status: 500 });
  }
}

