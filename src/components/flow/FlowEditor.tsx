"use client";

import { useMemo, useRef, type ChangeEvent } from "react";
import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  Controls,
  MiniMap,
  Panel,
  type Edge,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

import { useFlowStore, type FlowNode } from "@/store/flow-store";
import { DecisionNode } from "./DecisionNode";
import { Button } from "@/components/ui/button";

const nodeTypes = { decision: DecisionNode };

function Canvas() {
  const nodes = useFlowStore((s) => s.nodes);
  const edges = useFlowStore((s) => s.edges);
  const runStatus = useFlowStore((s) => s.runStatus);
  const runSteps = useFlowStore((s) => s.runSteps);
  const runError = useFlowStore((s) => s.runError);
  const onNodesChange = useFlowStore((s) => s.onNodesChange);
  const onEdgesChange = useFlowStore((s) => s.onEdgesChange);
  const onConnect = useFlowStore((s) => s.onConnect);
  const addNode = useFlowStore((s) => s.addNode);
  const beginRun = useFlowStore((s) => s.beginRun);
  const setRunState = useFlowStore((s) => s.setRunState);
  const failRun = useFlowStore((s) => s.failRun);
  const resetRun = useFlowStore((s) => s.resetRun);
  const setGraph = useFlowStore((s) => s.setGraph);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const isRunning = runStatus === "running";

  // Edges that were taken during the run get animated + thicker
  const renderedEdges = useMemo(
    () =>
      edges.map((e) => {
        const taken = runSteps.some(
          (s) =>
            s.nodeId === e.source &&
            s.answer.toLowerCase() === e.sourceHandle
        );
        return taken
          ? { ...e, animated: true, style: { ...e.style, strokeWidth: 3 } }
          : e;
      }),
    [edges, runSteps]
  );

  async function startRun() {
    beginRun();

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
            setRunState(d.run);
            if (d.run.status !== "running") clearInterval(interval);
          }
        } catch {
          clearInterval(interval);
        }
      }, 800);
    } catch (error) {
      failRun(error instanceof Error ? error.message : "Failed to start run");
    }
  }

  function exportWorkflow() {
    const payload = JSON.stringify({ nodes, edges }, null, 2);
    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "workflow.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  function importWorkflow(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!Array.isArray(parsed.nodes) || !Array.isArray(parsed.edges)) {
          throw new Error("Invalid workflow file: expected { nodes, edges }");
        }
        setGraph(parsed.nodes as FlowNode[], parsed.edges as Edge[]);
      } catch (err) {
        alert(err instanceof Error ? err.message : "Failed to import workflow");
      } finally {
        e.target.value = "";
      }
    };
    reader.readAsText(file);
  }

  return (
    <div className="h-screen w-screen">
      <ReactFlow
        nodes={nodes}
        edges={renderedEdges}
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

        <Panel position="top-left" className="flex items-center gap-2">
          <Button variant="outline" onClick={addNode}>
            + Add Node
          </Button>
          <Button onClick={startRun} disabled={isRunning}>
            {isRunning ? "⏳ Running..." : "▶ Run"}
          </Button>
          <Button variant="outline" onClick={exportWorkflow}>
            ⬇ Export
          </Button>
          <Button
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
          >
            ⬆ Import
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={importWorkflow}
          />
        </Panel>

        {runStatus !== "idle" && (
          <Panel
            position="bottom-right"
            className="w-80 rounded-lg bg-white p-3 shadow-lg"
          >
            <div className="mb-2 flex items-center justify-between">
              <h3 className="text-sm font-semibold">
                Execution{" "}
                {runStatus === "completed"
                  ? "✅"
                  : runStatus === "failed"
                    ? "❌"
                    : "⏳"}
              </h3>
              <button
                onClick={resetRun}
                className="text-xs text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </div>
            {runSteps.length === 0 && (
              <p className="text-xs text-slate-400">Starting...</p>
            )}
            <ol className="space-y-1 text-xs">
              {runSteps.map((s) => (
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
            {runError && (
              <p className="mt-2 text-xs text-red-600">{runError}</p>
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
