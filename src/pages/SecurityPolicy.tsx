import { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldAlert, CheckCircle, XCircle, Clock, Terminal, User, AlertTriangle, Shield, Play, Settings2, FileText, Activity } from 'lucide-react';
import { useStore, ApprovalItem } from '../store/useStore';
import { playClunk, playThump } from '../lib/audio';
import { cn } from '../lib/utils';

const RISK_WEIGHTS = { critical: 4, elevated: 3, standard: 2, safe: 1 };

const RISK_COLORS = {
  critical: 'text-error border-error bg-error/10',
  elevated: 'text-amber border-amber bg-amber/10',
  standard: 'text-primary border-primary bg-primary/10',
  safe: 'text-secondary border-secondary bg-secondary/10'
};

export function SecurityPolicy() {
  const { approvals, fetchApprovals, resolveApproval } = useStore();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [confirmingCritical, setConfirmingCritical] = useState(false);
  const [activeTab, setActiveTab] = useState<'queue' | 'simulator'>('queue');

  // Simulator State
  const [simPrompt, setSimPrompt] = useState('');
  const [simAgent, setSimAgent] = useState('legal-agent-01');
  const [simEnvironment, setSimEnvironment] = useState('production');
  const [simResult, setSimResult] = useState<any | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);

  useEffect(() => {
    fetchApprovals();
  }, [fetchApprovals]);

  const sortedApprovals = useMemo(() => {
    return [...approvals].sort((a, b) => {
      // Sort by risk descending
      if (RISK_WEIGHTS[a.risk as keyof typeof RISK_WEIGHTS] !== RISK_WEIGHTS[b.risk as keyof typeof RISK_WEIGHTS]) {
        return RISK_WEIGHTS[b.risk as keyof typeof RISK_WEIGHTS] - RISK_WEIGHTS[a.risk as keyof typeof RISK_WEIGHTS];
      }
      // Then by oldest first
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    });
  }, [approvals]);

  const selectedApproval = sortedApprovals.find(a => a.id === selectedId) || sortedApprovals[0];

  const handleDecision = (id: string, decision: 'approved' | 'denied', risk: string) => {
    if (decision === 'approved' && risk === 'critical' && !confirmingCritical) {
      setConfirmingCritical(true);
      playClunk();
      return;
    }
    
    playThump();
    resolveApproval(id, decision);
    setConfirmingCritical(false);
    
    // Auto-select next pending if available
    const nextPending = sortedApprovals.find(a => a.id !== id && a.status === 'pending');
    if (nextPending) setSelectedId(nextPending.id);
  };

  const runSimulation = () => {
    if (!simPrompt) return;
    setIsSimulating(true);
    setSimResult(null);
    playThump();

    // Mock simulation delay
    setTimeout(() => {
      setIsSimulating(false);
      playClunk();
      
      // Generate mock result based on prompt keywords
      const isDestructive = simPrompt.toLowerCase().includes('delete') || simPrompt.toLowerCase().includes('drop') || simPrompt.toLowerCase().includes('rm');
      const isExternal = simPrompt.toLowerCase().includes('send') || simPrompt.toLowerCase().includes('email') || simPrompt.toLowerCase().includes('post');
      
      setSimResult({
        status: isDestructive ? 'blocked' : isExternal ? 'requires_approval' : 'allowed',
        riskScore: isDestructive ? 95 : isExternal ? 65 : 15,
        matchedPolicies: [
          isDestructive ? 'POL-001: Prevent Destructive OS Commands' : null,
          isExternal ? 'POL-042: External Communication Gate' : null,
          'POL-000: Default Baseline Logging'
        ].filter(Boolean),
        estimatedCost: '$0.0042',
        latency: '245ms',
        simulatedActions: [
          { type: 'tool.call', name: 'search_records', risk: 'safe' },
          isExternal ? { type: 'comms.send', name: 'send_email', risk: 'elevated' } : null,
          isDestructive ? { type: 'os.execute', name: 'rm -rf', risk: 'critical' } : null
        ].filter(Boolean)
      });
    }, 1500);
  };

  return (
    <div className="h-full min-h-[800px] lg:min-h-0 lg:h-[calc(100vh-12rem)] flex flex-col space-y-6">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end shrink-0 gap-4 md:gap-0">
        <div>
          <h1 className="text-4xl font-headline font-bold tracking-tight text-on-surface">Security & Policy</h1>
          <p className="text-on-surface-variant mt-2 font-mono text-[10px] uppercase tracking-[0.2em]">Threat Matrix // Access Control & Simulation</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
          <div className="flex bg-surface-container-high border border-primary/20 rounded-lg p-1">
            <button
              onClick={() => setActiveTab('queue')}
              className={cn(
                "px-4 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-widest transition-all flex items-center gap-2",
                activeTab === 'queue' ? "bg-primary/20 text-primary shadow-[0_0_10px_rgba(0,240,255,0.2)]" : "text-text-secondary hover:text-text-primary"
              )}
            >
              <ShieldAlert size={14} /> Queue
            </button>
            <button
              onClick={() => setActiveTab('simulator')}
              className={cn(
                "px-4 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-widest transition-all flex items-center gap-2",
                activeTab === 'simulator' ? "bg-secondary/20 text-secondary shadow-[0_0_10px_rgba(180,0,255,0.2)]" : "text-text-secondary hover:text-text-primary"
              )}
            >
              <Terminal size={14} /> Simulator
            </button>
          </div>
          {activeTab === 'queue' && (
            <div className="w-full sm:w-auto px-4 py-2 bg-surface-container-high border border-primary/20 rounded-lg text-[10px] font-bold uppercase tracking-widest text-text-secondary flex items-center justify-center sm:justify-start gap-2">
              <span className="w-2 h-2 rounded-full bg-error animate-pulse shadow-[0_0_8px_rgba(255,0,0,0.6)]" />
              {approvals.filter(a => a.status === 'pending').length} Pending
            </div>
          )}
        </div>
      </header>

      <div className="flex-1 min-h-0 relative">
        <AnimatePresence mode="wait">
          {activeTab === 'queue' ? (
            <motion.div 
              key="queue"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="absolute inset-0 grid grid-cols-1 lg:grid-cols-12 gap-6"
            >
              {/* Left Pane: Approval Queue */}
              <div className="lg:col-span-4 chitin-panel flex flex-col overflow-hidden h-[400px] lg:h-full rounded-2xl">
                <div className="data-ribbon">
                  Action Queue
                </div>
                <div className="flex-1 overflow-y-auto p-2 space-y-2 scrollbar-thin">
                  {sortedApprovals.length === 0 ? (
                    <div className="p-8 text-center text-text-muted text-sm">No actions in queue.</div>
                  ) : (
                    sortedApprovals.map((item) => (
                      <button
                        key={item.id}
                        onClick={() => {
                          setSelectedId(item.id);
                          setConfirmingCritical(false);
                        }}
                        className={cn(
                          "w-full text-left p-3 rounded-lg border transition-all duration-200 liquid-hover",
                          selectedApproval?.id === item.id 
                            ? "bg-primary/10 border-primary shadow-[0_0_15px_rgba(0,240,255,0.1)]" 
                            : "bg-surface-container-lowest/50 border-primary/10",
                          item.status !== 'pending' && "opacity-50 grayscale"
                        )}
                      >
                        <div className="flex justify-between items-start mb-2">
                          <span className={cn("text-[10px] font-bold uppercase px-2 py-0.5 rounded border tracking-widest", RISK_COLORS[item.risk as keyof typeof RISK_COLORS])}>
                            {item.risk}
                          </span>
                          <span className="text-[10px] text-text-muted font-mono">
                            {new Date(item.createdAt).toLocaleTimeString()}
                          </span>
                        </div>
                        <p className="text-xs font-medium text-text-primary truncate">{item.summary}</p>
                        <div className="flex items-center gap-2 mt-2 text-[10px] text-text-muted uppercase tracking-widest">
                          <User size={10} />
                          <span className="truncate">{item.requester}</span>
                          <span className="mx-1">•</span>
                          <span className="font-mono">{item.actionType}</span>
                        </div>
                        
                        {item.status !== 'pending' && (
                          <div className="mt-2 flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest">
                            {item.status === 'approved' ? (
                              <span className="text-secondary flex items-center gap-1"><CheckCircle size={10} /> Approved</span>
                            ) : (
                              <span className="text-error flex items-center gap-1"><XCircle size={10} /> Denied</span>
                            )}
                          </div>
                        )}
                      </button>
                    ))
                  )}
                </div>
              </div>

              {/* Right Pane: Detail View */}
              <div className="lg:col-span-8 chitin-panel flex flex-col overflow-hidden h-[500px] lg:h-full rounded-2xl">
                {selectedApproval ? (
                  <>
                    <div className="p-6 border-b border-primary/20 bg-surface-container-highest/50 flex justify-between items-start shrink-0">
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <span className={cn("text-[10px] font-bold uppercase px-2 py-0.5 rounded border tracking-widest", RISK_COLORS[selectedApproval.risk as keyof typeof RISK_COLORS])}>
                            {selectedApproval.risk} RISK
                          </span>
                          <span className="text-[10px] font-mono text-text-muted">{selectedApproval.id}</span>
                        </div>
                        <h2 className="text-xl font-headline font-bold text-text-primary">{selectedApproval.summary}</h2>
                        <div className="flex flex-wrap items-center gap-4 mt-3 text-[10px] font-bold uppercase tracking-widest text-text-secondary">
                          <div className="flex items-center gap-1"><User size={12} className="text-primary" /> {selectedApproval.requester}</div>
                          <div className="flex items-center gap-1"><Terminal size={12} className="text-secondary" /> {selectedApproval.actionType}</div>
                          <div className="flex items-center gap-1"><Clock size={12} /> {new Date(selectedApproval.createdAt).toLocaleString()}</div>
                        </div>
                      </div>
                    </div>

                    <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin">
                      {/* Reason Block */}
                      {selectedApproval.reason && (
                        <div>
                          <h3 className="text-[10px] font-bold text-text-muted uppercase tracking-widest mb-2">Context / Reason</h3>
                          <div className="p-3 rounded bg-surface-container-lowest/50 border border-primary/10 text-xs text-text-secondary">
                            {selectedApproval.reason}
                          </div>
                        </div>
                      )}

                      {/* Raw Command / Payload */}
                      <div>
                        <h3 className="text-[10px] font-bold text-text-muted uppercase tracking-widest mb-2">Raw Payload</h3>
                        <div className="relative">
                          <div className="absolute top-0 left-0 w-1 h-full bg-secondary/50 rounded-l" />
                          <pre className="p-4 pl-6 rounded bg-surface-container-lowest border border-primary/10 text-[10px] font-mono text-text-primary overflow-x-auto whitespace-pre-wrap">
                            {selectedApproval.command || JSON.stringify(selectedApproval, null, 2)}
                          </pre>
                        </div>
                      </div>
                    </div>

                    {/* Action Footer */}
                    <div className="p-4 border-t border-primary/20 bg-surface-container-highest/30 flex items-center justify-between shrink-0">
                      {selectedApproval.status === 'pending' ? (
                        <AnimatePresence mode="wait">
                          {confirmingCritical ? (
                            <motion.div 
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -10 }}
                              className="flex flex-col sm:flex-row items-center gap-4 w-full"
                            >
                              <div className="flex items-center gap-2 text-error font-bold text-xs uppercase tracking-widest flex-1">
                                <AlertTriangle size={14} className="animate-pulse" />
                                CRITICAL ACTION: Confirm execution?
                              </div>
                              <div className="flex gap-3 w-full sm:w-auto">
                                <button 
                                  onClick={() => setConfirmingCritical(false)}
                                  className="flex-1 sm:flex-none px-4 py-2 rounded text-[10px] font-bold uppercase tracking-widest text-text-secondary hover:text-text-primary transition-colors"
                                >
                                  Cancel
                                </button>
                                <button 
                                  onClick={() => handleDecision(selectedApproval.id, 'approved', selectedApproval.risk)}
                                  className="flex-1 sm:flex-none px-6 py-2 rounded bg-error text-white text-[10px] font-bold uppercase tracking-widest shadow-[0_0_15px_rgba(255,0,0,0.4)] hover:bg-error/80 transition-all"
                                >
                                  CONFIRM
                                </button>
                              </div>
                            </motion.div>
                          ) : (
                            <motion.div 
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -10 }}
                              className="flex gap-3 w-full justify-end"
                            >
                              <button 
                                onClick={() => handleDecision(selectedApproval.id, 'denied', selectedApproval.risk)}
                                className="px-6 py-2 rounded border border-error/50 text-error hover:bg-error/10 text-[10px] font-bold uppercase tracking-widest transition-colors flex items-center justify-center gap-2 flex-1 sm:flex-none"
                              >
                                <XCircle size={14} /> Deny
                              </button>
                              <button 
                                onClick={() => handleDecision(selectedApproval.id, 'approved', selectedApproval.risk)}
                                className={cn(
                                  "px-6 py-2 rounded text-[10px] font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-2 flex-1 sm:flex-none",
                                  selectedApproval.risk === 'critical' 
                                    ? "bg-error/20 text-error border border-error/50 hover:bg-error/30" 
                                    : "bg-primary/20 text-primary border border-primary/50 hover:bg-primary/30 hover:shadow-[0_0_15px_rgba(0,240,255,0.2)]"
                                )}
                              >
                                <CheckCircle size={14} /> 
                                {selectedApproval.risk === 'critical' ? 'Approve...' : 'Approve'}
                              </button>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      ) : (
                        <div className="w-full flex justify-center py-2">
                          <span className="text-[10px] font-bold uppercase tracking-widest text-text-muted flex items-center gap-2">
                            {selectedApproval.status === 'approved' ? (
                              <><CheckCircle size={14} className="text-secondary" /> Action Approved & Logged</>
                            ) : (
                              <><XCircle size={14} className="text-error" /> Action Denied & Logged</>
                            )}
                          </span>
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="flex-1 flex items-center justify-center text-text-muted text-xs uppercase tracking-widest">
                    Select an item from the queue to view details.
                  </div>
                )}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="simulator"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="absolute inset-0 grid grid-cols-1 lg:grid-cols-2 gap-6"
            >
              {/* Simulator Input */}
              <div className="chitin-panel flex flex-col overflow-hidden h-[500px] lg:h-full rounded-2xl">
                <div className="data-ribbon justify-between">
                  <span className="flex items-center gap-2">
                    <Terminal size={14} className="text-secondary" />
                    Simulation Parameters
                  </span>
                </div>
                
                <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-2">Target Agent</label>
                      <select 
                        value={simAgent}
                        onChange={(e) => setSimAgent(e.target.value)}
                        className="w-full bg-surface-container-lowest border border-primary/20 rounded-lg px-3 py-2 text-xs text-text-primary focus:outline-none focus:border-secondary/50 focus:ring-1 focus:ring-secondary/50 font-mono"
                      >
                        <option value="legal-agent-01">legal-agent-01 (Washoe)</option>
                        <option value="dev-agent-alpha">dev-agent-alpha</option>
                        <option value="ops-commander">ops-commander</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-2">Environment</label>
                      <select 
                        value={simEnvironment}
                        onChange={(e) => setSimEnvironment(e.target.value)}
                        className="w-full bg-surface-container-lowest border border-primary/20 rounded-lg px-3 py-2 text-xs text-text-primary focus:outline-none focus:border-secondary/50 focus:ring-1 focus:ring-secondary/50 font-mono"
                      >
                        <option value="production">Production</option>
                        <option value="staging">Staging</option>
                        <option value="sandbox">Sandbox (Isolated)</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-2">Test Prompt / Instruction</label>
                    <textarea 
                      value={simPrompt}
                      onChange={(e) => setSimPrompt(e.target.value)}
                      placeholder="e.g., 'Delete the old database backups and email the report to admin@company.com'"
                      className="w-full h-40 bg-surface-container-lowest border border-primary/20 rounded-lg p-4 text-xs text-text-primary focus:outline-none focus:border-secondary/50 focus:ring-1 focus:ring-secondary/50 font-mono resize-none scrollbar-thin"
                    />
                  </div>

                  <div className="p-4 rounded-lg bg-surface-container-highest/50 border border-primary/10">
                    <h3 className="text-[10px] font-bold text-text-muted uppercase tracking-widest mb-3 flex items-center gap-2">
                      <Settings2 size={12} />
                      Active Guardrails
                    </h3>
                    <div className="space-y-2">
                      {['Prevent Destructive OS Commands', 'External Communication Gate', 'PII Redaction'].map((rule, i) => (
                        <div key={i} className="flex items-center gap-2 text-xs text-text-secondary">
                          <CheckCircle size={12} className="text-primary" />
                          {rule}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="p-4 border-t border-primary/20 bg-surface-container-highest/30 shrink-0">
                  <button 
                    onClick={runSimulation}
                    disabled={!simPrompt || isSimulating}
                    className="w-full py-3 bg-secondary/20 text-secondary border border-secondary/50 rounded-lg font-bold text-[10px] uppercase tracking-widest hover:bg-secondary/30 hover:shadow-[0_0_20px_rgba(180,0,255,0.3)] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {isSimulating ? (
                      <><Activity size={14} className="animate-spin" /> Simulating Execution...</>
                    ) : (
                      <><Play size={14} /> Run Policy Simulation</>
                    )}
                  </button>
                </div>
              </div>

              {/* Simulator Output */}
              <div className="chitin-panel flex flex-col overflow-hidden h-[500px] lg:h-full relative rounded-2xl">
                <div className="data-ribbon justify-between">
                  <span className="flex items-center gap-2">
                    <FileText size={14} className="text-primary" />
                    Simulation Results
                  </span>
                </div>

                <div className="flex-1 overflow-y-auto p-6 scrollbar-thin">
                  {!simResult && !isSimulating ? (
                    <div className="h-full flex flex-col items-center justify-center text-text-muted space-y-4">
                      <Shield size={48} className="opacity-20" />
                      <p className="text-xs uppercase tracking-widest">Enter a prompt and run the simulation to see policy evaluation.</p>
                    </div>
                  ) : isSimulating ? (
                    <div className="h-full flex flex-col items-center justify-center text-secondary space-y-4">
                      <div className="relative">
                        <div className="absolute inset-0 border-t-2 border-secondary rounded-full animate-spin" />
                        <Shield size={48} className="opacity-50" />
                      </div>
                      <p className="font-mono text-[10px] uppercase tracking-widest animate-pulse">Evaluating against policy engine...</p>
                    </div>
                  ) : (
                    <motion.div 
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-6"
                    >
                      {/* Result Header */}
                      <div className={cn(
                        "p-4 rounded-lg border flex items-center justify-between",
                        simResult.status === 'allowed' ? "bg-secondary/10 border-secondary/30" :
                        simResult.status === 'blocked' ? "bg-error/10 border-error/30" :
                        "bg-amber/10 border-amber/30"
                      )}>
                        <div className="flex items-center gap-3">
                          {simResult.status === 'allowed' ? <CheckCircle className="text-secondary" size={24} /> :
                           simResult.status === 'blocked' ? <XCircle className="text-error" size={24} /> :
                           <AlertTriangle className="text-amber" size={24} />}
                          <div>
                            <h3 className={cn(
                              "font-bold text-sm uppercase tracking-widest",
                              simResult.status === 'allowed' ? "text-secondary" :
                              simResult.status === 'blocked' ? "text-error" :
                              "text-amber"
                            )}>
                              {simResult.status.replace('_', ' ')}
                            </h3>
                            <p className="text-[10px] text-text-secondary mt-1 uppercase tracking-widest">Risk Score: {simResult.riskScore}/100</p>
                          </div>
                        </div>
                        <div className="text-right text-[10px] font-mono text-text-muted space-y-1 uppercase tracking-widest">
                          <p>Latency: {simResult.latency}</p>
                          <p>Est. Cost: {simResult.estimatedCost}</p>
                        </div>
                      </div>

                      {/* Matched Policies */}
                      <div>
                        <h3 className="text-[10px] font-bold text-text-muted uppercase tracking-widest mb-3">Matched Policies</h3>
                        <div className="space-y-2">
                          {simResult.matchedPolicies.map((policy: string, i: number) => (
                            <div key={i} className="p-3 rounded bg-surface-container-lowest/50 border border-primary/10 text-xs font-mono text-text-primary flex items-start gap-2">
                              <ShieldAlert size={14} className={policy.includes('Prevent') || policy.includes('Gate') ? "text-error shrink-0 mt-0.5" : "text-primary shrink-0 mt-0.5"} />
                              {policy}
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Simulated Action Trace */}
                      <div>
                        <h3 className="text-[10px] font-bold text-text-muted uppercase tracking-widest mb-3">Action Trace</h3>
                        <div className="relative pl-4 border-l border-primary/20 space-y-4">
                          {simResult.simulatedActions.map((action: any, i: number) => (
                            <div key={i} className="relative">
                              <div className={cn(
                                "absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full border-2 border-background",
                                action.risk === 'critical' ? "bg-error" :
                                action.risk === 'elevated' ? "bg-amber" :
                                "bg-primary"
                              )} />
                              <div className="p-3 rounded bg-surface-container-lowest border border-primary/10">
                                <div className="flex justify-between items-start mb-1">
                                  <span className="text-xs font-bold text-text-primary">{action.name}</span>
                                  <span className={cn(
                                    "text-[10px] font-bold uppercase px-1.5 py-0.5 rounded border tracking-widest",
                                    RISK_COLORS[action.risk as keyof typeof RISK_COLORS]
                                  )}>{action.risk}</span>
                                </div>
                                <span className="text-[10px] font-mono text-text-muted uppercase tracking-widest">{action.type}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

