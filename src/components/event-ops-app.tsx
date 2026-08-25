"use client";

import { useEffect, useMemo, useState } from "react";
import { events } from "@/lib/mock-data";
import { auditEvent, highestSeverity, readinessScore } from "@/lib/readiness";
import type { EventRecord } from "@/lib/types";
import BrandMark from "@/components/brand-mark";
import { useReviewWorkflow } from "@/hooks/use-review-workflow";

type Filter = "all" | "critical" | "on-sale" | "ready" | "published";

const formatDate = (value: string) =>
  new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(new Date(value));

const severityStyles = {
  critical: "bg-[#fee8e2] text-[#a22d18]",
  warning: "bg-[#fff0c9] text-[#7a5010]",
  suggestion: "bg-[#e8edf8] text-[#365486]",
  ready: "bg-[#dff3e8] text-[#286246]",
};

export default function EventOpsApp() {
  const [filter, setFilter] = useState<Filter>("all");
  const [selected, setSelected] = useState<EventRecord | null>(null);
  const {
    activity,
    addActivity,
    decisions,
    decide,
    drafts,
    generationError,
    generationMeta,
    isGenerating,
    publish,
    publishedEventIds,
    recommendations,
    resetDemo,
    syncStatus,
    updateDraft,
  } = useReviewWorkflow(selected);

  useEffect(() => {
    const eventId = new URLSearchParams(window.location.search).get("event");
    if (eventId) setSelected(events.find((event) => event.id === eventId) ?? null);
  }, []);

  function openEvent(event: EventRecord) {
    window.history.replaceState(null, "", `/?event=${encodeURIComponent(event.id)}`);
    setSelected(event);
  }

  function closeEvent() {
    window.history.replaceState(null, "", "/");
    setSelected(null);
  }

  const auditedEvents = useMemo(
    () => events.map((event) => ({ event, findings: auditEvent(event) })),
    [],
  );

  const portfolioMetrics = useMemo(() => {
    const scores = auditedEvents.map(({ findings }) => readinessScore(findings));
    return {
      averageScore: Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length),
      criticalCount: auditedEvents.filter(({ findings }) => highestSeverity(findings) === "critical").length,
      readyCount: auditedEvents.filter(({ findings }) => findings.length === 0).length,
      accessibilityCoverage: Math.round((events.filter((event) => event.accessibilityGuidance).length / events.length) * 100),
    };
  }, [auditedEvents]);

  const visibleEvents = auditedEvents.filter(({ event, findings }) => {
    const severity = highestSeverity(findings);
    if (filter === "critical") return severity === "critical";
    if (filter === "ready") return findings.length === 0;
    if (filter === "published") return publishedEventIds.includes(event.id);
    if (filter === "on-sale") return Boolean(event.onSaleAt) && new Date(event.onSaleAt!) <= new Date("2026-08-31");
    return true;
  });

  if (selected) {
    const findings = auditEvent(selected);
    const eventRecommendations = recommendations.filter((recommendation) =>
      findings.some((finding) => finding.code === recommendation.findingCode),
    );
    const approved = eventRecommendations.filter((recommendation) => decisions[recommendation.id] === "approved");
    const eventActivity = activity.filter((entry) => entry.eventId === selected.id);
    const isPublished = publishedEventIds.includes(selected.id);

    return (
      <main id="main-content" className="min-h-screen bg-[#f4f3ee] text-[#17221f]">
        <div className="sr-only" aria-live="polite">{isGenerating ? "Generating grounded recommendations" : generationError ? generationError : isPublished ? "Changes published to the simulated CMS" : generationMeta ? `${eventRecommendations.length} recommendations ready for review` : ""}</div>
        <a href="#review-workspace" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2">Skip to review workspace</a>
        <header className="border-b border-[#d9ddd7] bg-white">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
            <button onClick={closeEvent} className="text-sm font-semibold text-[#53605b] hover:text-[#17221f] focus-visible:outline-2 focus-visible:outline-offset-4">← Opportunity inbox</button>
            <div className="flex items-center gap-3"><a href="/briefing" className="text-sm font-semibold text-[#53605b] hover:text-[#17221f]">Briefing</a><a href="/evals" className="text-sm font-semibold text-[#53605b] hover:text-[#17221f]">Evals</a><a href="/integrations" className="text-sm font-semibold text-[#53605b] hover:text-[#17221f]">Integrations</a><a href="/insights" className="text-sm font-semibold text-[#53605b] hover:text-[#17221f]">Insights</a><a href="/sources" className="text-sm font-semibold text-[#53605b] hover:text-[#17221f]">Sources</a><BrandMark /></div>
          </div>
        </header>

        <div id="review-workspace" className="mx-auto max-w-7xl px-6 py-10">
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#db4b2d]">Review opportunity</p>
              <h1 className="mt-2 text-4xl font-semibold tracking-tight">{selected.title}</h1>
              <p className="mt-2 text-[#68726e]">{formatDate(selected.eventDate)} · {selected.doorsAt ? `Doors ${selected.doorsAt}` : "Doors TBD"} · {selected.startsAt ?? "Start TBD"}</p>
              <div className="mt-3 flex flex-wrap gap-2 text-xs text-[#68726e]"><span className="rounded-full bg-white px-3 py-1.5">Source: {selected.sourceSystem}</span><span className="rounded-full bg-white px-3 py-1.5 font-mono">{selected.externalId}</span><span className="rounded-full bg-white px-3 py-1.5">Synced {new Date(selected.lastSyncedAt).toLocaleString()}</span></div>
            </div>
            <div className="flex gap-3">
              <div className="rounded-2xl bg-white px-5 py-3 text-center shadow-sm"><p className="text-xs text-[#68726e]">Readiness</p><p className="text-xl font-bold">{readinessScore(findings)}</p></div>
              <div className="rounded-2xl bg-white px-5 py-3 text-center shadow-sm"><p className="text-xs text-[#68726e]">Open gaps</p><p className="text-xl font-bold">{findings.length}</p></div>
            </div>
          </div>

          <div className="mt-8 grid gap-7 lg:grid-cols-[0.9fr_1.35fr]">
            <div className="space-y-7">
              <section className="rounded-3xl border border-[#d9ddd7] bg-white p-6">
                <h2 className="text-lg font-semibold">Readiness audit</h2>
                <p className="mt-1 text-sm text-[#68726e]">Deterministic checks · no AI used</p>
                <div className="mt-5 divide-y divide-[#e6e8e4]">
                  {findings.map((finding) => (
                    <div key={finding.code} className="py-4 first:pt-0 last:pb-0">
                      <div className="flex items-center justify-between gap-3">
                        <p className="font-semibold">{finding.label}</p>
                        <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold uppercase ${severityStyles[finding.severity]}`}>{finding.severity}</span>
                      </div>
                      <p className="mt-1 text-sm leading-6 text-[#68726e]">{finding.detail}</p>
                      {!eventRecommendations.some((recommendation) => recommendation.findingCode === finding.code) && finding.severity !== "suggestion" && <button onClick={() => addActivity(selected.id, "escalated", `${finding.label} escalated to source-system owner`)} className="mt-3 rounded-full border border-[#9b3b29] px-3 py-1.5 text-xs font-semibold text-[#9b3b29] hover:bg-[#fff3ef]">Escalate to source owner →</button>}
                    </div>
                  ))}
                </div>
              </section>

              <section className="rounded-3xl bg-[#17221f] p-6 text-white">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#aab8b3]">Trust model</p>
                <p className="mt-3 leading-7 text-[#e6ece9]">Rules identify the gap. Approved venue sources ground the draft. You decide what changes.</p>
              </section>
            </div>

            <div className="space-y-7">
              <section className="rounded-3xl border border-[#d9ddd7] bg-white p-6">
                <div className="flex items-center justify-between gap-4">
                  <div><h2 className="text-lg font-semibold">Grounded recommendations</h2><p className="mt-1 text-sm text-[#68726e]">Server-generated · validated · citations included</p></div>
                  <span className="rounded-full bg-[#ecefe9] px-3 py-1 text-xs font-semibold">{isGenerating ? "Retrieving…" : `${eventRecommendations.length} drafts`}</span>
                </div>

                {generationMeta && <div className="mt-4 flex flex-wrap gap-2 text-xs text-[#5c6762]"><span className="rounded-full bg-[#f1f4ef] px-3 py-1.5">Provider: {generationMeta.provider}</span><span className="rounded-full bg-[#f1f4ef] px-3 py-1.5">{generationMeta.model}</span><span className="rounded-full bg-[#f1f4ef] px-3 py-1.5">{generationMeta.promptVersion}</span><span className="rounded-full bg-[#f1f4ef] px-3 py-1.5">{generationMeta.retrievedChunkIds.length} sources retrieved</span><span className="rounded-full bg-[#f1f4ef] px-3 py-1.5">{generationMeta.latencyMs}ms</span></div>}
                {generationError && <p className="mt-4 rounded-xl bg-[#f9e6e2] p-4 text-sm text-[#822e21]">{generationError}. The readiness audit is still available.</p>}
                {isGenerating && <div className="mt-6 space-y-3" aria-label="Generating recommendations"><div className="h-28 animate-pulse rounded-2xl bg-[#eff1ed]"/><div className="h-28 animate-pulse rounded-2xl bg-[#eff1ed]"/></div>}

                <div className={`${isGenerating ? "hidden" : "mt-6"} space-y-5`}>
                  {eventRecommendations.map((recommendation) => {
                    const decision = decisions[recommendation.id] ?? "pending";
                    return (
                      <article key={recommendation.id} className="rounded-2xl border border-[#dde1db] p-5">
                        <div className="flex items-start justify-between gap-4">
                          <div><p className="font-semibold">{recommendation.headline}</p><p className="mt-1 text-sm leading-6 text-[#68726e]">{recommendation.rationale}</p></div>
                          <span className="shrink-0 rounded-full bg-[#dff3e8] px-2.5 py-1 text-[11px] font-bold uppercase text-[#286246]">{recommendation.confidence}</span>
                        </div>
                        <textarea
                          aria-label={`Proposed copy for ${recommendation.headline}`}
                          value={drafts[recommendation.id]}
                          onChange={(event) => updateDraft(recommendation.id, event.target.value)}
                          onBlur={() => addActivity(selected.id, "edited", `${recommendation.headline} copy edited`)}
                          className="mt-4 min-h-28 w-full resize-y rounded-xl border border-[#d9ddd7] bg-[#fafbf8] p-3 text-sm leading-6 outline-none focus:border-[#667f74]"
                        />
                        <details className="mt-3 rounded-xl bg-[#f2f4f0] px-4 py-3 text-sm">
                          <summary className="cursor-pointer font-semibold">Source · {recommendation.sourceLabel}</summary>
                          <p className="mt-2 leading-6 text-[#5f6965]">“{recommendation.sourceExcerpt}”</p>
                        </details>
                        <div className="mt-4 flex flex-wrap gap-2">
                          <button onClick={() => { decide(recommendation.id, "approved"); addActivity(selected.id, "approved", `${recommendation.headline} approved`); }} className={`rounded-full px-4 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 ${decision === "approved" ? "bg-[#286246] text-white" : "bg-[#e3eee8] text-[#286246]"}`}>✓ Approve</button>
                          <button onClick={() => { decide(recommendation.id, "rejected"); addActivity(selected.id, "rejected", `${recommendation.headline} rejected`); }} className={`rounded-full px-4 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 ${decision === "rejected" ? "bg-[#822e21] text-white" : "bg-[#f5e8e5] text-[#822e21]"}`}>Reject</button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>

              <section className="overflow-hidden rounded-3xl border border-[#d9ddd7] bg-white">
                <div className="flex items-center justify-between border-b border-[#e4e7e2] px-6 py-4"><div><h2 className="font-semibold">Before / after</h2><p className="text-sm text-[#68726e]">Current page compared with accepted changes</p></div><span className="rounded-full bg-[#f1eee3] px-3 py-1 text-xs font-semibold">{approved.length} accepted</span></div>
                <div className="grid border-b border-[#e4e7e2] md:grid-cols-2">
                  <div className="border-b border-[#e4e7e2] p-5 md:border-b-0 md:border-r"><p className="text-xs font-bold uppercase tracking-wide text-[#7b837f]">Current</p><p className="mt-3 text-sm leading-6 text-[#5c6762]">{selected.description}</p><p className="mt-4 text-xs font-semibold text-[#a22d18]">Parking and accessibility guidance absent</p></div>
                  <div className="bg-[#f7faf6] p-5"><p className="text-xs font-bold uppercase tracking-wide text-[#286246]">Proposed</p><p className="mt-3 text-sm leading-6 text-[#405049]">{eventRecommendations.find((item) => item.findingCode === "EVENT_DESCRIPTION_WEAK" && decisions[item.id] === "approved") ? drafts[eventRecommendations.find((item) => item.findingCode === "EVENT_DESCRIPTION_WEAK" && decisions[item.id] === "approved")!.id] : selected.description}</p><p className="mt-4 text-xs font-semibold text-[#286246]">{approved.length ? `${approved.length} reviewed improvement${approved.length === 1 ? "" : "s"}` : "Approve recommendations to preview changes"}</p></div>
                </div>
                <div className="bg-[linear-gradient(120deg,#182821,#315649)] px-7 py-10 text-white"><p className="text-xs font-bold uppercase tracking-[0.16em] text-[#c5d2cc]">{selected.subtitle ?? selected.venueName}</p><h3 className="mt-3 text-3xl font-semibold">{selected.title}</h3><p className="mt-3 text-[#d5dfda]">{formatDate(selected.eventDate)} · {selected.startsAt}</p></div>
                <div className="space-y-5 p-7">
                  <p className="leading-7 text-[#4f5b56]">{eventRecommendations.find((item) => item.findingCode === "EVENT_DESCRIPTION_WEAK" && decisions[item.id] === "approved") ? drafts[eventRecommendations.find((item) => item.findingCode === "EVENT_DESCRIPTION_WEAK" && decisions[item.id] === "approved")!.id] : selected.description}</p>
                  {approved.filter((item) => item.findingCode !== "EVENT_DESCRIPTION_WEAK").map((item) => <div key={item.id} className="rounded-xl bg-[#f1f4ef] p-4"><p className="font-semibold">{item.headline.replace("Add ", "")}</p><p className="mt-1 text-sm leading-6 text-[#5c6762]">{drafts[item.id]}</p></div>)}
                  <button disabled={approved.length === 0 || isPublished} onClick={() => { publish(selected.id); addActivity(selected.id, "published", `${approved.length} approved changes published to simulated CMS`); }} className="w-full rounded-full bg-[#db4b2d] px-5 py-3 font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-40">{isPublished ? "✓ Published to simulated CMS" : "Simulate publish to CMS"}</button>
                  <p className="text-center text-xs text-[#7b837f]">Demo only · no CMS connection or external write</p>
                </div>
              </section>

              <section className="rounded-3xl border border-[#d9ddd7] bg-white p-6">
                <div className="flex items-center justify-between"><div><h2 className="font-semibold">Activity history</h2><p className="mt-1 text-sm text-[#68726e]">Audit trail for this review</p></div><span className="text-xs text-[#7b837f]">Reviewer: Demo user</span></div>
                <ol className="mt-5 space-y-4">
                  {eventActivity.length === 0 ? <li className="text-sm text-[#68726e]">No review activity yet.</li> : eventActivity.map((entry) => <li key={entry.id} className="flex gap-3 text-sm"><span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#db4b2d]"/><div><p className="font-medium">{entry.label}</p><time className="mt-0.5 block text-xs text-[#7b837f]" dateTime={entry.at}>{new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", month: "short", day: "numeric" }).format(new Date(entry.at))}</time></div></li>)}
                </ol>
              </section>
            </div>
          </div>
        </div>
      </main>
    );
  }

  const filters: { id: Filter; label: string }[] = [
    { id: "all", label: "All events" },
    { id: "critical", label: "Critical" },
    { id: "on-sale", label: "On sale soon" },
    { id: "ready", label: "Ready" },
    { id: "published", label: "Published" },
  ];

  return (
    <main id="main-content" className="min-h-screen bg-[#f4f3ee] text-[#17221f]">
      <div className="sr-only" aria-live="polite">Review state is {syncStatus === "saved" ? "saved" : syncStatus === "error" ? "using the local fallback" : "saving"}.</div>
      <div className="mx-auto max-w-7xl px-6 py-10">
        <nav className="flex items-center justify-between"><BrandMark /><div className="flex items-center gap-2 sm:gap-4"><a href="/briefing" className="text-xs font-semibold text-[#db4b2d] hover:text-[#a73420] sm:text-sm">Briefing</a><a href="/evals" className="text-xs font-semibold text-[#53605b] hover:text-[#17221f] sm:text-sm">Evals</a><a href="/integrations" className="hidden text-xs font-semibold text-[#53605b] hover:text-[#17221f] md:inline">Integrations</a><a href="/insights" className="hidden text-xs font-semibold text-[#53605b] hover:text-[#17221f] sm:inline">Insights</a><a href="/sources" className="hidden text-xs font-semibold text-[#53605b] hover:text-[#17221f] lg:inline">Sources</a><span className={`hidden text-xs font-medium xl:inline ${syncStatus === "error" ? "text-[#a22d18]" : "text-[#68726e]"}`}>{syncStatus === "loading" ? "Saving…" : syncStatus === "saved" ? "Saved" : "Local fallback"}</span><button onClick={resetDemo} className="rounded-full border border-[#ccd1cb] bg-white px-3 py-1.5 text-xs font-semibold text-[#53605b] hover:border-[#8c9892]">Reset</button></div></nav>
        <div className="mt-16 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div><p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#db4b2d]">Ticketing operations assistant</p><h1 className="mt-3 text-4xl font-semibold tracking-tight md:text-5xl">Opportunity inbox</h1><p className="mt-3 max-w-2xl text-lg text-[#5f6965]">Upcoming event pages that need attention before fans find the gaps.</p></div>
          <div className="rounded-full border border-[#ccd1cb] bg-white px-4 py-2 text-sm font-medium">{events.length} upcoming events</div>
        </div>

        <section aria-label="Portfolio readiness summary" className="mt-9 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-[#d9ddd7] bg-white p-5"><p className="text-xs font-semibold uppercase tracking-wide text-[#76807c]">Average readiness</p><p className="mt-2 text-3xl font-semibold">{portfolioMetrics.averageScore}<span className="text-base text-[#8a938f]">/100</span></p></div>
          <div className="rounded-2xl border border-[#ecd0ca] bg-[#fff9f7] p-5"><p className="text-xs font-semibold uppercase tracking-wide text-[#9b4b3b]">Critical attention</p><p className="mt-2 text-3xl font-semibold text-[#a22d18]">{portfolioMetrics.criticalCount}</p></div>
          <div className="rounded-2xl border border-[#cfe2d7] bg-[#f7fcf9] p-5"><p className="text-xs font-semibold uppercase tracking-wide text-[#47705a]">Publish ready</p><p className="mt-2 text-3xl font-semibold text-[#286246]">{portfolioMetrics.readyCount}</p></div>
          <div className="rounded-2xl border border-[#d9ddd7] bg-white p-5"><p className="text-xs font-semibold uppercase tracking-wide text-[#76807c]">Accessibility coverage</p><p className="mt-2 text-3xl font-semibold">{portfolioMetrics.accessibilityCoverage}%</p></div>
        </section>

        <div className="mt-9 flex flex-wrap gap-2">
          {filters.map((item) => <button key={item.id} onClick={() => setFilter(item.id)} className={`rounded-full px-4 py-2 text-sm font-semibold transition ${filter === item.id ? "bg-[#17221f] text-white" : "border border-[#d4d9d3] bg-white text-[#53605b] hover:border-[#8c9892]"}`}>{item.label}</button>)}
        </div>

        <section className="mt-6 overflow-hidden rounded-3xl border border-[#d9ddd7] bg-white shadow-[0_20px_60px_rgba(23,34,31,0.06)]">
          {visibleEvents.length === 0 ? <div className="p-12 text-center text-[#68726e]">No events match this view.</div> : visibleEvents.map(({ event, findings }, index) => {
            const severity = highestSeverity(findings);
            const score = readinessScore(findings);
            return (
              <article key={event.id} className={`grid gap-5 p-6 transition hover:bg-[#fafbf8] md:grid-cols-[1fr_auto] md:items-center ${index ? "border-t border-[#e5e7e3]" : ""}`}>
                <div className="flex items-start gap-5">
                  <div className={`grid h-14 w-14 shrink-0 place-items-center rounded-full text-lg font-bold ${severityStyles[severity]}`}>{score}</div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2"><h2 className="text-lg font-semibold">{event.title}</h2><span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${severityStyles[severity]}`}>{severity}</span>{publishedEventIds.includes(event.id) && <span className="rounded-full bg-[#17221f] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white">published</span>}{!publishedEventIds.includes(event.id) && activity.some((entry) => entry.eventId === event.id) && <span className="rounded-full bg-[#ece8f5] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-[#5c4682]">in review</span>}</div>
                    <p className="mt-1 text-sm text-[#68726e]">{formatDate(event.eventDate)} · {event.startsAt ?? "Time TBD"}</p>
                    <p className="mt-2 text-sm text-[#4f5b56]">{findings.length ? `${findings.length} ${findings.length === 1 ? "opportunity" : "opportunities"} detected · ${findings[0].label}` : "All required event-page checks passed"}</p>
                  </div>
                </div>
                <button onClick={() => openEvent(event)} className="rounded-full bg-[#17221f] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#2d3c37] focus-visible:outline-2 focus-visible:outline-offset-4">{findings.length ? "Review opportunity" : "View event"} →</button>
              </article>
            );
          })}
        </section>
      </div>
    </main>
  );
}
