export type PolicyChunk = {
  id: string;
  document: string;
  text: string;
  topics: string[];
};

export const policyChunks: PolicyChunk[] = [
  {
    id: "accessibility-entry-01",
    document: "Harbor Center · Accessibility Guide",
    text: "Guests using an accessible entrance should enter through the North Lobby on College Street. Elevators serve all public levels, and accessible seating assistance is available from Guest Services.",
    topics: ["accessibility", "accessible", "entry", "elevator", "seating"],
  },
  {
    id: "parking-event-01",
    document: "Harbor Center · Parking & Directions",
    text: "Trade Street and College Street decks open two hours before event doors. Prepaid parking is recommended for high-attendance and sold-out events.",
    topics: ["parking", "arrival", "directions", "garage", "deck"],
  },
  {
    id: "promoter-artist-01",
    document: "Mock promoter feed · Artist description",
    text: "The Midnight Echoes are a cinematic alt-pop group touring behind a 2026 release, featuring fan favorites and an immersive new stage production.",
    topics: ["description", "summary", "artist", "mobile", "midnight", "echoes"],
  },
  {
    id: "promoter-blue-note-01",
    document: "Mock promoter feed · Blue Note Sessions",
    text: "Blue Note Sessions brings a rotating ensemble of Charlotte jazz artists together for an intimate set blending modern arrangements, improvisation, and classic standards.",
    topics: ["description", "summary", "artist", "mobile", "blue", "note", "jazz"],
  },
  {
    id: "ticketing-link-01",
    document: "Mock primary ticketing feed · Ticket inventory",
    text: "The public ticket destination for The Midnight Echoes is pending promoter approval and must not be invented or inferred by an AI system.",
    topics: ["ticket", "link", "url", "purchase", "ticketing"],
  },
  {
    id: "event-schema-01",
    document: "Harbor Center · Event publishing standard",
    text: "Every published event must include a title, start date, venue, canonical URL, ticket offer, and approved landscape image in its structured event record.",
    topics: ["schema", "structured", "image", "metadata", "event"],
  },
  {
    id: "publishing-times-01",
    document: "Harbor Center · Event publishing standard",
    text: "Door time, event start time, and on-sale time must come from the approved ticketing or promoter feed. Conflicts should be escalated to the feed owner rather than corrected from assumptions.",
    topics: ["doors", "start", "time", "sale", "ticketing", "conflict", "promoter"],
  },
];

const tokenize = (value: string) =>
  new Set(value.toLowerCase().match(/[a-z0-9]+/g)?.filter((token) => token.length > 2) ?? []);

export function retrievePolicyChunks(query: string, limit = 3) {
  const queryTokens = tokenize(query);

  return policyChunks
    .map((chunk) => {
      const searchable = tokenize(`${chunk.document} ${chunk.text} ${chunk.topics.join(" ")}`);
      const overlap = [...queryTokens].filter((token) => searchable.has(token)).length;
      const topicBoost = chunk.topics.filter((topic) => query.toLowerCase().includes(topic)).length * 2;
      return { chunk, score: overlap + topicBoost };
    })
    .filter((result) => result.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((result) => result.chunk);
}
