import { NextResponse } from "next/server";
import { buildClientBriefing } from "@/lib/briefing";
import { readReviewState } from "@/lib/review-state-store";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(buildClientBriefing(await readReviewState()), { headers: { "Cache-Control": "no-store" } });
}

