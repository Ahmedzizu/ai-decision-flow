import { create } from "zustand";
import {
  applyNodeChanges,
  applyEdgeChanges,
  MarkerType,
  type Node,
  type Edge,
  type NodeChange,
  type EdgeChange,
  type Connection,
} from "@xyflow/react";

export type DecisionNodeData = { prompt: string };
export type FlowNode = Node<DecisionNodeData, "decision">;

const YES_COLOR = "#16a34a";
const NO_COLOR = "#dc2626";

function makeBranchEdge(connection: Connection): Edge {
  const isYes = connection.sourceHandle === "yes";
  const color = isYes ? YES_COLOR : NO_COLOR;

  return {
    ...connection,
    id: `e-${connection.source}-${connection.sourceHandle}-${connection.target}`,
    label: isYes ? "YES" : "NO",
    style: { stroke: color, strokeWidth: 2 },
    labelStyle: { fill: color, fontWeight: 700 },
    labelBgStyle: { fill: "#ffffff", fillOpacity: 0.9 },
    labelBgPadding: [4, 2] as [number, number],
    labelBgBorderRadius: 4,
    markerEnd: { type: MarkerType.ArrowClosed, color },
  };
}

const initialNodes: FlowNode[] = [
  {
    id: "node-1",
    type: "decision",
    position: { x: 250, y: 40 },
    data: { prompt: "Is this a support request?" },
  },
  {
    id: "node-2",
    type: "decision",
    position: { x: 60, y: 280 },
    data: { prompt: "Handle support ticket" },
  },
  {
    id: "node-3",
    type: "decision",
    position: { x: 460, y: 280 },
    data: { prompt: "Handle sales inquiry" },
  },
];

const initialEdges: Edge[] = [
  makeBranchEdge({
    source: "node-1",
    sourceHandle: "yes",
    target: "node-2",
    targetHandle: null,
  }),
  makeBranchEdge({
    source: "node-1",
    sourceHandle: "no",
    target: "node-3",
    targetHandle: null,
  }),
];

type FlowState = {
  nodes: FlowNode[];
  edges: Edge[];
  onNodesChange: (changes: NodeChange<FlowNode>[]) => void;
  onEdgesChange: (changes: EdgeChange<Edge>[]) => void;
  onConnect: (connection: Connection) => void;
  addNode: () => void;
  updateNodePrompt: (id: string, prompt: string) => void;
};

export const useFlowStore = create<FlowState>((set) => ({
  nodes: initialNodes,
  edges: initialEdges,

  onNodesChange: (changes) =>
    set((state) => ({ nodes: applyNodeChanges(changes, state.nodes) })),

  onEdgesChange: (changes) =>
    set((state) => ({ edges: applyEdgeChanges(changes, state.edges) })),

  onConnect: (connection) =>
    set((state) => {
      if (!connection.target || connection.source === connection.target) {
        return state;
      }
      // Each YES/NO handle gets exactly one outgoing edge: replace the old one
      const kept = state.edges.filter(
        (e) =>
          !(
            e.source === connection.source &&
            e.sourceHandle === connection.sourceHandle
          )
      );
      return { edges: [...kept, makeBranchEdge(connection)] };
    }),

  addNode: () =>
    set((state) => ({
      nodes: [
        ...state.nodes,
        {
          id: crypto.randomUUID(),
          type: "decision" as const,
          position: {
            x: 120 + Math.random() * 320,
            y: 80 + Math.random() * 240,
          },
          data: { prompt: "" },
        },
      ],
    })),

  updateNodePrompt: (id, prompt) =>
    set((state) => ({
      nodes: state.nodes.map((n) =>
        n.id === id ? { ...n, data: { ...n.data, prompt } } : n
      ),
    })),
}));
