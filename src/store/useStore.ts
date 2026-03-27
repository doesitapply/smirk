import { create } from 'zustand';
import { api } from '../lib/api';
import { playClunk } from '../lib/audio';

export interface Widget {
  id: string;
  type: string;
  title: string;
}

export interface ReasoningNode {
  id: string;
  type: 'input' | 'thought' | 'tool' | 'output';
  content: string;
  status: 'pending' | 'active' | 'completed' | 'error';
}

export interface KnowledgeNode {
  id: string;
  label: string;
  type: 'person' | 'project' | 'case' | 'concept';
  x: number;
  y: number;
}

export interface KnowledgeEdge {
  source: string;
  target: string;
  label: string;
}

export type ApprovalItem = {
  id: string;
  createdAt: string;
  requester: string;
  actionType: "os.execute" | "sandbox.execute" | "comms.send" | "tool.call";
  risk: "safe" | "standard" | "elevated" | "critical";
  summary: string;
  command?: string;
  toolName?: string;
  reason?: string;
  expiresAt?: string;
  status: "pending" | "approved" | "denied" | "expired";
};

export interface Step {
  id: string;
  type: 'thought' | 'tool_call' | 'tool_result' | 'error' | 'observation';
  content: string;
  toolName?: string;
  payload?: any;
  latencyMs?: number;
  createdAt: string;
}

export interface Run {
  id: string;
  status: 'pending' | 'running' | 'paused' | 'completed' | 'failed' | 'cancelled';
  intent: string;
  agentId: string;
  createdAt: string;
  steps?: Step[];
}

export type ConnectorStatus = 'healthy' | 'degraded' | 'offline' | 'unconfigured';

export type Connector = {
  id: string;
  provider: string;
  name: string;
  status: ConnectorStatus;
  lastPing: string;
  scopes: string[];
  isGodKey: boolean;
  maskedKey: string;
  usage?: { current: number; limit: number; unit: string };
};

interface AppState {
  isGatewayOnline: boolean;
  systemHealth: { 
    status: string; 
    uptime: number;
    latency?: { ttft: number[]; vad: number[] };
  };
  config: any;
  isLoading: boolean;
  isTerminalOpen: boolean;
  activeContext: string;
  
  // New God-Mode States
  terminalLogs: any[];
  droppedDocument: any | null;
  ghostConflicts: any[];
  isGhostModalOpen: boolean;

  // Widget Engine
  widgets: Widget[];
  isCommandPaletteOpen: boolean;

  // Reasoning Canvas
  reasoningNodes: ReasoningNode[];

  // Sandbox
  sandboxCode: string;
  sandboxOutput: string;

  // Memory Palace
  knowledgeNodes: KnowledgeNode[];
  knowledgeEdges: KnowledgeEdge[];

  // Approvals
  approvals: ApprovalItem[];

  // Runs
  runs: Run[];
  selectedRunDetails: Run | null;

  // Connectors
  connectors: Connector[];

  fetchStatus: () => Promise<void>;
  fetchConfig: () => Promise<void>;
  updateConfig: (updates: any) => Promise<void>;
  nukeAllProcesses: () => Promise<void>;
  toggleTerminal: () => void;
  setActiveContext: (context: string) => void;
  
  // New God-Mode Actions
  addTerminalLog: (log: any) => void;
  setDroppedDocument: (doc: any | null) => void;
  toggleGhostModal: () => void;
  resolveConflict: (id: string) => void;

  // Widget Actions
  toggleCommandPalette: () => void;
  addWidget: (type: string, title: string) => void;
  removeWidget: (id: string) => void;

  // Reasoning Actions
  addReasoningNode: (node: Omit<ReasoningNode, 'id'>) => void;
  updateReasoningNode: (id: string, content: string) => void;
  removeReasoningNode: (id: string) => void;

  // Sandbox Actions
  setSandboxCode: (code: string) => void;
  runSandboxCode: () => void;
  executeToolInSandbox: (tool: any) => void;

  // Approval Actions
  fetchApprovals: () => Promise<void>;
  resolveApproval: (id: string, decision: 'approved' | 'denied') => Promise<void>;

  // Run Actions
  fetchRuns: () => Promise<void>;
  fetchRunDetails: (id: string) => Promise<void>;

  // Connector Actions
  fetchConnectors: () => Promise<void>;
  revokeConnector: (id: string) => Promise<void>;
}

