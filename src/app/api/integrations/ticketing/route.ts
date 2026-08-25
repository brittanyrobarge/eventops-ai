import { NextResponse } from "next/server";
import { readIntegrationState, runMockSync } from "@/lib/integration-store";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(await readIntegrationState(), { headers: { "Cache-Control": "no-store" } });
}

export async function POST() {
  return NextResponse.json(await runMockSync());
}

