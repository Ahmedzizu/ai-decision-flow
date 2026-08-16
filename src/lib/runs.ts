export type RunStep = {
  nodeId: string;
  prompt: string;
  answer: "YES" | "NO";
  order: number;
};

export type RunRecord = {
  id: string;
  status: "running" | "completed" | "failed";
  steps: RunStep[];
  error?: string;
};

// Stored on globalThis so the Map survives Next.js hot reloads in dev.
// The Inngest dev server invokes our function inside this same Next.js
// process, so the API routes and the function share this Map directly.
const globalStore = globalThis as unknown as { __runs?: Map<string, RunRecord> };

export const runs: Map<string, RunRecord> = (globalStore.__runs ??= new Map());