const initialLogs = [
  { id: 1, time: '14:22:01.000', type: 'log', content: 'User input received: "Audit the Acme Corp contract for liability clauses."' },
  { id: 2, time: '14:22:01.150', type: 'thought', content: 'Intent detected: Legal Audit. Routing to [legal-sentinel].' },
  { id: 3, time: '14:22:01.400', type: 'tool', content: 'Searching LanceDB for "Acme Corp contract"...' },
  { id: 4, time: '14:23:10.000', type: 'error', content: 'Connection Refused: PostgreSQL on port 5432', fix: 'brew services restart postgresql' }
];

const initialConflicts = [
  { 
    id: 'conf-1', 
    file: 'openclaw.json', 
    localPath: '~/Ideas/OpenClaw/openclaw.json',
    remotePath: '~/clawdbot/openclaw.json',
    diff: [
      { type: 'unchanged', content: '  "agents": [' },
      { type: 'removed', content: '    { "id": "legal-sentinel", "model": "gpt-4" }' },
      { type: 'added', content: '    { "id": "legal-sentinel", "model": "gpt-4-turbo", "sandbox": true }' },
      { type: 'unchanged', content: '  ]' }
    ]
  }
];

const initialWidgets: Widget[] = [
  { id: 'w-1', type: 'logs', title: 'Live Activity Feed' },
  { id: 'w-2', type: 'agents', title: 'Active Agents' },
];

const initialReasoningNodes: ReasoningNode[] = [
  { id: 'rn-1', type: 'input', content: 'Audit Acme Corp contract', status: 'completed' },
  { id: 'rn-2', type: 'thought', content: 'Heuristic Scan: Identifying liability clauses', status: 'completed' },
  { id: 'rn-3', type: 'tool', content: 'Query LanceDB: "liability AND Acme"', status: 'active' },
  { id: 'rn-4', type: 'output', content: 'Awaiting data...', status: 'pending' },
];

const initialKnowledgeNodes: KnowledgeNode[] = [
  { id: 'kn-1', label: 'DueProcess AI', type: 'project', x: 400, y: 300 },
  { id: 'kn-2', label: 'Judge Breslow', type: 'person', x: 200, y: 200 },
  { id: 'kn-3', label: 'Washoe County', type: 'concept', x: 250, y: 400 },
  { id: 'kn-4', label: 'CR23-0657', type: 'case', x: 600, y: 250 },
  { id: 'kn-5', label: 'Acme Corp', type: 'concept', x: 550, y: 450 },
];

const initialKnowledgeEdges: KnowledgeEdge[] = [
  { source: 'kn-1', target: 'kn-2', label: 'presides_over' },
  { source: 'kn-2', target: 'kn-3', label: 'jurisdiction' },
  { source: 'kn-1', target: 'kn-4', label: 'analyzing' },
  { source: 'kn-4', target: 'kn-5', label: 'defendant' },
];

