import { readReviewState } from "@/lib/review-state-store";
import { events } from "@/lib/mock-data";

export const dynamic = "force-dynamic";
export const metadata = { title: "AI Insights · EventOps AI" };

export default async function InsightsPage() {
  const state = await readReviewState();
  const decisions = Object.values(state.decisions);
  const approved = decisions.filter((decision) => decision === "approved").length;
  const rejected = decisions.filter((decision) => decision === "rejected").length;
  const decided = approved + rejected;
  const acceptanceRate = decided ? Math.round((approved / decided) * 100) : 0;
  const averageLatency = state.aiRuns.length ? Math.round(state.aiRuns.reduce((sum, run) => sum + run.latencyMs, 0) / state.aiRuns.length) : 0;
  const totalTokens = state.aiRuns.reduce((sum, run) => sum + run.inputTokens + run.outputTokens, 0);
  const generated = state.aiRuns.reduce((sum, run) => sum + run.recommendationCount, 0);
  const maxFunnel = Math.max(generated, decided, approved, 1);

  const eventName = (id: string) => events.find((event) => event.id === id)?.title ?? id;

  return (
    <main className="min-h-screen bg-[#f4f3ee] text-[#17221f]">
      <header className="border-b border-[#d9ddd7] bg-white"><div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5"><a href="/" className="text-sm font-semibold text-[#53605b] hover:text-[#17221f]">← Opportunity inbox</a><div className="flex items-center gap-4"><a href="/evals" className="text-sm font-semibold text-[#53605b] hover:text-[#17221f]">Evals</a><a href="/integrations" className="text-sm font-semibold text-[#53605b] hover:text-[#17221f]">Integrations</a><a href="/sources" className="text-sm font-semibold text-[#53605b] hover:text-[#17221f]">Sources</a><div className="text-sm font-semibold">EventOps <span className="text-[#db4b2d]">AI</span></div></div></div></header>
      <div className="mx-auto max-w-7xl px-6 py-10">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#db4b2d]">Quality and operations</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight">AI insights</h1>
        <p className="mt-3 max-w-2xl text-[#5f6965]">A lightweight view of recommendation usefulness, system performance, and human outcomes.</p>

        <section aria-label="AI performance summary" className="mt-9 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Metric label="Generation runs" value={state.aiRuns.length.toString()} detail={`${generated} total drafts`} />
          <Metric label="Acceptance rate" value={`${acceptanceRate}%`} detail={`${approved} approved · ${rejected} rejected`} tone="green" />
          <Metric label="Average latency" value={`${averageLatency}ms`} detail="server generation time" />
          <Metric label="Token usage" value={totalTokens.toLocaleString()} detail={totalTokens ? "input + output" : "local provider uses 0"} />
        </section>

        <div className="mt-7 grid gap-7 lg:grid-cols-[1fr_1.15fr]">
          <section className="rounded-3xl border border-[#d9ddd7] bg-white p-6">
            <h2 className="text-lg font-semibold">Human-review funnel</h2><p className="mt-1 text-sm text-[#68726e]">Generated output only creates value after review.</p>
            <div className="mt-7 space-y-5">
              <FunnelRow label="Recommendations generated" value={generated} max={maxFunnel} color="bg-[#405f55]" />
              <FunnelRow label="Reviewer decisions" value={decided} max={maxFunnel} color="bg-[#79659d]" />
              <FunnelRow label="Recommendations approved" value={approved} max={maxFunnel} color="bg-[#3e8863]" />
              <FunnelRow label="Events published" value={state.publishedEventIds.length} max={maxFunnel} color="bg-[#db4b2d]" />
            </div>
          </section>

          <section className="rounded-3xl border border-[#d9ddd7] bg-white p-6">
            <div className="flex items-center justify-between"><div><h2 className="text-lg font-semibold">Recent generation runs</h2><p className="mt-1 text-sm text-[#68726e]">Provider and retrieval telemetry</p></div><span className="rounded-full bg-[#edf0eb] px-3 py-1 text-xs font-semibold">Latest 8</span></div>
            <div className="mt-5 overflow-x-auto">
              {state.aiRuns.length === 0 ? <div className="rounded-2xl bg-[#f4f6f2] p-8 text-center text-sm text-[#68726e]">Review an event to create the first generation run.</div> : <table className="w-full min-w-[620px] text-left text-sm"><thead className="border-b border-[#dfe3dd] text-xs uppercase tracking-wide text-[#76807c]"><tr><th className="pb-3 font-semibold">Event</th><th className="pb-3 font-semibold">Provider</th><th className="pb-3 font-semibold">Sources</th><th className="pb-3 font-semibold">Drafts</th><th className="pb-3 text-right font-semibold">Latency</th></tr></thead><tbody className="divide-y divide-[#e6e9e4]">{state.aiRuns.slice(0, 8).map((run) => <tr key={run.id}><td className="py-4 pr-3"><p className="font-semibold">{eventName(run.eventId)}</p><p className="mt-0.5 text-xs text-[#7b837f]">{run.promptVersion}</p></td><td className="py-4 pr-3"><span className="rounded-full bg-[#edf0eb] px-2.5 py-1 text-xs font-semibold">{run.provider}</span><p className="mt-1 text-xs text-[#7b837f]">{run.model}</p></td><td className="py-4 pr-3">{run.retrievedChunkIds.length}</td><td className="py-4 pr-3">{run.recommendationCount}</td><td className="py-4 text-right font-mono text-xs">{run.latencyMs}ms</td></tr>)}</tbody></table>}
            </div>
          </section>
        </div>

        <section className="mt-7 rounded-3xl bg-[#17221f] p-7 text-white"><div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-center"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-[#aab8b3]">How to interpret this</p><p className="mt-3 max-w-3xl leading-7 text-[#e6ece9]">Acceptance rate measures usefulness, edit history exposes quality gaps, retrieval IDs support groundedness audits, latency informs UX, and token totals make cost observable. In production, these metrics would be segmented by venue, rule, prompt version, and model.</p></div><a href="/" className="rounded-full bg-white px-5 py-2.5 text-center text-sm font-semibold text-[#17221f]">Review another event →</a></div></section>
      </div>
    </main>
  );
}

function Metric({ label, value, detail, tone = "default" }: { label: string; value: string; detail: string; tone?: "default" | "green" }) {
  return <div className={`rounded-2xl border p-5 ${tone === "green" ? "border-[#cfe2d7] bg-[#f7fcf9]" : "border-[#d9ddd7] bg-white"}`}><p className="text-xs font-semibold uppercase tracking-wide text-[#76807c]">{label}</p><p className={`mt-2 text-3xl font-semibold ${tone === "green" ? "text-[#286246]" : ""}`}>{value}</p><p className="mt-1 text-xs text-[#7b837f]">{detail}</p></div>;
}

function FunnelRow({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
  const width = value === 0 ? 0 : Math.max(8, Math.round((value / max) * 100));
  return <div><div className="mb-2 flex items-center justify-between text-sm"><span className="font-medium">{label}</span><span className="font-semibold">{value}</span></div><div className="h-3 overflow-hidden rounded-full bg-[#edf0eb]"><div className={`h-full rounded-full ${color}`} style={{ width: `${width}%` }} /></div></div>;
}
