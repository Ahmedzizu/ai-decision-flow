AI Decision Flow
A visual AI workflow builder: draw a flowchart of decision nodes, and an AI executes it. Each node is a prompt that an LLM answers with exactly YES or NO, and execution branches through the graph along the matching edge.

"Is this a support request?" → YES → Support node · NO → Sales node

Tech stack
Next.js 16 — App Router, Turbopack

React Flow 12 (@xyflow/react) — visual node editor

Inngest v4 — durable workflow execution, one step.run() per node

Groq — LLM via the OpenAI-compatible API (llama-3.3-70b-versatile)

shadcn/ui + Tailwind CSS — UI components

zustand — client-side graph + run state

How it works
Draw nodes on the canvas. Each node has an editable prompt and two outputs: YES (green) and NO (red).

Press Run. The graph is posted to POST /api/run, which emits a workflow/run Inngest event.

The run-workflow Inngest function finds the start node (the node with no incoming edges) and walks the graph:

Each node executes inside its own durable step.run() — the prompt goes to Groq, which must answer YES or NO.

Execution follows the edge whose handle matches the answer.

Stops at a node with no matching outgoing edge (or after 20 steps as a cycle guard).

The frontend polls GET /api/run/[runId] and visualizes execution live: the active node pulses blue, completed nodes turn green/red with an answer badge, and taken edges animate.

Run state lives in a shared in-memory store (src/lib/runs.ts) — the Inngest dev server invokes the function inside the same Next.js process, so no database is needed locally.

Features
Interactive flow editor: add nodes, connect YES/NO branches, edit prompts inline, delete with keyboard

End-to-end AI execution with dynamic branching through Inngest durable steps

Live execution state on the canvas + execution logs panel

Automatic retries for failed LLM calls (Inngest step retries)

Error handling: empty-graph / empty-prompt validation, invalid model answers, cycle guard

JSON export/import of workflows

Setup
bash
npm install
cp .env.example .env.local
.env.local:

text
GROQ_API_KEY=gsk-...   # from https://console.groq.com
INNGEST_DEV=1
Run (two terminals)
bash
npm run dev                  # Next.js → http://localhost:3000
npx inngest-cli@latest dev   # Inngest Dev Server → http://localhost:8288
Open http://localhost:3000, draw (or keep the example graph), and press ▶ Run. Watch the run live on the canvas, in the logs panel, and step-by-step in the Inngest dashboard at http://localhost:8288.

Project structure
text
src/
  app/
    page.tsx                  # Flow editor page
    api/
      inngest/route.ts        # Inngest serve endpoint
      run/route.ts            # POST: start a workflow run
      run/[runId]/route.ts    # GET: poll run status
      test-ai/route.ts        # GET: AI connectivity check
  components/
    flow/
      FlowEditor.tsx          # Canvas, toolbar, logs panel
      DecisionNode.tsx        # Custom node (prompt + YES/NO handles)
    ui/                       # shadcn/ui
  inngest/
    client.ts                 # Inngest client
    functions.ts              # run-workflow function
  lib/
    ai.ts                     # Groq client + askYesNo()
    runs.ts                   # In-memory run store (globalThis)
  store/
    flow-store.ts             # zustand: graph + run state
Roadmap
Phase 1 — Setup

Phase 2 — Visual flow editor (add/connect/edit nodes, YES/NO edges)

Phase 3 — AI execution through Inngest (YES/NO branching)

Phase 4 — Polish (visual execution state, animated edges, JSON export/import, logs panel, error handling, retries)

Notes & ideas
Swap the model by changing AI_MODEL in src/lib/ai.ts — any Groq model works, or point baseURL at any OpenAI-compatible provider (xAI, OpenRouter, OpenAI itself).

Possible extension: a workflow-level input (e.g., the customer's message) injected into every prompt for context-aware decisions.

For production, replace the in-memory run store with a real database or Inngest Realtime.