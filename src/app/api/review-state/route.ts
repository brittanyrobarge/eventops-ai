import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { clearReviewState, readReviewState, writeReviewState } from "@/lib/review-state-store";
import { reviewStateSchema } from "@/lib/review-state";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(await readReviewState(), { headers: { "Cache-Control": "no-store" } });
}

export async function PUT(request: Request) {
  try {
    return NextResponse.json(await writeReviewState(reviewStateSchema.parse(await request.json())));
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json({ error: "Invalid review state", issues: error.issues }, { status: 400 });
    }
    console.error("Review state persistence failed", error);
    return NextResponse.json({ error: "Review state persistence failed" }, { status: 500 });
  }
}

export async function DELETE() {
  return NextResponse.json(await clearReviewState());
}

