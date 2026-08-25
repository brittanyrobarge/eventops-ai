"use client";

import { useMemo, useState } from "react";
import type { PolicyChunk } from "@/lib/policies";

const sourceMeta: Record<string, { owner: string; reviewed: string; status: "approved" | "review soon" }> = {
  "accessibility-entry-01": { owner: "Guest Services", reviewed: "Aug 12, 2026", status: "approved" },
  "parking-event-01": { owner: "Venue Operations", reviewed: "Aug 8, 2026", status: "approved" },
  "promoter-artist-01": { owner: "Event Marketing", reviewed: "Aug 18, 2026", status: "approved" },
  "promoter-blue-note-01": { owner: "Event Marketing", reviewed: "Aug 17, 2026", status: "approved" },
  "ticketing-link-01": { owner: "Box Office", reviewed: "Aug 19, 2026", status: "review soon" },
  "event-schema-01": { owner: "Digital Platform", reviewed: "Jul 28, 2026", status: "approved" },
  "publishing-times-01": { owner: "Digital Platform", reviewed: "Jul 28, 2026", status: "approved" },
};

export default function SourceLibrary({ chunks }: { chunks: PolicyChunk[] }) {
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState("all");
  const topics = useMemo(() => [...new Set(chunks.flatMap((chunk) => chunk.topics))].sort(), [chunks]);
  const visible = chunks.filter((chunk) => {
    const haystack = `${chunk.document} ${chunk.text} ${chunk.topics.join(" ")}`.toLowerCase();
    return haystack.includes(query.toLowerCase()) && (topic === "all" || chunk.topics.includes(topic));
  });

  return (
    <main className="min-h-screen bg-[#f4f3ee] text-[#17221f]">
      <header className="border-b border-[#d9ddd7] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5"><a href="/" className="text-sm font-semibold text-[#53605b] hover:text-[#17221f]">← Opportunity inbox</a><div className="flex items-center gap-4"><a href="/integrations" className="text-sm font-semibold text-[#53605b] hover:text-[#17221f]">Integrations</a><a href="/insights" className="text-sm font-semibold text-[#53605b] hover:text-[#17221f]">Insights</a><div className="text-sm font-semibold">EventOps <span className="text-[#db4b2d]">AI</span></div></div></div>
      </header>
      <div className="mx-auto max-w-7xl px-6 py-10">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#db4b2d]">Grounding and governance</p>
        <div className="mt-3 flex flex-col justify-between gap-5 md:flex-row md:items-end"><div><h1 className="text-4xl font-semibold tracking-tight">Approved source library</h1><p className="mt-3 max-w-2xl text-[#5f6965]">The venue-controlled content EventOps may retrieve when drafting recommendations.</p></div><div className="rounded-full border border-[#ccd1cb] bg-white px-4 py-2 text-sm font-medium">{chunks.length} indexed chunks</div></div>

        <section className="mt-9 grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#d9ddd7] bg-white p-5"><p className="text-xs font-semibold uppercase tracking-wide text-[#76807c]">Approved</p><p className="mt-2 text-3xl font-semibold">{Object.values(sourceMeta).filter((item) => item.status === "approved").length}</p></div>
          <div className="rounded-2xl border border-[#e8d9b5] bg-[#fffaf0] p-5"><p className="text-xs font-semibold uppercase tracking-wide text-[#82621c]">Review soon</p><p className="mt-2 text-3xl font-semibold text-[#7a5010]">{Object.values(sourceMeta).filter((item) => item.status === "review soon").length}</p></div>
          <div className="rounded-2xl border border-[#d9ddd7] bg-white p-5"><p className="text-xs font-semibold uppercase tracking-wide text-[#76807c]">Unique topics</p><p className="mt-2 text-3xl font-semibold">{topics.length}</p></div>
        </section>

        <div className="mt-7 grid gap-3 md:grid-cols-[1fr_240px]">
          <label className="sr-only" htmlFor="source-search">Search approved sources</label><input id="source-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search policies, source text, or topics…" className="rounded-full border border-[#cfd5ce] bg-white px-5 py-3 text-sm outline-none focus:border-[#667f74]" />
          <label className="sr-only" htmlFor="topic-filter">Filter by topic</label><select id="topic-filter" value={topic} onChange={(event) => setTopic(event.target.value)} className="rounded-full border border-[#cfd5ce] bg-white px-5 py-3 text-sm outline-none focus:border-[#667f74]"><option value="all">All topics</option>{topics.map((item) => <option key={item} value={item}>{item}</option>)}</select>
        </div>

        <section className="mt-5 space-y-4">
          {visible.length === 0 ? <div className="rounded-3xl border border-[#d9ddd7] bg-white p-12 text-center text-[#68726e]">No approved sources match this search.</div> : visible.map((chunk) => {
            const meta = sourceMeta[chunk.id];
            return <article key={chunk.id} className="rounded-3xl border border-[#d9ddd7] bg-white p-6"><div className="flex flex-col justify-between gap-4 md:flex-row md:items-start"><div><div className="flex flex-wrap items-center gap-2"><h2 className="font-semibold">{chunk.document}</h2><span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${meta.status === "approved" ? "bg-[#dff3e8] text-[#286246]" : "bg-[#fff0c9] text-[#7a5010]"}`}>{meta.status}</span></div><p className="mt-2 max-w-4xl text-sm leading-6 text-[#59645f]">{chunk.text}</p></div><div className="shrink-0 text-xs text-[#76807c]"><p>Owner: <span className="font-semibold text-[#4f5b56]">{meta.owner}</span></p><p className="mt-1">Reviewed: {meta.reviewed}</p></div></div><div className="mt-4 flex flex-wrap gap-2">{chunk.topics.map((item) => <button key={item} onClick={() => setTopic(item)} className="rounded-full bg-[#eef1ec] px-3 py-1 text-xs font-medium text-[#53605b] hover:bg-[#e1e6df]">{item}</button>)}</div><p className="mt-4 font-mono text-[11px] text-[#8b938f]">chunk_id: {chunk.id}</p></article>;
          })}
        </section>
      </div>
    </main>
  );
}
