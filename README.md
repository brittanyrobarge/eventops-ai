# EventOps AI

EventOps AI is a full-stack ticketing operations assistant for venues and live-event teams. It reviews upcoming event pages, finds missing or conflicting information, retrieves approved venue guidance, drafts grounded improvements, and keeps a human reviewer in control of publication.

The repository uses fictional venue, event, policy, and ticketing data. It does not connect to a real ticketing platform or content management system.

## Why I built it

Event information often arrives from several places: ticketing feeds, promoters, venue policies, and manually maintained content. That creates predictable problems:

- Missing ticket links or on-sale dates
- Conflicting door and start times
- Incomplete parking or accessibility information
- Weak event descriptions
- Missing structured event metadata

EventOps turns those problems into a prioritized opportunity inbox. It separates factual validation from language generation so the system can be useful without asking AI to make decisions that ordinary code can make more safely.

## Core workflow

1. Normalize event records from a mock ticketing feed.
2. Run deterministic readiness rules.
3. Retrieve relevant content from an approved source library.
4. Generate or load structured recommendations.
5. Let a human edit, approve, reject, or escalate each item.
6. Preview accepted changes and simulate CMS publication.
7. Record review history and generation telemetry.
8. Produce a client-ready opportunity briefing.

## Run locally

Requirements: Node.js and npm. Docker is not required.

```powershell
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Run the automated checks:

```powershell
npm test
npm run build
```

## Optional OpenAI provider

The application works without an API key by using a deterministic local provider. To exercise the real provider boundary, copy `.env.example` to `.env.local` and set:

```env
OPENAI_API_KEY=your-key
OPENAI_MODEL=gpt-5.4-nano
```

The key is read only on the server. The OpenAI path uses the Responses API with Zod Structured Outputs, then verifies that returned finding and source identifiers exist in application state.

## Product areas

### Opportunity Inbox

Prioritizes upcoming events using readiness score, severity, on-sale timing, and workflow status.

### Event Review

Shows deterministic findings, grounded recommendations, citations, editing controls, a before-and-after preview, and an activity history. Missing authoritative facts are escalated instead of invented.

### Source Library

Makes retrieval governance visible through approved chunks, source owners, review dates, topics, and stable citation identifiers.

### Integrations

Demonstrates cursor-based ticketing ingestion, external-to-internal field mapping, source provenance, processing counts, warnings, and persisted sync history.

### Eval Lab

Runs five product-specific regression fixtures against the active provider. The release gate checks finding scope, URL hallucination prevention, citation validity, expected coverage, and structured output completeness.

### Insights

Tracks provider, model, prompt version, retrieved sources, latency, token usage, acceptance, rejection, and publication outcomes.

### Opportunity Briefing

Converts internal review work into a printable, copy-ready weekly summary for venue partners.

### Architecture

Explains trust boundaries, MVP tradeoffs, production extraction points, and failure behavior.

## Architecture

```mermaid
flowchart LR
    A[Ticketing feed] --> B[Normalize event facts]
    B --> C[Deterministic readiness rules]
    C --> D[Approved-source retrieval]
    D --> E{Recommendation provider}
    E -->|Default| F[Local deterministic provider]
    E -->|Optional key| G[OpenAI Responses API]
    F --> H[Validated recommendations]
    G --> H
    H --> I[Human review]
    I --> J[Activity and telemetry]
    I --> K[Simulated CMS publish]
```

### Trust boundaries

| Layer | Responsibility | Guardrail |
| --- | --- | --- |
| Source systems | Dates, times, ticket URLs, venue facts | Never inferred when missing |
| Readiness rules | Objective validation | Deterministic and unit tested |
| Retrieval | Select approved context | Stable source identifiers |
| AI provider | Explain and draft language | Structured and runtime validated |
| Human reviewer | Edit, approve, reject, escalate | Required before publication |

## Technology choices

- **Next.js 16 and React 19** â€” one full-stack product surface with server and client boundaries
- **TypeScript** â€” shared domain contracts across rules, APIs, and UI
- **Tailwind CSS 4** â€” responsive styling without a component framework dependency
- **Zod** â€” runtime validation for API input, persisted state, and AI output
- **OpenAI JavaScript SDK** â€” optional structured recommendation provider
- **Vitest** â€” unit, contract, regression, and workflow tests
- **File-backed JSON state** â€” simple Docker-free persistence for a single-user demo
- **Browser local storage** â€” resilience fallback when server persistence is unavailable

## Important implementation decisions

### Code handles facts

Missing fields, URLs, time conflicts, and schema completeness are checked with TypeScript rules. These checks are cheaper, faster, and more explainable than model judgment.

### AI handles language

The recommendation provider explains why a finding matters and drafts useful copy from retrieved venue content.

### Missing authority becomes escalation

The system does not invent a ticket URL, on-sale date, or event time. When an authoritative value is absent or contradictory, the UI creates an escalation path.

### Retrieval is deliberately simple

The demo corpus contains only a few controlled source chunks, so local retrieval uses transparent token overlap and topic boosts. A production implementation would evaluate embeddings and PostgreSQL with pgvector once corpus size or semantic-search quality justified it.

### The provider is replaceable

The local and OpenAI providers return the same validated contract. The rest of the application does not need to know which provider produced the recommendations.

## API routes

- `GET /api/events` â€” normalized events and readiness results
- `GET /api/sources` â€” approved retrieval corpus
- `POST /api/recommendations` â€” structured grounded recommendations
- `GET|PUT|DELETE /api/review-state` â€” workflow persistence and reset
- `GET|POST /api/integrations/ticketing` â€” mock incremental ticketing sync
- `GET|POST /api/evaluations` â€” evaluation history and release-gate execution
- `GET /api/briefing` â€” client-safe opportunity summary
- `GET /api/health` â€” provider, prompt version, event count, and corpus status

## Test coverage

The suite covers:

- Readiness findings, scores, and severity
- Clean-event restraint
- Policy retrieval
- Recommendation scope and source validity
- Ticket URL hallucination prevention
- Every seeded event
- Review and integration state contracts
- Event source provenance
- Briefing aggregation
- Generate â†’ approve â†’ publish â†’ briefing workflow
- AI evaluation fixtures and release gate

## Production evolution

The local architecture is optimized for a reliable portfolio demo, not multi-tenant production. A production version would add:

- PostgreSQL for events, decisions, audit history, and tenant isolation
- pgvector or a managed vector service for larger policy corpora
- Queue-backed idempotent ingestion with retries and dead-letter handling
- Raw source-payload retention for traceability
- Authentication and venue-scoped authorization
- Prompt registry, shadow evaluations, cost limits, and provider fallbacks
- A real CMS adapter that accepts only approved change sets
- AWS App Runner or ECS, RDS, Secrets Manager, and centralized observability

## Honest limitations

- All event, venue, and integration data is fictional.
- Ticketing synchronization and CMS publication are simulated.
- Local retrieval is lexical, not embedding based.
- File-backed state supports one local user, not multiple instances.
- The local provider is deterministic; it is not a locally hosted language model.
- The optional OpenAI path requires a valid API key and account access.
- The evaluation dataset is intentionally small and designed for regression demonstrations.

## Guided demo

Use the **Guided demo** button in the lower-right corner. It walks through:

1. Portfolio prioritization
2. Grounded human review
3. Source governance
4. Ticketing ingestion
5. AI release evaluation
6. AI outcome measurement
7. Proactive partner delivery
8. Architecture and tradeoffs

The hero event can be opened directly at `/?event=midnight-echoes`.


