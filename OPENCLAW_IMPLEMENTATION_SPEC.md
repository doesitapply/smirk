# 🏗️ OPENCLAW IMPLEMENTATION SPECIFICATION
**VERSION:** 1.0.0
**STATUS:** APPROVED FOR IMMEDIATE DEVELOPMENT
**TARGET:** OPENCLAW BACKEND (PYTHON/FASTAPI + POSTGRESQL)

This document serves as the strict technical contract between the React/Vite Frontend (The Vessel) and the OpenClaw Core Intelligence (The Backend). It translates the AI's operational blueprint into concrete data structures, endpoints, and a 14-day execution plan.

---

## 1. DATABASE SCHEMA (Prisma / PostgreSQL)

```prisma
generator client {
  provider = "prisma-client-python"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model Run {
  id          String    @id @default(uuid())
  status      String    // pending, running, paused, completed, failed, cancelled
  intent      String
  context     Json?     // Initial payload/variables
  agentId     String
  agent       Agent     @relation(fields: [agentId], references: [id])
  steps       Step[]
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
  completedAt DateTime?
}

model Step {
  id          String   @id @default(uuid())
  runId       String
  run         Run      @relation(fields: [runId], references: [id])
  type        String   // thought, tool_call, tool_result, observation, error
  content     String
  toolName    String?
  payload     Json?
  latencyMs   Int?
  createdAt   DateTime @default(now())
}

model Tool {
  id          String   @id
  version     String
  name        String
  description String
  schema      Json     // JSON Schema for inputs
  riskTier    String   // safe, standard, elevated, destructive
  authType    String   // none, oauth, bearer, basic
  isEnabled   Boolean  @default(true)
  skills      Skill[]  @relation("SkillTools")
}

model Skill {
  id             String   @id
  version        String
  name           String
  description    String
  triggerPhrases String[]
  riskClass      String
  tools          Tool[]   @relation("SkillTools")
}

model MemoryEntity {
  id          String   @id @default(uuid())
  label       String
  type        String   // person, project, concept, case
  attributes  Json
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

model MemoryEdge {
  id          String   @id @default(uuid())
  sourceId    String
  targetId    String
  label       String
  weight      Float    @default(1.0)
}

model AuditLog {
  id          String   @id @default(uuid())
  action      String   // e.g., "tool_execution", "policy_override"
  actor       String   // "system", "jason", "agent-o1"
  resource    String
  details     Json
  createdAt   DateTime @default(now())
}
```

---

## 2. TYPESCRIPT TYPES (Shared Contract)

```typescript
// types/openclaw.d.ts

export type RiskTier = 'safe' | 'standard' | 'elevated' | 'destructive';
export type RunStatus = 'pending' | 'running' | 'paused' | 'completed' | 'failed' | 'cancelled';

export interface Tool {
  id: string;
  version: string;
  name: string;
  schema: Record<string, any>;
  riskTier: RiskTier;
  health: 'healthy' | 'degraded' | 'offline';
  latencyP50: number;
}

export interface Skill {
  id: string;
  name: string;
  triggerPhrases: string[];
  requiredTools: string[];
  riskClass: RiskTier;
}

export interface Run {
  id: string;
  status: RunStatus;
  intent: string;
  agentId: string;
  createdAt: string;
  steps: Step[];
}

export interface Step {
  id: string;
  type: 'thought' | 'tool_call' | 'tool_result' | 'error';
  content: string;
  payload?: any;
  latencyMs?: number;
}

export interface WsMessage<T = any> {
  topic: 'runs.logs' | 'runs.state' | 'telemetry.metrics' | 'agents.state' | 'alerts.incident';
  payload: T;
  timestamp: string;
}
```

---

## 3. ENDPOINT PAYLOADS (REST API)

### `POST /api/v1/runs`
**Request:**
```json
{
  "intent": "Audit Acme Corp contract for liability clauses",
  "agentId": "legal-sentinel",
  "context": {
    "documentId": "doc_88321",
    "strictMode": true
  }
}
```
**Response:** `201 Created`
```json
{
  "runId": "run_9948a",
  "status": "pending",
  "wsStreamUrl": "ws://localhost:8000/ws/runs/run_9948a"
}
```

