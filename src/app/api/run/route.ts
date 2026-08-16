import { NextResponse } from "next/server";
import { inngest } from "@/inngest/client";
import { runs } from "@/lib/runs";

export async function POST(req: Request) {
  const body = await req.json();
  const nodes = body.nodes ?? [];
  const edges = body.edges ?? [];

  if (nodes.length === 0) {
    return NextResponse.json(
      { ok: false, error: "The graph is empty — add at least one node" },
      { status: 400 }
    );
  }

  const emptyPrompts = nodes.filter(
    (n: { data?: { prompt?: string } }) => !n.data?.prompt?.trim()
  );
  if (emptyPrompts.length > 0) {
    return NextResponse.json(
      {
        ok: false,
        error: `${emptyPrompts.length} node(s) have an empty prompt`,
      },
      { status: 400 }
    );
  }

  const runId = crypto.randomUUID();
  runs.set(runId, { id: runId, status: "running", steps: [] });

  await inngest.send({
    name: "workflow/run",
    data: {
      runId,
      nodes: nodes.map((n: { id: string; data: { prompt: string } }) => ({
        id: n.id,
        prompt: n.data.prompt,
      })),
      edges: edges.map(
        (e: {
          source: string;
          sourceHandle: string | null;
          target: string;
        }) => ({
          source: e.source,
          sourceHandle: e.sourceHandle ?? null,
          target: e.target,
        })
      ),
    },
  });

  return NextResponse.json({ ok: true, runId });
}
