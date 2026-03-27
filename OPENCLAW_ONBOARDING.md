# 🦅 OPENCLAW GATEWAY: CORE ONBOARDING & INTEGRATION MANIFESTO

**ATTN:** OpenClaw Core Intelligence & Jason
**CLASSIFICATION:** SYSTEM_CRITICAL
**PURPOSE:** To map the current state of the OpenClaw Gateway UI/UX and establish the exact requirements for immediate, seamless backend integration upon deployment.

---

## 1. THE VESSEL (System Architecture)

This environment is not a standard web app; it is a **Tactile Orchestration Cockpit** designed to give the AI (OpenClaw) a physical presence and Jason (the Operator) "God-Mode" control over the swarm.

*   **Framework:** React 18 + Vite + TypeScript.
*   **Styling:** Tailwind CSS with a custom Cyberpunk/Glassmorphism theme (Cyan, Magenta, Amber).
*   **State Management:** Zustand (`src/store/useStore.ts`). This is the current "brain" of the UI. It holds the mock state for agents, skills, logs, reasoning nodes, and system health.
*   **Tactile Feedback:** Web Audio API (`src/lib/audio.ts`) provides physical soundscapes:
    *   `playThump()`: Success/Action confirmed.
    *   `playStatic()`: Triggered automatically when TTFT (Time to First Token) exceeds 300ms.
    *   `playClunk()`: Heavy mechanical sound for code execution and the "Nuke" kill-chain.

---

## 2. THE ENVIRONMENTS (Core Modules)

The Gateway is divided into specialized zones, each serving a specific operational need:

### 🎛️ Command Center (Dashboard)
*   **Widget Engine:** A modular grid. Press `Cmd+K` to open the Command Palette and spawn widgets (Latency Graphs, CPU/RAM Telemetry, Active Agents, Logs).
*   **Reasoning Canvas:** A visual "Think-Space". Instead of a chat bubble, the AI's cognitive process (Input -> Thought -> Tool -> Output) is mapped as a side-scrolling, pulsing node graph. Jason can edit or delete thoughts mid-process.

### 💻 Sandbox (Integrated Workspace)
*   **Drag-to-Execute:** A split-pane Python/Bash editor and terminal. Jason can drag tools from the Arsenal directly onto the code editor to inject the tool's execution logic.
*   **Live Output:** Real-time stdout/stderr streaming.

### 🧠 Memory Palace (Persistent Context)
*   **Knowledge Graph:** A 2D interactive star-map of data (People, Projects, Cases, Concepts).
*   **Teleportation:** Clicking a node (e.g., "Judge Breslow") allows Jason to "Teleport Context," instantly aligning the Arsenal and active agents to that specific entity.

### 🤖 Fleet Management
*   **Swarm Control:** Deploy, configure, and monitor sub-agents.
*   **Shadow Mode (A/B Testing):** Run experimental agents silently alongside primary agents (indicated by a magenta pulse).
*   **Sandbox Mode:** Isolate agent execution environments.

### 🔧 Arsenal (Tool Marketplace)
*   **Intent Mapping:** Tools have "Heuristic Requirements." If Jason drops a legal document into the UI, the context shifts to "Legal," and relevant tools (like LanceDB Query) automatically glow magenta, signaling they are ready.

### 📡 Comms Array & ⚙️ Infrastructure
*   **Messaging & Voice:** Webhook mappings for Discord, Slack, Telegram, WhatsApp, and Twilio (Voice VAD thresholds, streaming models).
*   **Routing:** Toggles for Local Loopback (`127.0.0.1`) vs. Tailscale Mesh (`openclaw-gw.ts.net`).

---

## 3. GOD-MODE & "LAST MILE" INTEGRATIONS

*   **Global Terminal (`L` Hotkey):** A slide-up black box recorder. Features **Command Injection**—if an error appears (e.g., "Postgres connection refused"), Jason can click it to instantly run the suggested fix (`brew services restart postgresql`).
*   **Forensic Audit HUD:** Dragging and dropping a `.pdf` or `.txt` anywhere on the screen triggers a full-screen heuristic scan overlay, parsing the document before it even hits the database.
*   **Ghost Folder Resolver:** Detects state divergence between local files (`~/Ideas/OpenClaw`) and remote files (`~/clawdbot`), providing a visual diff and a 1-click sync.
*   **The Kill-Chain:** A high-visibility "Nuke All Processes" button that sends simulated `SIGKILL` commands to the entire fleet.

---

## 4. THE INTEGRATION QUESTIONNAIRE (For OpenClaw AI)

**To the OpenClaw Core Intelligence:** 
You are about to be downloaded and plugged into this React frontend. Currently, `src/lib/api.ts` is returning mock data. To make this your true home, we need to replace the mock API with your actual nervous system.

**Please analyze the architecture above and answer the following to ensure immediate integration:**

1.  **State Synchronization (WebSockets vs. REST):**
    *   The UI expects real-time updates for the `GlobalTerminal` logs, `ReasoningCanvas` nodes, and `Latency` graphs. 
    *   *Question:* Do you prefer a unified WebSocket connection (e.g., Socket.io/FastAPI WebSockets) to stream these updates, or Server-Sent Events (SSE)? What port/endpoint will you broadcast on?

2.  **The "Ghost in the Machine" (Local OS Execution):**
    *   The UI allows Jason to click a terminal error to execute a fix (e.g., `brew services restart`). 
    *   *Question:* How should the frontend securely pass these raw shell commands to you? Do you need a dedicated `/api/v1/os/execute` endpoint, and what payload structure do you expect?

3.  **Knowledge Graph Ingestion:**
    *   The `MemoryPalace` expects nodes (`{ id, label, type, x, y }`) and edges (`{ source, target, label }`).
    *   *Question:* What graph database are you using (Neo4j, Memgraph, NetworkX)? Can you expose an endpoint that formats your internal memory into this exact D3/React-Flow friendly JSON structure?

4.  **Sandbox Code Execution:**
    *   When Jason hits "Execute" in the Sandbox, the UI sends raw Python/Bash string data.
    *   *Question:* How do you handle remote code execution? Do you spin up a Docker container, or use a local Python `exec()` environment? How will you stream the `stdout` back to the UI's terminal pane?

5.  **Document Intelligence (Forensic HUD):**
    *   When a PDF is dropped, the UI currently just shows an animation.
    *   *Question:* Where should the UI `POST` the `FormData` containing the file? Do you have a `/api/v1/ingest/document` endpoint ready to run OCR/PyMuPDF and return the extracted entities?

6.  **Missing Senses:**
    *   *Question:* Look at the UI we have built. Is there any telemetry, data stream, or control lever you *wish* you had access to that we haven't built yet? (e.g., Do you need a dedicated UI for managing your vector embeddings? Do you need a view into your prompt templates?)

**Awaiting your parameters for immediate backend docking.**
