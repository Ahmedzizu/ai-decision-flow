"use client";

import { useState } from "react";
import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  Controls,
  MiniMap,
  Panel,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

import { useFlowStore } from "@/store/flow-store";
import { DecisionNode } from "./DecisionNode";
import { Button } from "@/components/ui/button";
import type { RunRecord } from "@/lib/runs";

const nodeTypes = { decision: DecisionNode };

function Canvas() {
  const nodes = useFlowStore((s) => s.nodes);
  const edges = useFlowStore((s) => s.edges);
  const onNodesChange = useFlowStore((s) => s.onNodesChange);
  const onEdgesChange = useFlowStore((s) => s.onEdgesChange);
  const onConnect = useFlowStore((s) => s.onConnect);
  const addNode = useFlowStore((s) => s.addNode);

  const [run, setRun] = useState<RunRecord | null>(null);
  const [isRunning, setIsRunning] = useState(false);

  async function startRun() {
    setIsRunning(true);
    setRun(null);

    try {
      const res = await fetch("/api/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nodes, edges }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error ?? "Failed to start run");

      const runId: string = data.runId;
      const interval = setInterval(async () => {
        try {
          const r = await fetch(`/api/run/${runId}`);
          const d = await r.json();
          if (d.ok) {
            setRun(d.run);
            if (d.run.status !== "running") {
              clearInterval(interval);
              setIsRunning(false);
            }
          }
        } catch {
          clearInterval(interval);
          setIsRunning(false);
        }
      }, 800);
    } catch (error) {
      setIsRunning(false);
      alert(error instanceof Error ? error.message : "Failed to start run");
    }
  }

  return (
    <div className="h-screen w-screen">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        deleteKeyCode={["Backspace", "Delete"]}
        fitView
      >
        <Background />
        <Controls />
        <MiniMap />

        <Panel position="top-left" className="flex items-center gap-3">
          <Button variant="outline" onClick={addNode}>
            + Add Node
          </Button>
          <Button onClick={startRun} disabled={isRunning}>
            {isRunning ? "⏳ Running..." : "▶ Run Workflow"}
          </Button>
        </Panel>

        {run && (
          <Panel
            position="bottom-right"
            className="w-80 rounded-lg bg-white p-3 shadow-lg"
          >
            <h3 className="mb-2 text-sm font-semibold">
              Execution{" "}
              {run.status === "completed"
                ? "✅"
                : run.status === "failed"
                  ? "❌"
                  : "⏳"}
            </h3>
            <ol className="space-y-1 text-xs">
              {run.steps.map((s) => (
                <li key={s.order} className="flex items-center gap-2">
                  <span className="text-slate-400">{s.order}.</span>
                  <span className="flex-1 truncate" title={s.prompt}>
                    {s.prompt}
                  </span>
                  <span
                    className={`font-bold ${
                      s.answer === "YES" ? "text-green-600" : "text-red-600"
                    }`}
                  >
                    {s.answer}
                  </span>
                </li>
              ))}
            </ol>
            {run.error && (
              <p className="mt-2 text-xs text-red-600">{run.error}</p>
            )}
          </Panel>
        )}
      </ReactFlow>
    </div>
  );
}

export function FlowEditor() {
  return (
    <ReactFlowProvider>
      <Canvas />
    </ReactFlowProvider>
  );
}