export const useStore = create<AppState>((set) => ({
  isGatewayOnline: false,
  systemHealth: { status: 'offline', uptime: 0 },
  config: null,
  isLoading: true,
  isTerminalOpen: false,
  activeContext: 'general',
  
  terminalLogs: initialLogs,
  droppedDocument: null,
  ghostConflicts: initialConflicts,
  isGhostModalOpen: false,

  widgets: initialWidgets,
  isCommandPaletteOpen: false,

  reasoningNodes: initialReasoningNodes,

  sandboxCode: 'def analyze_contract(file_path):\n    print(f"Scanning {file_path} for liability clauses...")\n    # TODO: Implement heuristic scan\n    return {"status": "pending"}',
  sandboxOutput: '> Ready for execution.\n> Drag a tool from the Arsenal to apply it to this code.',

  knowledgeNodes: initialKnowledgeNodes,
  knowledgeEdges: initialKnowledgeEdges,

  approvals: [],

  // Runs
  runs: [],
  selectedRunDetails: null,

  connectors: [],

  fetchStatus: async () => {
    const health = await api.getHealth();
    set({ 
      isGatewayOnline: health.status === 'online',
      systemHealth: health 
    });
  },

  fetchConfig: async () => {
    set({ isLoading: true });
    const config = await api.getConfig();
    set({ config, isLoading: false });
  },

  updateConfig: async (updates) => {
    await api.updateConfig(updates);
    set((state) => ({
      config: { ...state.config, ...updates }
    }));
  },

  nukeAllProcesses: async () => {
    playClunk();
    await api.killAll();
    set((state) => ({
      config: {
        ...state.config,
        agents: state.config.agents.map((a: any) => ({ ...a, status: 'killed' }))
      }
    }));
  },

  toggleTerminal: () => set((state) => ({ isTerminalOpen: !state.isTerminalOpen })),
  
  setActiveContext: (context) => set({ activeContext: context }),

  addTerminalLog: (log) => set((state) => ({ 
    terminalLogs: [...state.terminalLogs, { id: Date.now(), time: new Date().toISOString().split('T')[1].slice(0, 12), ...log }] 
  })),

  setDroppedDocument: (doc) => set({ droppedDocument: doc }),
  
  toggleGhostModal: () => set((state) => ({ isGhostModalOpen: !state.isGhostModalOpen })),
  
  resolveConflict: (id) => set((state) => ({
    ghostConflicts: state.ghostConflicts.filter(c => c.id !== id)
  })),

  toggleCommandPalette: () => set((state) => ({ isCommandPaletteOpen: !state.isCommandPaletteOpen })),
  
  addWidget: (type, title) => set((state) => ({
    widgets: [...state.widgets, { id: `w-${Date.now()}`, type, title }],
    isCommandPaletteOpen: false
  })),

  removeWidget: (id) => set((state) => ({
    widgets: state.widgets.filter(w => w.id !== id)
  })),

  addReasoningNode: (node) => set((state) => ({
    reasoningNodes: [...state.reasoningNodes, { id: `rn-${Date.now()}`, ...node }]
  })),

  updateReasoningNode: (id, content) => set((state) => ({
    reasoningNodes: state.reasoningNodes.map(n => n.id === id ? { ...n, content } : n)
  })),

  removeReasoningNode: (id) => set((state) => ({
    reasoningNodes: state.reasoningNodes.filter(n => n.id !== id)
  })),

  setSandboxCode: (code) => set({ sandboxCode: code }),
  
  runSandboxCode: () => set((state) => ({
    sandboxOutput: `> Executing...\n> Scanning /tmp/contract.pdf for liability clauses...\n> Found 3 potential risks.\n> Execution completed in 1.2s.`
  })),

  executeToolInSandbox: (tool) => set((state) => {
    const toolSnippet = `\n# --- Executing Tool: ${tool.name} ---\n# Category: ${tool.category}\n# Heuristic: ${tool.heuristic || 'None'}\ndef run_${tool.id.replace(/-/g, '_')}():\n    print("Initializing ${tool.name}...")\n    # Tool logic injected here\n    pass\n\nrun_${tool.id.replace(/-/g, '_')}()\n`;
    return {
      sandboxCode: state.sandboxCode + toolSnippet,
      sandboxOutput: `> Tool [${tool.name}] injected.\n> Ready for execution.`
    };
  }),

  fetchApprovals: async () => {
    const approvals = await api.getApprovals('pending,approved,denied');
    set({ approvals });
  },

  resolveApproval: async (id, decision) => {
    const previousApprovals = useStore.getState().approvals;
    
    // Optimistic update
    set({ 
      approvals: previousApprovals.map(a => 
        a.id === id ? { ...a, status: decision } : a
      ) 
    });

    try {
      if (decision === 'approved') {
        await api.approveAction(id);
      } else {
        await api.denyAction(id);
      }
    } catch (e) {
      // Rollback on failure
      set({ approvals: previousApprovals });
      console.error("Failed to resolve approval", e);
    }
  },

  fetchRuns: async () => {
    const runs = await api.getRuns();
    set({ runs });
  },

  fetchRunDetails: async (id) => {
    const details = await api.getRun(id);
    set({ selectedRunDetails: details });
  },

  fetchConnectors: async () => {
    const connectors = await api.getConnectors();
    set({ connectors });
  },

  revokeConnector: async (id) => {
    const previousConnectors = useStore.getState().connectors;
    
    // Optimistic update
    set({ 
      connectors: previousConnectors.map(c => 
        c.id === id ? { ...c, status: 'unconfigured' } : c
      ) 
    });

    try {
      await api.revokeConnector(id);
    } catch (e) {
      // Rollback on failure
      set({ connectors: previousConnectors });
      console.error("Failed to revoke connector", e);
    }
  }
}));
