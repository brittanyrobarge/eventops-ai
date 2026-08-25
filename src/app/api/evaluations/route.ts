import { NextResponse } from "next/server";
import { readEvaluationHistory, saveEvaluationRun } from "@/lib/evaluation-store";
import { runEvaluationSuite } from "@/lib/evaluations";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ history: await readEvaluationHistory() }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST() {
  const run = await runEvaluationSuite();
  await saveEvaluationRun(run);
  return NextResponse.json(run);
}

