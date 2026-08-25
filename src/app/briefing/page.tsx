import ClientBriefing from "@/components/client-briefing";
import { buildClientBriefing } from "@/lib/briefing";
import { readReviewState } from "@/lib/review-state-store";

export const dynamic = "force-dynamic";
export const metadata = { title: "Opportunity Briefing · EventOps AI" };

export default async function BriefingPage() {
  return <ClientBriefing briefing={buildClientBriefing(await readReviewState())} />;
}
