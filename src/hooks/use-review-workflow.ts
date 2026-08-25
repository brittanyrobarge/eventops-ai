"use client";

import { useEffect, useState } from "react";
import { STORAGE_KEYS } from "@/lib/product";
import type { EventRecord, Recommendation, RecommendationDecision } from "@/lib/types";

export type GenerationMeta = {
  provider: "local" | "openai";
  model: string;
  retrievedChunkIds: string[];
  latencyMs: number;
  promptVersion: string;
  inputTokens: number;
  outputTokens: number;
};

export type ActivityEntry = {
  id: string;
  eventId: string;
  action: "generated" | "approved" | "rejected" | "edited" | "escalated" | "published";
  label: string;
  at: string;
};

type AiRun = GenerationMeta & {
  id: string;
  eventId: string;
  recommendationCount: number;
  createdAt: string;
};

type SavedReviewState = {
  decisions: Record<string, RecommendationDecision>;
  drafts: Record<string, string>;
  activity: ActivityEntry[];
  publishedEventIds: string[];
  aiRuns: AiRun[];
};

const emptyState: SavedReviewState = {
  decisions: {},
  drafts: {},
  activity: [],
  publishedEventIds: [],
  aiRuns: [],
};

function hasSavedWork(state: SavedReviewState | null) {
  return Boolean(
    state &&
      (Object.keys(state.decisions).length ||
        Object.keys(state.drafts).length ||
        state.activity.length ||
        state.publishedEventIds.length ||
        state.aiRuns.length),
  );
}

export function useReviewWorkflow(selectedEvent: EventRecord | null) {
  const [decisions, setDecisions] = useState<SavedReviewState["decisions"]>({});
  const [drafts, setDrafts] = useState<SavedReviewState["drafts"]>({});
  const [activity, setActivity] = useState<ActivityEntry[]>([]);
  const [publishedEventIds, setPublishedEventIds] = useState<string[]>([]);
  const [aiRuns, setAiRuns] = useState<AiRun[]>([]);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [generationMeta, setGenerationMeta] = useState<GenerationMeta | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [hasHydrated, setHasHydrated] = useState(false);
  const [syncStatus, setSyncStatus] = useState<"loading" | "saved" | "error">("loading");

  // Prefer server state when it exists, while keeping local storage as an offline fallback.
  useEffect(() => {
    async function hydrate() {
      try {
        const localRaw = window.localStorage.getItem(STORAGE_KEYS.reviewState);
        const localState = localRaw ? (JSON.parse(localRaw) as SavedReviewState) : null;
        const response = await fetch("/api/review-state", { cache: "no-store" });
        const serverState = response.ok ? ((await response.json()) as SavedReviewState) : null;
        const savedState = hasSavedWork(serverState) ? serverState : localState;

        if (savedState) {
          setDecisions(savedState.decisions ?? {});
          setDrafts(savedState.drafts ?? {});
          setActivity(savedState.activity ?? []);
          setPublishedEventIds(savedState.publishedEventIds ?? []);
          setAiRuns(savedState.aiRuns ?? []);
        }
        setSyncStatus(response.ok ? "saved" : "error");
      } catch {
        setSyncStatus("error");
      } finally {
        setHasHydrated(true);
      }
    }

    void hydrate();
  }, []);

  // Debouncing avoids sending a request for every keystroke while copy is edited.
  useEffect(() => {
    if (!hasHydrated) return;

    const state = { decisions, drafts, activity, publishedEventIds, aiRuns };
    window.localStorage.setItem(STORAGE_KEYS.reviewState, JSON.stringify(state));
    setSyncStatus("loading");

    const timeout = window.setTimeout(() => {
      void fetch("/api/review-state", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(state),
      })
        .then((response) => setSyncStatus(response.ok ? "saved" : "error"))
        .catch(() => setSyncStatus("error"));
    }, 250);

    return () => window.clearTimeout(timeout);
  }, [activity, aiRuns, decisions, drafts, hasHydrated, publishedEventIds]);

  useEffect(() => {
    if (!selectedEvent) return;

    const controller = new AbortController();

    async function generateRecommendations(event: EventRecord) {
      setIsGenerating(true);
      setGenerationError(null);

      try {
        const response = await fetch("/api/recommendations", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ eventId: event.id }),
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("Could not generate recommendations");

        const result = (await response.json()) as GenerationMeta & {
          recommendations: Recommendation[];
        };
        const createdAt = new Date().toISOString();

        setRecommendations(result.recommendations);
        setGenerationMeta(result);
        setAiRuns((current) => [
          {
            id: `${Date.now()}-${event.id}`,
            eventId: event.id,
            provider: result.provider,
            model: result.model,
            promptVersion: result.promptVersion,
            retrievedChunkIds: result.retrievedChunkIds,
            recommendationCount: result.recommendations.length,
            latencyMs: result.latencyMs,
            inputTokens: result.inputTokens,
            outputTokens: result.outputTokens,
            createdAt,
          },
          ...current,
        ].slice(0, 100));
        setDrafts((current) => ({
          ...Object.fromEntries(result.recommendations.map((item) => [item.id, item.proposedCopy])),
          ...current,
        }));
        setActivity((current) => {
          if (current.some((entry) => entry.eventId === event.id && entry.action === "generated")) {
            return current;
          }
          return [
            {
              id: `${Date.now()}-generated`,
              eventId: event.id,
              action: "generated",
              label: `${result.recommendations.length} grounded drafts generated with ${result.model}`,
              at: createdAt,
            },
            ...current,
          ];
        });
      } catch (error) {
        if (error instanceof Error && error.name !== "AbortError") {
          setGenerationError(error.message);
        }
      } finally {
        if (!controller.signal.aborted) setIsGenerating(false);
      }
    }

    void generateRecommendations(selectedEvent);
    return () => controller.abort();
  }, [selectedEvent]);

  function addActivity(eventId: string, action: ActivityEntry["action"], label: string) {
    const entry = { id: `${Date.now()}-${Math.random()}`, eventId, action, label, at: new Date().toISOString() };
    setActivity((current) => [entry, ...current].slice(0, 50));
  }

  function updateDraft(recommendationId: string, copy: string) {
    setDrafts((current) => ({ ...current, [recommendationId]: copy }));
  }

  function decide(recommendationId: string, decision: RecommendationDecision) {
    setDecisions((current) => ({ ...current, [recommendationId]: decision }));
  }

  function publish(eventId: string) {
    setPublishedEventIds((current) => [...new Set([...current, eventId])]);
  }

  function resetDemo() {
    setDecisions(emptyState.decisions);
    setDrafts(emptyState.drafts);
    setActivity(emptyState.activity);
    setPublishedEventIds(emptyState.publishedEventIds);
    setAiRuns(emptyState.aiRuns);
    setRecommendations([]);
    setGenerationMeta(null);
    window.localStorage.removeItem(STORAGE_KEYS.reviewState);
    setSyncStatus("loading");
    void fetch("/api/review-state", { method: "DELETE" })
      .then((response) => setSyncStatus(response.ok ? "saved" : "error"))
      .catch(() => setSyncStatus("error"));
  }

  return {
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
  };
}
