AI Decision Flow
A visual AI workflow builder. Each node is an AI decision step that answers YES or NO, and execution branches through the graph accordingly.

Frontend: Next.js + React Flow (@xyflow/react) + shadcn/ui

Execution engine: Inngest (durable steps, one step per node)

AI: OpenAI SDK (constrained to return only YES or NO)

How it works
Draw a flowchart of decision nodes on the React Flow canvas.

Each node has a prompt (a question) and two outgoing paths: YES and NO.

On run, the graph is sent to an Inngest function.

Each node executes as an Inngest step.run(): the prompt goes to the LLM, which must reply YES or NO.

Execution follows the matching edge to the next node until it reaches the end of a branch.

Example: "Is this a support request?" → YES goes to the Support node, NO goes to the Sales node.

Setup
bash
npm install
cp .env.example .env.local   # add your OPENAI_API_KEY
Run (two terminals)
bash
npm run dev      # Next.js on http://localhost:3000
inngest dev      # Inngest Dev Server on http://localhost:8288
Test the Inngest pipeline
Open http://localhost:8288, go to the Functions tab, select hello-world, and send a test event:

json
{
  "name": "test/hello.world",
  "data": { "name": "FlyRank" }
}
Project structure
text
src/
  app/
    page.tsx              # React Flow canvas (editor)
    api/inngest/route.ts  # Inngest serve endpoint
  inngest/
    client.ts             # Inngest client
    functions.ts          # Inngest functions
  components/             # shadcn/ui components
Roadmap
Phase 1 — Setup

Phase 2 — Visual flow editor (add/connect/edit nodes, YES/NO edges)

Phase 3 — AI execution through Inngest (YES/NO branching)

Phase 4 — Polish (logs, save/load, JSON export, execution state)