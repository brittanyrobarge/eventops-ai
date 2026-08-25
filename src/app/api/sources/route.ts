import { NextResponse } from "next/server";
import { policyChunks } from "@/lib/policies";

export async function GET() {
  return NextResponse.json({
    venueId: "queen-city-live",
    indexedAt: "2026-08-20T12:00:00.000Z",
    chunks: policyChunks,
  });
}

