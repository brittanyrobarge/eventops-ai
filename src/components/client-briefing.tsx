"use client";

import { useState } from "react";
import { briefingToText, type ClientBriefing as Briefing } from "@/lib/briefing";

export default function ClientBriefing({ briefing }: { briefing: Briefing }) {
  const [copied, setCopied] = useState(false);

  async function copyBriefing() {
    await navigator.clipboard.writeText(briefingToText(briefing));
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <main className="min-h-screen bg-[#ecebe5] py-8 text-[#17221f] print:bg-white print:py-0">
      <div className="sr-only" aria-live="polite">{copied ? "Briefing summary copied to clipboard" : ""}</div>
      <div className="mx-auto mb-5 flex max-w-5xl items-center justify-between px-5 print:hidden"><a href="/" className="text-sm font-semibold text-[#53605b] hover:text-[#17221f]">← Opportunity inbox</a><div className="flex gap-2"><button onClick={copyBriefing} className="rounded-full border border-[#c8cec7] bg-white px-4 py-2 text-sm font-semibold">{copied ? "✓ Copied" : "Copy summary"}</button><button onClick={() => window.print()} className="rounded-full bg-[#17221f] px-4 py-2 text-sm font-semibold text-white">Print / save PDF</button></div></div>

      <article className="mx-auto max-w-5xl overflow-hidden bg-white shadow-[0_24px_70px_rgba(23,34,31,0.12)] print:shadow-none">
        <header className="bg-[linear-gradient(120deg,#17221f,#315649)] px-8 py-10 text-white md:px-12"><div className="flex flex-col justify-between gap-7 md:flex-row md:items-end"><div><p className="text-xs font-bold uppercase tracking-[0.2em] text-[#b8c8c1]">Prepared proactively by EventOps AI</p><h1 className="mt-3 text-4xl font-semibold">Opportunity briefing</h1><p className="mt-3 text-lg text-[#d8e2de]">{briefing.venue} · {briefing.periodLabel}</p></div><div className="text-sm text-[#c6d2cd] md:text-right"><p>Prepared for venue marketing</p><p className="mt-1">Review before distribution</p></div></div></header>

        <div className="p-8 md:p-12">
          <section><p className="text-xs font-bold uppercase tracking-[0.16em] text-[#db4b2d]">Executive summary</p><p className="mt-3 max-w-3xl text-xl leading-8 text-[#34413b]">{briefing.executiveSummary}</p></section>

          <section className="mt-9 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <Metric label="Events" value={briefing.metrics.upcomingEvents}/><Metric label="Avg. readiness" value={`${briefing.metrics.averageReadiness}`}/><Metric label="Publish ready" value={briefing.metrics.publishReady}/><Metric label="Accessibility" value={`${briefing.metrics.accessibilityCoverage}%`}/><Metric label="Approved" value={briefing.metrics.reviewedImprovements}/>
          </section>

          <section className="mt-12"><div className="flex items-end justify-between border-b-2 border-[#17221f] pb-3"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-[#db4b2d]">Recommended attention</p><h2 className="mt-1 text-2xl font-semibold">Priority opportunities</h2></div><span className="text-sm font-semibold text-[#68726e]">{briefing.opportunities.length} events</span></div><div className="divide-y divide-[#dfe3dd]">{briefing.opportunities.map((item, index) => <article key={item.eventId} className="grid gap-5 py-6 md:grid-cols-[48px_1fr_auto]"><div className="grid h-10 w-10 place-items-center rounded-full bg-[#f1eee3] text-sm font-bold">{index + 1}</div><div><div className="flex flex-wrap items-center gap-2"><h3 className="font-semibold">{item.title}</h3><span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${item.severity === "critical" ? "bg-[#fee8e2] text-[#a22d18]" : "bg-[#fff0c9] text-[#7a5010]"}`}>{item.severity}</span></div><p className="mt-1 text-sm text-[#68726e]">{new Date(item.eventDate).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })} · Readiness {item.score}/100</p><div className="mt-3 flex flex-wrap gap-2">{item.highlights.map((highlight) => <span key={highlight} className="rounded-full bg-[#f0f2ee] px-3 py-1 text-xs text-[#53605b]">{highlight}</span>)}</div></div><div className="md:max-w-52 md:text-right"><p className="text-xs font-bold uppercase tracking-wide text-[#7a827f]">Next step</p><p className="mt-1 text-sm font-semibold text-[#34413b]">{item.recommendedAction}</p>{item.approvedCount > 0 && <p className="mt-2 text-xs font-semibold text-[#286246]">{item.approvedCount} improvement{item.approvedCount === 1 ? "" : "s"} approved</p>}</div></article>)}</div></section>

          <section className="mt-10 rounded-3xl bg-[#edf5f0] p-7"><div className="flex flex-col justify-between gap-5 md:flex-row md:items-center"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-[#47705a]">Already in good shape</p><h2 className="mt-2 text-xl font-semibold">{briefing.readyEvents.length} event pages passed every readiness check</h2><p className="mt-2 text-sm text-[#5c6a63]">{briefing.readyEvents.map((event) => event.title).join(" · ")}</p></div><div className="rounded-full bg-white px-5 py-3 text-sm font-semibold text-[#286246]">No client action needed</div></div></section>

          <footer className="mt-12 border-t border-[#dfe3dd] pt-6 text-xs leading-5 text-[#7b837f]"><p>This briefing is generated from fictional event and venue data for demonstration. Recommendations remain subject to human review. Ticketing facts are never inferred when an authoritative source is missing or contradictory.</p><p className="mt-3 font-semibold text-[#53605b]">EventOps AI · Proactive event-page readiness</p></footer>
        </div>
      </article>
    </main>
  );
}

function Metric({ label, value }: { label: string; value: string | number }) { return <div className="rounded-2xl bg-[#f3f5f1] p-4"><p className="text-[10px] font-bold uppercase tracking-wide text-[#76807c]">{label}</p><p className="mt-2 text-2xl font-semibold">{value}</p></div>; }
