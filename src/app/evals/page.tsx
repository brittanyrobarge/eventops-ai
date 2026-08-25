import EvalLab from "@/components/eval-lab";
import { readEvaluationHistory } from "@/lib/evaluation-store";

export const dynamic = "force-dynamic";
export const metadata = { title: "AI Evaluation Lab · EventOps AI" };

export default async function EvaluationsPage() {
  return <EvalLab initialHistory={await readEvaluationHistory()} />;
}
