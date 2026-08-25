import "server-only";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { emptyReviewState, reviewStateSchema, type ReviewState } from "./review-state";

const dataDirectory = path.join(process.cwd(), "data");
const statePath = path.join(dataDirectory, "review-state.json");

export async function readReviewState(): Promise<ReviewState> {
  try {
    return reviewStateSchema.parse(JSON.parse(await readFile(statePath, "utf8")));
  } catch (error) {
    const code = error instanceof Error && "code" in error ? (error as NodeJS.ErrnoException).code : undefined;
    if (code !== "ENOENT") console.warn("Review state could not be read; using an empty state", error);
    return structuredClone(emptyReviewState);
  }
}

export async function writeReviewState(state: ReviewState) {
  const validated = reviewStateSchema.parse(state);
  await mkdir(dataDirectory, { recursive: true });
  await writeFile(statePath, `${JSON.stringify(validated, null, 2)}\n`, "utf8");
  return validated;
}

export async function clearReviewState() {
  return writeReviewState(structuredClone(emptyReviewState));
}

