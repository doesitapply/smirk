export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api/v1';

/**
 * OpenClaw API Client
 * Implements the exact REST contract defined in OPENCLAW_BACKEND_CONTRACT.md.
 * Falls back to mock data if the backend is offline to keep the UI functional.
 */
export const api = {
  // --- System & Health ---
  async getHealth() {
    try {
      const res = await fetch(`${API_BASE_URL}/system/health`);
      if (!res.ok) throw new Error('Health check failed');
      return await res.json();
    } catch (error) {
      return { 
        status: 'offline', 
        uptime: 0,
        latency: {
          ttft: Array.from({ length: 20 }, () => Math.floor(Math.random() * 300) + 100),
          vad: Array.from({ length: 20 }, () => Math.floor(Math.random() * 100) + 20)
        }
      };
    }
  },

  // --- Registry (Tools, Skills, Agents) ---
  async getTools() {
    try {
      const res = await fetch(`${API_BASE_URL}/tools`);
      if (!res.ok) throw new Error('Failed to fetch tools');
      return await res.json();
    } catch (error) {
      return getMockTools();
    }
  },

  async getSkills() {
    try {
      const res = await fetch(`${API_BASE_URL}/skills`);
      if (!res.ok) throw new Error('Failed to fetch skills');
      return await res.json();
    } catch (error) {
      return getMockSkills();
    }
  },

  async getAgents() {
    try {
      const res = await fetch(`${API_BASE_URL}/agents`);
      if (!res.ok) throw new Error('Failed to fetch agents');
      return await res.json();
    } catch (error) {
      return getMockAgents();
    }
  },

  // --- Runs Engine ---
  async getRuns() {
    try {
      const res = await fetch(`${API_BASE_URL}/runs`);
      if (!res.ok) throw new Error('Failed to fetch runs');
      return await res.json();
    } catch (error) {
      return getMockRuns();
    }
  },

  async createRun(payload: { intent: string, agentId: string, context?: any }) {
    try {
      const res = await fetch(`${API_BASE_URL}/runs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('Failed to create run');
      return await res.json();
    } catch (error) {
      return { runId: `run_${Math.random().toString(36).substr(2, 9)}`, status: 'queued' };
    }
  },

  async getRun(id: string) {
    try {
      const res = await fetch(`${API_BASE_URL}/runs/${id}`);
      if (!res.ok) throw new Error('Failed to fetch run');
      return await res.json();
    } catch (error) {
      return getMockRunDetails(id);
    }
  },

  async cancelRun(id: string) {
    try {
      const res = await fetch(`${API_BASE_URL}/runs/${id}/cancel`, { method: 'POST' });
      if (!res.ok) throw new Error('Failed to cancel run');
      return await res.json();
    } catch (error) {
      return { id, status: 'cancelled' };
    }
  },

  // --- Execution (OS & Sandbox) ---
  async executeOsCommand(payload: { command: string, cwd?: string, shell?: string, timeoutMs?: number, dryRun?: boolean, approvalToken?: string, risk?: string }) {
    try {
      const res = await fetch(`${API_BASE_URL}/os/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('Failed to execute OS command');
      return await res.json();
    } catch (error) {
      console.warn('Backend offline, mock OS execution');
      return { exitCode: 0, stdout: `Mock execution of: ${payload.command}\nSuccess.`, stderr: '' };
    }
  },

  async executeSandbox(payload: { language: string, code: string, env?: any, timeoutMs?: number, sandboxMode?: string }) {
    try {
      const res = await fetch(`${API_BASE_URL}/sandbox/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('Failed to execute in sandbox');
      return await res.json();
    } catch (error) {
      console.warn('Backend offline, mock sandbox execution');
      return { runId: `sandbox_${Math.random().toString(36).substr(2, 9)}`, status: 'queued' };
    }
  },

  // --- Document & Memory ---
  async ingestDocument(file: File) {
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch(`${API_BASE_URL}/ingest/document`, {
        method: 'POST',
        body: formData,
      });
      if (!res.ok) throw new Error('Failed to ingest document');
      return await res.json();
    } catch (error) {
      return { jobId: `doc_${Math.random().toString(36).substr(2, 9)}`, status: 'processing', entities: [], summary: null };
    }
  },

  async getMemoryGraph(scope: 'current' | 'all' = 'all', limit: number = 100) {
    try {
      const res = await fetch(`${API_BASE_URL}/memory/graph?scope=${scope}&limit=${limit}`);
      if (!res.ok) throw new Error('Failed to fetch memory graph');
      return await res.json();
    } catch (error) {
      return getMockMemoryGraph();
    }
  },

  // --- Security & Approvals ---
  async getApprovals(status: string = 'pending') {
    try {
      const res = await fetch(`${API_BASE_URL}/approvals?status=${status}`);
      if (!res.ok) throw new Error('Failed to fetch approvals');
      return await res.json();
    } catch (error) {
      return getMockApprovals().filter(a => status.includes(a.status));
    }
  },

  async approveAction(id: string) {
    try {
      const res = await fetch(`${API_BASE_URL}/approvals/${id}/approve`, { method: 'POST' });
      if (!res.ok) throw new Error('Failed to approve action');
      return await res.json();
    } catch (error) {
      return { id, status: 'approved' };
    }
  },

  async denyAction(id: string) {
    try {
      const res = await fetch(`${API_BASE_URL}/approvals/${id}/deny`, { method: 'POST' });
      if (!res.ok) throw new Error('Failed to deny action');
      return await res.json();
    } catch (error) {
      return { id, status: 'denied' };
    }
  },

  // --- Connectors & Secrets ---
  async getConnectors() {
    try {
      const res = await fetch(`${API_BASE_URL}/connectors`);
      if (!res.ok) throw new Error('Failed to fetch connectors');
      return await res.json();
    } catch (error) {
      return getMockConnectors();
    }
  },

  async revokeConnector(id: string) {
    try {
      const res = await fetch(`${API_BASE_URL}/connectors/${id}/revoke`, { method: 'POST' });
      if (!res.ok) throw new Error('Failed to revoke connector');
      return await res.json();
    } catch (error) {
      return { id, status: 'unconfigured' };
    }
  },

  // --- Legacy / UI Config (Mocks for now until backend supports UI config) ---
  async getConfig() {
    return getMockConfig();
  },
  async updateConfig(updates: any) {
    return { success: true, updates };
  },
  async killAll() {
    return { success: true, message: 'SIGKILL sent to all PIDs' };
  }
};

// --- Mock Data Generators ---

function getMockAgents() {
  return [
    { id: 'main', name: 'Main Coordinator', model: 'gpt-4o', status: 'active', memory: 'LanceDB', sandbox: false, shadowMode: false },
    { id: 'legal-sentinel', name: 'Legal Sentinel', model: 'gpt-4-turbo', status: 'idle', memory: 'Gemini', sandbox: true, shadowMode: true },
    { id: 'audit-pro', name: 'Audit Pro', model: 'claude-3-opus', status: 'active', memory: 'LanceDB', sandbox: false, shadowMode: false },
  ];
}

function getMockSkills() {
  return [
    { id: 'openai-image-gen', name: 'Image Generation', category: 'Voice & Media', enabled: true, heuristic: 'Visual request, "draw", "generate image"' },
    { id: 'whisper-api', name: 'Whisper STT', category: 'Voice & Media', enabled: true, heuristic: 'Audio input detected' },
    { id: 'browser-subagent', name: 'Browser Subagent', category: 'Integrations', enabled: false, heuristic: 'Requires real-time web search' },
    { id: 'code-interpreter', name: 'Code Interpreter', category: 'LLM Tasks', enabled: true, heuristic: 'Python execution, math, data analysis' },
    { id: 'legal-case-audit', name: 'Legal Case Audit', category: 'LLM Tasks', enabled: true, heuristic: 'Legal document, contract, "audit"' },
  ];
}

function getMockTools() {
  return [
    { id: 'file_read', name: 'Read File', riskTier: 'safe', health: 'healthy' },
    { id: 'shell_exec', name: 'Execute Shell', riskTier: 'elevated', health: 'healthy' },
    { id: 'db_query', name: 'Database Query', riskTier: 'standard', health: 'healthy' },
  ];
}

function getMockMemoryGraph() {
  return {
    nodes: [
      { id: "n1", label: "Judge Breslow", type: "Person", x: 120, y: 340 },
      { id: "n2", label: "Case 2024-CV-102", type: "Case", x: 300, y: 200 }
    ],
    edges: [
      { source: "n1", target: "n2", label: "presiding_judge" }
    ],
    meta: { generatedAt: new Date().toISOString(), version: "1" }
  };
}

function getMockRuns() {
  return [
    { id: 'run_9948a', status: 'completed', intent: 'Audit Acme Corp contract for liability clauses', agentId: 'legal-sentinel', createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString() },
    { id: 'run_8832b', status: 'failed', intent: 'Deploy updated policy to staging', agentId: 'main', createdAt: new Date(Date.now() - 1000 * 60 * 120).toISOString() },
    { id: 'run_7711c', status: 'running', intent: 'Monitor Washoe County docket for new filings', agentId: 'audit-pro', createdAt: new Date(Date.now() - 1000 * 60 * 5).toISOString() },
  ];
}

function getMockRunDetails(id: string) {
  if (id === 'run_9948a') {
    return {
      id: 'run_9948a',
      status: 'completed',
      intent: 'Audit Acme Corp contract for liability clauses',
      agentId: 'legal-sentinel',
      createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
      steps: [
        { id: 'step_1', type: 'thought', content: 'I need to read the contract file first.', createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString() },
        { id: 'step_2', type: 'tool_call', content: 'Calling file_read', toolName: 'file_read', payload: { path: '/tmp/acme_contract.pdf' }, createdAt: new Date(Date.now() - 1000 * 60 * 29).toISOString() },
        { id: 'step_3', type: 'tool_result', content: 'File read successfully. 45 pages extracted.', latencyMs: 1200, createdAt: new Date(Date.now() - 1000 * 60 * 29 + 1200).toISOString() },
        { id: 'step_4', type: 'thought', content: 'Now I will run the heuristic scan for liability clauses.', createdAt: new Date(Date.now() - 1000 * 60 * 28).toISOString() },
        { id: 'step_5', type: 'tool_call', content: 'Calling legal_case_audit', toolName: 'legal_case_audit', payload: { documentId: 'doc_88321', strictMode: true }, createdAt: new Date(Date.now() - 1000 * 60 * 27).toISOString() },
        { id: 'step_6', type: 'tool_result', content: 'Found 3 liability clauses. Generating diff for proposed redactions.', latencyMs: 4500, payload: { diff: "--- a/contract.txt\n+++ b/contract.txt\n@@ -12,3 +12,3 @@\n- The company shall be liable for all damages.\n+ The company shall be liable for direct damages only, up to $10,000." }, createdAt: new Date(Date.now() - 1000 * 60 * 27 + 4500).toISOString() },
      ]
    };
  } else if (id === 'run_8832b') {
    return {
      id: 'run_8832b',
      status: 'failed',
      intent: 'Deploy updated policy to staging',
      agentId: 'main',
      createdAt: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
      steps: [
        { id: 'step_1', type: 'thought', content: 'Initiating deployment sequence to staging environment.', createdAt: new Date(Date.now() - 1000 * 60 * 120).toISOString() },
        { id: 'step_2', type: 'tool_call', content: 'Calling shell_exec', toolName: 'shell_exec', payload: { command: './deploy.sh --env staging' }, createdAt: new Date(Date.now() - 1000 * 60 * 119).toISOString() },
        { id: 'step_3', type: 'error', content: 'Execution failed. Exit code 1.', payload: { stderr: 'Error: AWS_ACCESS_KEY_ID is not set in the current environment.' }, latencyMs: 340, createdAt: new Date(Date.now() - 1000 * 60 * 119 + 340).toISOString() }
      ]
    };
  }
  return { id, status: 'running', intent: 'Monitor Washoe County docket for new filings', agentId: 'audit-pro', createdAt: new Date().toISOString(), steps: [] };
}

function getMockApprovals() {
  return [
    {
      id: "app_1",
      createdAt: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
      requester: "agent-o1",
      actionType: "os.execute",
      risk: "critical",
      summary: "Restart PostgreSQL service on host machine",
      command: "brew services restart postgresql",
      reason: "Connection refused on port 5432 during LanceDB sync.",
      status: "pending"
    },
    {
      id: "app_2",
      createdAt: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
      requester: "legal-sentinel",
      actionType: "tool.call",
      risk: "elevated",
      summary: "Query external LexisNexis API",
      toolName: "lexisnexis_search",
      command: "{\n  \"query\": \"Washoe County AND misconduct\",\n  \"limit\": 100\n}",
      reason: "Need to cross-reference Judge Breslow's past rulings.",
      status: "pending"
    },
    {
      id: "app_3",
      createdAt: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
      requester: "audit-pro",
      actionType: "sandbox.execute",
      risk: "standard",
      summary: "Run heuristic scan on Acme Corp contract",
      command: "python3 scripts/heuristic_scan.py /tmp/acme_contract.pdf",
      reason: "Initial parsing of uploaded document.",
      status: "approved"
    }
  ];
}

function getMockConnectors() {
  return [
    {
      id: 'conn_twilio_1',
      provider: 'Twilio',
      name: 'Voice & SMS Gateway',
      status: 'healthy',
      lastPing: new Date(Date.now() - 1000 * 12).toISOString(),
      scopes: ['voice:write', 'sms:write', 'numbers:read'],
      isGodKey: true,
      maskedKey: 'SK...8f92',
      usage: { current: 1420, limit: 5000, unit: 'req/day' }
    },
    {
      id: 'conn_railway_1',
      provider: 'Railway',
      name: 'Production Deployments',
      status: 'healthy',
      lastPing: new Date(Date.now() - 1000 * 45).toISOString(),
      scopes: ['deployments:read', 'deployments:write', 'services:read'],
      isGodKey: false,
      maskedKey: 'ry_...a1b2',
      usage: { current: 12, limit: 100, unit: 'builds/mo' }
    },
    {
      id: 'conn_github_1',
      provider: 'GitHub',
      name: 'Source Control Sync',
      status: 'degraded',
      lastPing: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
      scopes: ['repo:read', 'actions:read'],
      isGodKey: false,
      maskedKey: 'ghp_...z9x8',
      usage: { current: 4950, limit: 5000, unit: 'req/hr' }
    },
    {
      id: 'conn_postgres_1',
      provider: 'PostgreSQL',
      name: 'Primary Database',
      status: 'healthy',
      lastPing: new Date(Date.now() - 1000 * 2).toISOString(),
      scopes: ['db:read', 'db:write', 'db:admin'],
      isGodKey: true,
      maskedKey: 'postgres://***@***:5432/main',
      usage: { current: 85, limit: 100, unit: 'conns' }
    },
    {
      id: 'conn_openai_1',
      provider: 'OpenAI',
      name: 'Model Inference',
      status: 'healthy',
      lastPing: new Date(Date.now() - 1000 * 8).toISOString(),
      scopes: ['models:read', 'chat:write', 'embeddings:write'],
      isGodKey: false,
      maskedKey: 'sk-proj-...4f2a',
      usage: { current: 1200000, limit: 5000000, unit: 'tokens/day' }
    }
  ];
}

function getMockConfig() {
  return {
    agents: getMockAgents(),
    skills: getMockSkills(),
    comms: {
      discord: { enabled: true, botToken: 'mock_token_***' },
      telegram: { enabled: false, botToken: '' },
      slack: { enabled: true, botToken: 'mock_token_***' },
      whatsapp: { enabled: false, botToken: '' },
      voice: {
        twilioWebhook: 'https://ngrok.io/webhook',
        model: 'openai-realtime',
        vadThreshold: 0.5,
        silenceDuration: 1000
      }
    },
    infrastructure: {
      routing: 'local',
      cacheTracing: true,
      payloadInspector: false
    }
  };
}
