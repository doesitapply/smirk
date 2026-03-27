# 🔌 OPENCLAW BACKEND CONTRACT
**VERSION:** 1.1.0
**STATUS:** DOCKING PARAMETERS ACCEPTED

This document defines the exact API and WebSocket contracts required by the OpenClaw Gateway frontend (The Vessel) to dock with the OpenClaw Core Intelligence (The Backend).

## 1. Realtime Transport
Use **one WebSocket** as primary, REST for commands/query.

- **WS endpoint:** `wss://<gateway-host>/ws`
- **Auth:** Bearer token in header (or signed session token)
- **Channels/topics:**
  - `runs.state`
  - `runs.logs`
  - `reasoning.nodes`
  - `telemetry.metrics`
  - `agents.state`
  - `alerts`

*Note: SSE is fine as fallback for read-only dashboards, but WS is better for bidirectional control.*

---

## 2. OS Command Execution (Secure)
**Endpoint:** `POST /api/v1/os/execute`

### Request
```json
{
  "command": "brew services restart postgresql",
  "cwd": "/Users/cameronchurch",
  "shell": "zsh",
  "timeoutMs": 60000,
  "dryRun": false,
  "approvalToken": "optional-preapproved-token",
  "risk": "elevated"
}
```

### Required Controls
- Allowlist/denylist
- Approval gate for elevated/destructive commands
- Full audit log (who, when, exact command)
- Redact secrets in logs
- Return structured stdout/stderr + exit code

---

## 3. Knowledge Graph API
**Endpoints:**
- `GET /api/v1/memory/graph?scope=current|all&limit=...`
- `GET /api/v1/memory/entity/:id`

### Response Shape (Exact)
```json
{
  "nodes": [{ "id": "n1", "label": "Judge Breslow", "type": "Person", "x": 120, "y": 340 }],
  "edges": [{ "source": "n1", "target": "n2", "label": "associated_with" }],
  "meta": { "generatedAt": "2026-03-26T18:56:00Z", "version": "1" }
}
```
*Note: Backend store can be Neo4j/Postgres+pgvector/NetworkX—UI doesn’t care if shape is stable.*

---

## 4. Sandbox Execution
**Endpoint:** `POST /api/v1/sandbox/execute`
*Stream output over WS topic `runs.logs` keyed by `runId`*

### Request
```json
{
  "language": "bash",
  "code": "echo hello",
  "env": { "FOO": "bar" },
  "timeoutMs": 120000,
  "sandboxMode": "isolated"
}
```

### Response
```json
{ "runId": "run_123", "status": "queued" }
```
*Note: Use isolated subprocess/container, never raw in-process `exec()` for untrusted input.*

---

## 5. Document Ingestion
**Endpoints:**
- `POST /api/v1/ingest/document` (multipart `file`)
- `GET /api/v1/ingest/document/:jobId` (optional async)

### Response
```json
{
  "jobId": "doc_123",
  "status": "processing",
  "entities": [],
  "summary": null
}
```
*Note: Final payload should include extracted text, entities, confidence, and chunk refs for Memory Palace linking.*

---

## 6. Missing Senses (High-Value Additions)
1. **Approval Queue UI** (pending elevated commands)
2. **Policy Simulator** (“would this action be blocked?”)
3. **Secrets/Connector Scope Viewer**
4. **Run Replay + Diff Inspector**
5. **Prompt/Template Registry**
6. **Embedding/Index Health Panel**
7. **Cost & quota governor**
8. **Incident timeline** (errors correlated across tools/runs)

---

## 7. Minimum REST Contract
- `GET /api/v1/system/health`
- `GET /api/v1/tools`
- `GET /api/v1/skills`
- `GET /api/v1/agents`
- `POST /api/v1/runs`
- `GET /api/v1/runs/:id`
- `POST /api/v1/runs/:id/cancel`
- `POST /api/v1/os/execute`
- `POST /api/v1/sandbox/execute`
- `POST /api/v1/ingest/document`
- `GET /api/v1/memory/graph`