### `POST /api/v1/os/execute` (Guarded)
**Request:**
```json
{
  "command": "brew services restart postgresql",
  "workingDirectory": "~/",
  "timeoutMs": 5000,
  "approvalToken": "jason_auth_token_xyz"
}
```
**Response:** `200 OK`
```json
{
  "exitCode": 0,
  "stdout": "Stopping postgresql... \nStarting postgresql...",
  "stderr": ""
}
```

### `POST /api/v1/sandbox/execute`
**Request:**
```json
{
  "language": "python",
  "code": "def analyze():\n  print('Scanning...')",
  "injectedTools": ["tool_lancedb_query"],
  "isolationLevel": "safe"
}
```

---

## 4. UI COMPONENT CHECKLIST (Frontend Status)

| Surface Area | Status | Notes |
| :--- | :--- | :--- |
| **Command Center** | 🟢 DONE | Widget engine, telemetry, active agents active. |
| **Tasks / Runs** | 🔴 TODO | Need dedicated timeline, step logs, and diff previews. |
| **Skills (Arsenal)** | 🟡 REFACTOR | Rename Arsenal to Skills. Add dependency graph. |
| **Tools** | 🔴 TODO | Need dedicated directory, auth status, and quota usage. |
| **Memory Palace** | 🟢 DONE | Entity graph viewer active. Needs real data hookup. |
| **Sandbox** | 🟢 DONE | Multi-language editor, drag-to-execute active. |
| **Fleet** | 🟢 DONE | Agent list, shadow mode, sandbox toggles active. |
| **Comms** | 🟢 DONE | Channel connectors, global feed active. |
| **Infra** | 🟢 DONE | Gateway status, routing active. |
| **Security / Policy** | 🔴 TODO | Need permission matrix, approval queue, audit logs. |
| **Settings** | 🔴 TODO | Need exhaustive categories (Models, Exec, Memory, etc). |

---

## 5. 14-DAY SHIP PLAN (Backend & Integration)

### Phase 1: The Nervous System (Days 1-4)
*   **Day 1:** Initialize FastAPI + PostgreSQL/Prisma. Set up `WS /ws` backbone using Redis Pub/Sub for multi-node broadcasting.
*   **Day 2:** Implement `Tool` and `Skill` registry services. Seed database with core first-party tools.
*   **Day 3:** Build the `Execution Runtime` (Job runner). Support basic shell/tool tasks with streaming logs over WS.
*   **Day 4:** Wire the Frontend Command Center and Sandbox to the real WS and REST endpoints.

### Phase 2: Memory & Policy (Days 5-8)
*   **Day 5:** Implement `Memory System` (Entity graph). Expose `/api/v1/memory/graph` formatted for the React frontend.
*   **Day 6:** Build the `Policy Engine`. Implement guardrails (read, write, destructive) and the approval queue logic.
*   **Day 7:** Build the **Tasks / Runs** UI panel in React to consume the streaming execution logs.
*   **Day 8:** Build the **Security / Policy** UI panel in React to manage the Policy Engine.

### Phase 3: Advanced Integration (Days 9-12)
*   **Day 9:** Implement `Document Intelligence` (`/api/v1/ingest/document`). Hook up PyMuPDF/OCR.
*   **Day 10:** Build the **Tools** UI panel in React (Auth status, quotas, test console).
*   **Day 11:** Implement "Coach Mode" (Teacher layer) backend logic to track failures and suggest playbooks.
*   **Day 12:** Build the exhaustive **Settings** UI panel in React.

### Phase 4: Hardening & Polish (Days 13-14)
*   **Day 13:** End-to-end trace testing. Implement Cost + Latency dashboards.
*   **Day 14:** Security audit, secret redaction validation, and final deployment of the OpenClaw Node.
