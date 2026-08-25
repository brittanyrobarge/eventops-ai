import "server-only";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { evaluationRunSchema, type EvaluationRun } from "./evaluations";

const evaluationHistorySchema = evaluationRunSchema.array().max(20);
const dataDirectory = path.join(process.cwd(), "data");
const evaluationPath = path.join(dataDirectory, "evaluation-history.json");

export async function readEvaluationHistory(): Promise<EvaluationRun[]> {
  try { return evaluationHistorySchema.parse(JSON.parse(await readFile(evaluationPath, "utf8"))); }
  catch { return []; }
}

export async function saveEvaluationRun(run: EvaluationRun) {
  const history = [evaluationRunSchema.parse(run), ...(await readEvaluationHistory())].slice(0, 20);
  await mkdir(dataDirectory, { recursive: true });
  await writeFile(evaluationPath, `${JSON.stringify(history, null, 2)}\n`, "utf8");
  return history;
}

