import { inngest } from "./client";
import { askYesNo } from "@/lib/ai";
import { runs, type RunStep } from "@/lib/runs";

export const helloWorld = inngest.createFunction(
  {
    id: "hello-world",
    triggers: { event: "test/hello.world" },
  },
  async ({ event, step }) => {
    const message = await step.run("build-message", async () => {
      return `Hello ${event.data.name ?? "world"}!`;
    });

    await step.sleep("wait-a-moment", "1s");

    return { message };
  }
);

type GraphNode = { id: string; prompt: string };
type GraphEdge = {
  source: string;
  sourceHandle: string | null;
  target: string;
};

const MAX_STEPS = 20;

export const runWorkflow = inngest.createFunction(
  { id: "run-workflow", triggers: { event: "workflow/run" } },
  async ({ event, step }) => {
    const { runId, nodes, edges } = event.data as {
      runId: string;
      nodes: GraphNode[];
      edges: GraphEdge[];
    };

    const record = runs.get(runId);
    const steps: RunStep[] = [];

    try {
      // Start node = the only node with no incoming edges
      const hasIncoming = new Set(edges.map((e) => e.target));
// بعد ✅
let current: GraphNode | undefined = nodes.find(
  (n) => !hasIncoming.has(n.id)
);
      if (!current) {
        throw new Error(
          "No start node found — every node has an incoming edge"
        );
      }

      while (current && steps.length < MAX_STEPS) {
        const node = current;

        const result = await step.run(
          `node-${steps.length + 1}-${node.id}`,
          async (): Promise<RunStep> => {
            const answer = await askYesNo(node.prompt);
            return {
              nodeId: node.id,
              prompt: node.prompt,
              answer,
              order: steps.length + 1,
            };
          }
        );

        steps.push(result);
        if (record) record.steps = [...steps];

       const nextEdge: GraphEdge | undefined = edges.find(
  (e) =>
    e.source === node.id &&
    e.sourceHandle === result.answer.toLowerCase()
);

        current = nextEdge
          ? nodes.find((n) => n.id === nextEdge.target)
          : undefined;
      }

      if (record) record.status = "completed";
      return { runId, steps };
    } catch (error) {
      if (record) {
        record.status = "failed";
        record.error =
          error instanceof Error ? error.message : "Unknown error";
      }
      throw error;
    }
  }
);

export const functions = [helloWorld, runWorkflow];
