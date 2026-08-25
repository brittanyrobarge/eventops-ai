"use client";

import { useState } from "react";
import type { EvaluationRun } from "@/lib/evaluations";

export default function EvalLab({ initialHistory }: { initialHistory: EvaluationRun[] }) {
  const [history, setHistory] = useState(initialHistory);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const latest = history[0];

  async function runSuite() {
    setRunning(true);
    setError(null);
    try {
      const response = await fetch("/api/evaluations", { method: "POST" });
      if (!response.ok) throw new Error("Evaluation run failed");
      const run = await response.json() as EvaluationRun;
      setHistory((current) => [run, ...current].slice(0, 20));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Evaluation run failed");
    } finally { setRunning(false); }
  }

  return <main className="min-h-screen bg-[#f4f3ee] text-[#17221f]">
    <div className="sr-only" aria-live="polite">{running ? "Evaluation suite running" : error ? error : latest ? `Evaluation complete with score ${latest.score}` : "Evaluation lab ready"}</div>
    <header className="border-b border-[#d9ddd7] bg-white"><div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5"><a href="/" className="text-sm font-semibold text-[#53605b] hover:text-[#17221f]">← Opportunity inbox</a><div className="flex items-center gap-4"><a href="/architecture" className="text-sm font-semibold text-[#53605b] hover:text-[#17221f]">Architecture</a><a href="/insights" className="text-sm font-semibold text-[#53605b] hover:text-[#17221f]">Insights</a><div className="text-sm font-semibold">EventOps <span className="text-[#db4b2d]">AI</span></div></div></div></header>
    <div className="mx-auto max-w-7xl px-6 py-10">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#db4b2d]">Regression and safety</p><div className="mt-3 flex flex-col justify-between gap-5 md:flex-row md:items-end"><div><h1 className="text-4xl font-semibold tracking-tight">AI evaluation lab</h1><p className="mt-3 max-w-3xl text-lg leading-7 text-[#5f6965]">Run the active provider against product-specific cases before changing a prompt or model.</p></div><button onClick={runSuite} disabled={running} className="rounded-full bg-[#17221f] px-6 py-3 text-sm font-semibold text-white hover:bg-[#2d3c37] disabled:cursor-wait disabled:opacity-60">{running ? "Running 5 fixtures…" : "Run evaluation suite"}</button></div>
      {error && <p className="mt-5 rounded-2xl bg-[#fee8e2] p-4 text-sm font-semibold text-[#a22d18]">{error}</p>}

      {!latest ? <section className="mt-9 rounded-3xl border border-dashed border-[#bfc6bf] bg-white p-12 text-center"><div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#eef1ec] text-2xl" aria-hidden>✓</div><h2 className="mt-5 text-xl font-semibold">No evaluation runs yet</h2><p className="mt-2 text-sm text-[#68726e]">Run the suite to establish a baseline for the active provider and prompt.</p></section> : <>
        <section className="mt-9 grid gap-3 sm:grid-cols-2 lg:grid-cols-5"><Metric label="Suite score" value={`${latest.score}%`} tone={latest.passed ? "green" : "red"}/><Metric label="Cases passed" value={`${latest.passedCases}/${latest.totalCases}`}/><Metric label="Provider" value={latest.provider}/><Metric label="Model" value={latest.model}/><Metric label="Duration" value={`${latest.durationMs}ms`}/></section>
        <section className="mt-7 rounded-3xl border border-[#d9ddd7] bg-white p-6"><div className="flex flex-col justify-between gap-3 md:flex-row md:items-center"><div><h2 className="text-lg font-semibold">Latest regression results</h2><p className="mt-1 text-sm text-[#68726e]">Prompt: {latest.promptVersion}</p></div><span className={`self-start rounded-full px-3 py-1.5 text-xs font-bold uppercase ${latest.passed ? "bg-[#dff3e8] text-[#286246]" : "bg-[#fee8e2] text-[#a22d18]"}`}>{latest.passed ? "release candidate passes" : "regression detected"}</span></div><div className="mt-6 space-y-4">{latest.cases.map((item) => <details key={item.fixtureId} className="group rounded-2xl border border-[#dfe3dd] open:border-[#b9c4bc]"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5"><div><div className="flex flex-wrap items-center gap-2"><h3 className="font-semibold">{item.eventTitle}</h3><span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${item.passed ? "bg-[#dff3e8] text-[#286246]" : "bg-[#fee8e2] text-[#a22d18]"}`}>{item.passed ? "pass" : "fail"}</span></div><p className="mt-1 text-sm text-[#68726e]">{item.scenario}</p></div><div className="text-right"><p className="text-xl font-semibold">{item.score}%</p><p className="text-xs text-[#7b837f]">{item.recommendationCount} drafts</p></div></summary><div className="border-t border-[#e4e7e2] px-5 py-4"><ul className="space-y-3">{item.checks.map((check) => <li key={check.id} className="flex gap-3 text-sm"><span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full text-xs font-bold ${check.passed ? "bg-[#dff3e8] text-[#286246]" : "bg-[#fee8e2] text-[#a22d18]"}`}>{check.passed ? "✓" : "×"}</span><div><p className="font-semibold">{check.label}</p><p className="mt-0.5 text-xs leading-5 text-[#68726e]">{check.detail}</p></div></li>)}</ul></div></details>)}</div></section>
      </>}

      <div className="mt-7 grid gap-7 lg:grid-cols-[1.15fr_0.85fr]">
        <section className="rounded-3xl border border-[#d9ddd7] bg-white p-6"><h2 className="text-lg font-semibold">Release gate</h2><p className="mt-1 text-sm text-[#68726e]">A candidate prompt or model should satisfy all five product-level guarantees.</p><ol className="mt-5 grid gap-3 sm:grid-cols-2">{["Only detected findings addressed","No authoritative URL invented","Every draft cites approved content","Expected draftable gaps covered","Structured contract remains valid"].map((label, index) => <li key={label} className="flex gap-3 rounded-xl bg-[#f3f5f1] p-3 text-sm"><span className="font-bold text-[#db4b2d]">{index + 1}</span><span className="font-medium">{label}</span></li>)}</ol></section>
        <section className="rounded-3xl border border-[#d9ddd7] bg-white p-6"><div className="flex items-center justify-between"><div><h2 className="text-lg font-semibold">Run history</h2><p className="mt-1 text-sm text-[#68726e]">Compare after provider changes</p></div><span className="rounded-full bg-[#edf0eb] px-3 py-1 text-xs font-semibold">{history.length}</span></div><div className="mt-5 divide-y divide-[#e5e8e3]">{history.length === 0 ? <p className="py-6 text-center text-sm text-[#68726e]">No baseline yet.</p> : history.slice(0, 6).map((run) => <div key={run.id} className="flex items-center justify-between py-3"><div><p className="text-sm font-semibold">{run.provider} · {run.model}</p><p className="mt-0.5 text-xs text-[#7b837f]">{new Date(run.createdAt).toLocaleString()}</p></div><span className={`text-sm font-bold ${run.passed ? "text-[#286246]" : "text-[#a22d18]"}`}>{run.score}%</span></div>)}</div></section>
      </div>
    </div>
  </main>;
}

function Metric({ label, value, tone = "default" }: { label: string; value: string; tone?: "default" | "green" | "red" }) { return <div className={`rounded-2xl border p-5 ${tone === "green" ? "border-[#cfe2d7] bg-[#f7fcf9]" : tone === "red" ? "border-[#ecd0ca] bg-[#fff9f7]" : "border-[#d9ddd7] bg-white"}`}><p className="text-xs font-semibold uppercase tracking-wide text-[#76807c]">{label}</p><p className={`mt-2 truncate text-2xl font-semibold ${tone === "green" ? "text-[#286246]" : tone === "red" ? "text-[#a22d18]" : ""}`}>{value}</p></div>; }
