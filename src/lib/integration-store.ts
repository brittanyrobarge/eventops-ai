import "server-only";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { emptyIntegrationState, integrationStateSchema, type IntegrationState } from "./integration-state";

const dataDirectory = path.join(process.cwd(), "data");
const integrationPath = path.join(dataDirectory, "integration-state.json");

export async function readIntegrationState(): Promise<IntegrationState> {
  try {
    return integrationStateSchema.parse(JSON.parse(await readFile(integrationPath, "utf8")));
  } catch {
    return structuredClone(emptyIntegrationState);
  }
}

export async function writeIntegrationState(state: IntegrationState) {
  const validated = integrationStateSchema.parse(state);
  await mkdir(dataDirectory, { recursive: true });
  await writeFile(integrationPath, `${JSON.stringify(validated, null, 2)}\n`, "utf8");
  return validated;
}

export async function runMockSync() {
  const current = await readIntegrationState();
  const startedAt = new Date();
  const completedAt = new Date(startedAt.getTime() + 842);
  const cursor = `ticketing-${startedAt.getTime()}`;
  const run = {
    id: `sync-${startedAt.getTime()}`,
    startedAt: startedAt.toISOString(),
    completedAt: completedAt.toISOString(),
    status: "completed_with_warnings" as const,
    recordsReceived: 3,
    recordsChanged: 1,
    opportunitiesCreated: 1,
    warnings: ["The Midnight Echoes is missing a public ticket URL; source owner review required."],
    cursor,
  };
  return writeIntegrationState({
    ...current,
    status: "connected",
    lastSyncAt: completedAt.toISOString(),
    nextScheduledSyncAt: new Date(completedAt.getTime() + 15 * 60 * 1000).toISOString(),
    cursor,
    runs: [run, ...current.runs].slice(0, 20),
  });
}
