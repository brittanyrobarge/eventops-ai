import { NextResponse } from "next/server";
import { events } from "@/lib/mock-data";
import { policyChunks } from "@/lib/policies";
import { PROMPT_VERSION } from "@/lib/recommendation-provider";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    provider: process.env.OPENAI_API_KEY ? "openai" : "local",
    promptVersion: PROMPT_VERSION,
    eventCount: events.length,
    indexedChunkCount: policyChunks.length,
    timestamp: new Date().toISOString(),
  });
}

