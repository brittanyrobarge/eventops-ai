"use client";

import { useEffect, useState } from "react";
import { STORAGE_KEYS } from "@/lib/product";

const steps = [
  { title: "Prioritize the portfolio", route: "/", action: "Use Critical to focus the inbox.", why: "Deterministic scores tell the team what needs attention first." },
  { title: "Review one opportunity", route: "/?event=midnight-echoes", action: "Inspect findings, sources, and approve a draft.", why: "Rules establish facts; AI drafts; a human remains accountable." },
  { title: "Inspect approved sources", route: "/sources", action: "Search accessibility or parking.", why: "Source ownership and freshness make retrieval governable." },
  { title: "Trace ticketing ingestion", route: "/integrations", action: "Run a mock incremental sync.", why: "Provenance and escalation protect authoritative event facts." },
  { title: "Run the AI release gate", route: "/evals", action: "Execute the five-fixture regression suite.", why: "Prompt and model changes need product-specific evidence before release." },
  { title: "Measure AI outcomes", route: "/insights", action: "Review latency, acceptance, and prompt version.", why: "Applied AI needs observable quality, usefulness, and cost." },
  { title: "Deliver proactive value", route: "/briefing", action: "Copy or print the client-ready briefing.", why: "A product team can bring finished opportunities to venue partners before they ask." },
  { title: "Explain the architecture", route: "/architecture", action: "Walk through boundaries and production evolution.", why: "The MVP stays simple while preserving credible scaling paths." },
];

export default function DemoGuide() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const saved = Number(window.localStorage.getItem(STORAGE_KEYS.demoStep));
    if (Number.isInteger(saved) && saved >= 0 && saved < steps.length) setStep(saved);
  }, []);

  function selectStep(next: number) {
    setStep(next);
    window.localStorage.setItem(STORAGE_KEYS.demoStep, String(next));
  }

  const current = steps[step];

  return <aside className="fixed bottom-5 right-5 z-50 print:hidden">
    {open && <div role="dialog" aria-label="Guided product demo" className="mb-3 w-[min(360px,calc(100vw-40px))] rounded-3xl border border-[#cad0c9] bg-white p-5 shadow-[0_20px_70px_rgba(23,34,31,0.2)]">
      <div className="flex items-center justify-between"><p className="text-xs font-bold uppercase tracking-[0.16em] text-[#db4b2d]">Demo step {step + 1} of {steps.length}</p><button onClick={() => setOpen(false)} aria-label="Close demo guide" className="grid h-8 w-8 place-items-center rounded-full bg-[#eef1ec] text-lg">×</button></div>
      <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[#e8ebe6]"><div className="h-full rounded-full bg-[#db4b2d] transition-[width] motion-reduce:transition-none" style={{ width: `${((step + 1) / steps.length) * 100}%` }}/></div>
      <h2 className="mt-5 text-xl font-semibold">{current.title}</h2><p className="mt-2 text-sm leading-6 text-[#53605b]">{current.action}</p><p className="mt-3 rounded-xl bg-[#f3f5f1] p-3 text-xs leading-5 text-[#68726e]"><strong className="text-[#3e4944]">Talking point:</strong> {current.why}</p>
      <div className="mt-5 flex items-center justify-between gap-2"><button disabled={step === 0} onClick={() => selectStep(step - 1)} className="rounded-full border border-[#cdd2cc] px-4 py-2 text-sm font-semibold disabled:opacity-35">Back</button><a href={current.route} className="rounded-full bg-[#17221f] px-4 py-2 text-sm font-semibold text-white">Open this step</a><button disabled={step === steps.length - 1} onClick={() => selectStep(step + 1)} className="rounded-full border border-[#cdd2cc] px-4 py-2 text-sm font-semibold disabled:opacity-35">Next</button></div>
    </div>}
    <button onClick={() => setOpen((value) => !value)} aria-expanded={open} className="ml-auto flex items-center gap-2 rounded-full bg-[#db4b2d] px-5 py-3 text-sm font-semibold text-white shadow-[0_10px_30px_rgba(142,48,27,0.3)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#17221f]"><span aria-hidden>▶</span>{open ? "Hide guide" : "Guided demo"}</button>
  </aside>;
}
