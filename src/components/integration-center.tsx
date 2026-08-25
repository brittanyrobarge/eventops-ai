"use client";

import { useState } from "react";
import type { IntegrationState } from "@/lib/integration-state";

export default function IntegrationCenter({ initialState }: { initialState: IntegrationState }) {
  const [state, setState] = useState(initialState);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function syncNow() {
    setSyncing(true);
    setError(null);
    try {
      const response = await fetch("/api/integrations/ticketing", { method: "POST" });
      if (!response.ok) throw new Error("Sync request failed");
      setState(await response.json());
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Sync request failed");
    } finally {
      setSyncing(false);
    }
  }

  const latest = state.runs[0];

  return (
    <main className="min-h-screen bg-[#f4f3ee] text-[#17221f]">
      <div className="sr-only" aria-live="polite">{syncing ? "Ticketing feed synchronization in progress" : error ? error : latest ? `Synchronization complete with ${latest.warnings.length} warnings` : "Ticketing integration ready"}</div>
      <header className="border-b border-[#d9ddd7] bg-white"><div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5"><a href="/" className="text-sm font-semibold text-[#53605b] hover:text-[#17221f]">← Opportunity inbox</a><div className="flex items-center gap-4"><a href="/briefing" className="text-sm font-semibold text-[#53605b] hover:text-[#17221f]">Briefing</a><a href="/insights" className="text-sm font-semibold text-[#53605b] hover:text-[#17221f]">Insights</a><a href="/sources" className="text-sm font-semibold text-[#53605b] hover:text-[#17221f]">Sources</a><div className="text-sm font-semibold">EventOps <span className="text-[#db4b2d]">AI</span></div></div></div></header>
      <div className="mx-auto max-w-7xl px-6 py-10">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#db4b2d]">Data operations</p>
        <div className="mt-3 flex flex-col justify-between gap-5 md:flex-row md:items-end"><div><h1 className="text-4xl font-semibold tracking-tight">Ticketing integration</h1><p className="mt-3 max-w-2xl text-[#5f6965]">Normalize upstream event changes, preserve provenance, and create readiness opportunities without losing source authority.</p></div><button onClick={syncNow} disabled={syncing} className="rounded-full bg-[#17221f] px-6 py-3 text-sm font-semibold text-white hover:bg-[#2d3c37] disabled:cursor-wait disabled:opacity-60">{syncing ? "Syncing feed…" : "Run mock sync"}</button></div>
        {error && <p className="mt-5 rounded-2xl bg-[#fee8e2] p-4 text-sm font-medium text-[#a22d18]">{error}</p>}

        <section className="mt-9 rounded-3xl border border-[#d9ddd7] bg-white p-6">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-start"><div className="flex items-start gap-4"><span className="mt-1 h-3 w-3 rounded-full bg-[#3e8863] shadow-[0_0_0_5px_#dff3e8]"/><div><div className="flex flex-wrap items-center gap-2"><h2 className="text-lg font-semibold">{state.integration}</h2><span className="rounded-full bg-[#dff3e8] px-2.5 py-1 text-[10px] font-bold uppercase text-[#286246]">{state.status}</span></div><p className="mt-1 text-sm text-[#68726e]">Incremental polling · 15-minute schedule · cursor-based ingestion</p></div></div><div className="text-sm text-[#68726e]"><p>Last sync: <strong className="text-[#3e4944]">{state.lastSyncAt ? new Date(state.lastSyncAt).toLocaleString() : "Not run yet"}</strong></p><p className="mt-1">Cursor: <code className="text-xs">{state.cursor}</code></p></div></div>
          <div className="mt-7 grid gap-3 border-t border-[#e3e6e1] pt-6 sm:grid-cols-4"><Stat label="Records received" value={latest?.recordsReceived ?? 0}/><Stat label="Changed" value={latest?.recordsChanged ?? 0}/><Stat label="Opportunities" value={latest?.opportunitiesCreated ?? 0}/><Stat label="Warnings" value={latest?.warnings.length ?? 0} tone={latest?.warnings.length ? "warning" : "default"}/></div>
          {latest?.warnings.map((warning) => <div key={warning} className="mt-5 flex gap-3 rounded-2xl bg-[#fff6df] p-4 text-sm text-[#6f5318]"><span aria-hidden>⚠</span><div><p className="font-semibold">Source data needs attention</p><p className="mt-1 leading-6">{warning}</p></div></div>)}
        </section>

        <div className="mt-7 grid gap-7 lg:grid-cols-[0.9fr_1.1fr]">
          <section className="rounded-3xl border border-[#d9ddd7] bg-white p-6"><h2 className="text-lg font-semibold">Normalization mapping</h2><p className="mt-1 text-sm text-[#68726e]">External fields are mapped before readiness checks run.</p><div className="mt-5 divide-y divide-[#e5e8e3]">{[["event_id","externalId","Required"],["event_name","title","Required"],["event_datetime","eventDate","Required"],["doors_time","doorsAt","Optional"],["onsale_datetime","onSaleAt","Optional"],["ticket_url","ticketUrl","Escalate if absent"]].map(([source,target,rule]) => <div key={source} className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 py-3 text-sm"><code className="text-xs text-[#5d6863]">{source}</code><span className="text-[#9aa29e]">→</span><div><code className="text-xs font-semibold text-[#34413b]">{target}</code><p className="mt-0.5 text-[11px] text-[#8a938f]">{rule}</p></div></div>)}</div></section>
          <section className="rounded-3xl border border-[#d9ddd7] bg-white p-6"><div className="flex items-center justify-between"><div><h2 className="text-lg font-semibold">Sync history</h2><p className="mt-1 text-sm text-[#68726e]">Latest 20 retained locally</p></div><span className="rounded-full bg-[#edf0eb] px-3 py-1 text-xs font-semibold">{state.runs.length} runs</span></div>{state.runs.length === 0 ? <div className="mt-5 rounded-2xl bg-[#f4f6f2] p-10 text-center text-sm text-[#68726e]">Run the mock sync to create the first ingestion record.</div> : <ol className="mt-5 divide-y divide-[#e5e8e3]">{state.runs.map((run) => <li key={run.id} className="flex items-center justify-between gap-5 py-4 first:pt-0"><div><div className="flex items-center gap-2"><p className="text-sm font-semibold">{new Date(run.completedAt).toLocaleString()}</p><span className="rounded-full bg-[#fff0c9] px-2 py-0.5 text-[9px] font-bold uppercase text-[#7a5010]">warnings</span></div><p className="mt-1 text-xs text-[#7b837f]">{run.recordsChanged} changed · {run.opportunitiesCreated} opportunity · cursor {run.cursor}</p></div><span className="font-mono text-xs text-[#68726e]">{new Date(run.completedAt).getTime() - new Date(run.startedAt).getTime()}ms</span></li>)}</ol>}</section>
        </div>

        <section className="mt-7 rounded-3xl bg-[#17221f] p-7 text-white"><p className="text-xs font-bold uppercase tracking-[0.16em] text-[#aab8b3]">Production architecture</p><div className="mt-5 grid gap-3 text-center text-sm font-semibold md:grid-cols-7 md:items-center"><Box>Ticketing webhook / poll</Box><span>→</span><Box>Idempotent ingest</Box><span>→</span><Box>Normalize + audit</Box><span>→</span><Box>Opportunity created</Box></div><p className="mt-5 text-sm leading-6 text-[#cbd6d1]">A production consumer would deduplicate by source event ID and version, store the raw payload for traceability, retry transient failures, and emit an opportunity-created event after the transaction commits.</p></section>
      </div>
    </main>
  );
}

function Stat({ label, value, tone = "default" }: { label: string; value: number; tone?: "default" | "warning" }) { return <div><p className="text-xs font-semibold uppercase tracking-wide text-[#76807c]">{label}</p><p className={`mt-1 text-2xl font-semibold ${tone === "warning" ? "text-[#9a6810]" : ""}`}>{value}</p></div>; }
function Box({ children }: { children: React.ReactNode }) { return <div className="rounded-xl bg-[#293933] px-3 py-4 text-[#edf3f0]">{children}</div>; }
