export const metadata = { title: "Architecture · EventOps AI" };

const boundaries = [
  ["Source facts", "Ticketing feeds and approved venue content", "Never inferred when absent"],
  ["Deterministic rules", "Nulls, URLs, timestamps, schema completeness", "Fast, explainable, testable"],
  ["Retrieval", "Selects only approved source chunks", "Stable IDs preserve citations"],
  ["AI provider", "Explains opportunities and drafts copy", "Structured output is validated"],
  ["Human authority", "Edits, approves, rejects, or escalates", "Required before publication"],
];

export default function ArchitecturePage() {
  return <main className="min-h-screen bg-[#f4f3ee] text-[#17221f]">
    <header className="border-b border-[#d9ddd7] bg-white"><div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5"><a href="/" className="text-sm font-semibold text-[#53605b] hover:text-[#17221f]">← Opportunity inbox</a><div className="flex items-center gap-4"><a href="/evals" className="text-sm font-semibold text-[#53605b] hover:text-[#17221f]">Evals</a><a href="/briefing" className="text-sm font-semibold text-[#53605b] hover:text-[#17221f]">Briefing</a><a href="/insights" className="text-sm font-semibold text-[#53605b] hover:text-[#17221f]">Insights</a><div className="text-sm font-semibold">EventOps <span className="text-[#db4b2d]">AI</span></div></div></div></header>
    <div className="mx-auto max-w-7xl px-6 py-10">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#db4b2d]">System design</p><h1 className="mt-3 text-4xl font-semibold tracking-tight">Architecture and tradeoffs</h1><p className="mt-3 max-w-3xl text-lg leading-7 text-[#5f6965]">A small deployable surface with explicit trust boundaries—and clear extraction points when scale or operational needs justify them.</p>

      <section className="mt-10 rounded-3xl bg-[#17221f] p-7 text-white"><p className="text-xs font-bold uppercase tracking-[0.16em] text-[#aab8b3]">Request flow</p><div className="mt-6 grid gap-3 text-center text-sm font-semibold lg:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr_auto_1fr]"><Node>Ticketing feed</Node><Arrow/><Node>Normalize + audit</Node><Arrow/><Node>Retrieve sources</Node><Arrow/><Node>Draft + validate</Node><Arrow/><Node>Human review</Node></div><p className="mt-6 text-sm leading-6 text-[#cbd6d1]">Publication is simulated. A production CMS adapter would receive only an explicitly approved change set and record the external response in the activity stream.</p></section>

      <section className="mt-8"><h2 className="text-2xl font-semibold">Trust boundaries</h2><div className="mt-5 overflow-hidden rounded-3xl border border-[#d9ddd7] bg-white"><div className="hidden grid-cols-[0.7fr_1.3fr_1fr] border-b border-[#dfe3dd] bg-[#f1f3ef] px-6 py-3 text-xs font-bold uppercase tracking-wide text-[#6d7772] md:grid"><span>Layer</span><span>Responsibility</span><span>Guardrail</span></div>{boundaries.map(([layer,responsibility,guardrail]) => <div key={layer} className="grid gap-2 border-b border-[#e5e8e3] px-6 py-5 last:border-0 md:grid-cols-[0.7fr_1.3fr_1fr]"><p className="font-semibold">{layer}</p><p className="text-sm leading-6 text-[#59645f]">{responsibility}</p><p className="text-sm leading-6 text-[#59645f]">{guardrail}</p></div>)}</div></section>

      <div className="mt-8 grid gap-7 lg:grid-cols-2">
        <section className="rounded-3xl border border-[#d9ddd7] bg-white p-7"><p className="text-xs font-bold uppercase tracking-[0.16em] text-[#db4b2d]">MVP decisions</p><h2 className="mt-2 text-2xl font-semibold">Why this stays simple</h2><ul className="mt-5 space-y-4 text-sm leading-6 text-[#53605b]"><Item title="One Next.js application">Reduces deployment and coordination overhead while preserving server/client boundaries.</Item><Item title="File-backed state">Keeps Windows ARM64 setup Docker-free; explicitly unsuitable for multiple instances.</Item><Item title="Transparent lexical retrieval">Makes the tiny fictional corpus inspectable and deterministic before vector infrastructure adds value.</Item><Item title="Local provider fallback">Keeps the demo reliable while the optional OpenAI provider exercises the same validated contract.</Item></ul></section>
        <section className="rounded-3xl border border-[#d9ddd7] bg-white p-7"><p className="text-xs font-bold uppercase tracking-[0.16em] text-[#47705a]">Production evolution</p><h2 className="mt-2 text-2xl font-semibold">Extraction when justified</h2><ul className="mt-5 space-y-4 text-sm leading-6 text-[#53605b]"><Item title="PostgreSQL + pgvector">Transactional workflow state, tenant isolation, immutable audit records, and scalable semantic retrieval.</Item><Item title="Queue-backed ingestion">Idempotent consumers, retries, dead-letter handling, and event-driven opportunity creation.</Item><Item title="AWS application platform">App Runner or ECS with RDS, Secrets Manager, centralized logs, alarms, and autoscaling.</Item><Item title="Provider evaluation layer">Prompt registry, shadow runs, regression datasets, cost thresholds, and model fallback policies.</Item></ul></section>
      </div>

      <section className="mt-8 rounded-3xl border border-[#d9ddd7] bg-white p-7"><h2 className="text-2xl font-semibold">Failure behavior</h2><div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-4"><Failure title="Ticket feed unavailable" response="Keep last normalized facts, show freshness, retry with backoff, and do not publish."/><Failure title="Source fact missing" response="Create an escalation instead of asking the model to guess."/><Failure title="Model invalid or unavailable" response="Reject malformed output and fall back to deterministic local drafts or rules-only review."/><Failure title="Publish adapter fails" response="Retain approved state, record the failure, and allow an idempotent retry."/></div></section>

      <section className="mt-8 rounded-3xl bg-[#e8efe9] p-7"><p className="text-xs font-bold uppercase tracking-[0.16em] text-[#47705a]">Interview summary</p><p className="mt-3 max-w-4xl text-xl leading-8 text-[#34463e]">I optimized the MVP for learning speed and trust, not infrastructure theater. Every boundary can be extracted later, but the current architecture is sufficient to validate whether venue teams recognize, accept, and act on proactive opportunities.</p></section>
    </div>
  </main>;
}

function Node({ children }: { children: React.ReactNode }) { return <div className="rounded-xl bg-[#293933] px-4 py-5">{children}</div>; }
function Arrow() { return <span className="self-center text-[#9eaea7]" aria-hidden>→</span>; }
function Item({ title, children }: { title: string; children: React.ReactNode }) { return <li className="flex gap-3"><span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#db4b2d]"/><div><strong className="text-[#34413b]">{title}.</strong> {children}</div></li>; }
function Failure({ title, response }: { title: string; response: string }) { return <article className="rounded-2xl bg-[#f5f6f3] p-5"><h3 className="font-semibold">{title}</h3><p className="mt-2 text-sm leading-6 text-[#5c6762]">{response}</p></article>; }
