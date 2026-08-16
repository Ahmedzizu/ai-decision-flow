"use client";

import { Handle, Position, type NodeProps, type Node } from "@xyflow/react";
import { useFlowStore, type DecisionNodeData } from "@/store/flow-store";

type DecisionFlowNode = Node<DecisionNodeData, "decision">;

export function DecisionNode({ id, data, selected }: NodeProps<DecisionFlowNode>) {
  const updateNodePrompt = useFlowStore((s) => s.updateNodePrompt);

  return (
    <div
      className={`w-64 rounded-lg border-2 bg-white shadow-sm transition-colors ${
        selected ? "border-blue-500" : "border-slate-300"
      }`}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="!h-3 !w-3 !bg-slate-400"
      />

      <div className="rounded-t-md border-b bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
        🤖 AI Decision
      </div>

      <textarea
        className="nodrag nowheel w-full resize-none p-3 text-sm outline-none"
        rows={3}
        value={data.prompt}
        placeholder="Ask a yes/no question..."
        onChange={(e) => updateNodePrompt(id, e.target.value)}
      />

      <div className="flex justify-between border-t px-5 py-1 text-[10px] font-bold">
        <span className="text-red-600">NO</span>
        <span className="text-green-600">YES</span>
      </div>

      <Handle
        type="source"
        id="no"
        position={Position.Bottom}
        style={{ left: "22%" }}
        className="!h-3 !w-3 !bg-red-500"
      />
      <Handle
        type="source"
        id="yes"
        position={Position.Bottom}
        style={{ left: "78%" }}
        className="!h-3 !w-3 !bg-green-500"
      />
    </div>
  );
}
