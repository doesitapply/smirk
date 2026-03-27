import { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ListTodo, Play, Square, CheckCircle, XCircle, Clock, Terminal, FileDiff, ArrowRight, RotateCcw, Box } from 'lucide-react';
import { useStore, Run, Step } from '../store/useStore';
import { cn } from '../lib/utils';

const STATUS_COLORS = {
  pending: 'text-text-muted border-primary/20',
  running: 'text-primary border-primary bg-primary/10',
  paused: 'text-amber border-amber bg-amber/10',
  completed: 'text-secondary border-secondary bg-secondary/10',
  failed: 'text-error border-error bg-error/10',
  cancelled: 'text-text-muted border-primary/20 bg-surface-container',
};

const STEP_ICONS = {
  thought: <Box size={14} className="text-secondary" />,
  tool_call: <Terminal size={14} className="text-primary" />,
  tool_result: <CheckCircle size={14} className="text-secondary" />,
  observation: <Clock size={14} className="text-amber" />,
  error: <XCircle size={14} className="text-error" />,
};

export function Runs() {
  const { runs, selectedRunDetails, fetchRuns, fetchRunDetails } = useStore();
  const [selectedRunId, setSelectedRunId] = useState<string | null>(null);
  const [selectedStepId, setSelectedStepId] = useState<string | null>(null);

  useEffect(() => {
    fetchRuns();
  }, [fetchRuns]);

  useEffect(() => {
    if (selectedRunId) {
      fetchRunDetails(selectedRunId);
    }
  }, [selectedRunId, fetchRunDetails]);

  // Auto-select first run
  useEffect(() => {
    if (runs.length > 0 && !selectedRunId) {
      setSelectedRunId(runs[0].id);
    }
  }, [runs, selectedRunId]);

  // Auto-select first step when run details load
  useEffect(() => {
    if (selectedRunDetails?.steps && selectedRunDetails.steps.length > 0) {
      setSelectedStepId(selectedRunDetails.steps[0].id);
    } else {
      setSelectedStepId(null);
    }
  }, [selectedRunDetails]);

  const selectedStep = selectedRunDetails?.steps?.find(s => s.id === selectedStepId);

  return (
    <div className="h-full min-h-[1200px] lg:min-h-0 lg:h-[calc(100vh-12rem)] flex flex-col space-y-6">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end shrink-0 gap-4 md:gap-0">
        <div>
          <h1 className="text-4xl font-headline font-bold tracking-tight text-on-surface">Runs History</h1>
          <p className="text-on-surface-variant mt-2 font-mono text-[10px] uppercase tracking-[0.2em]">Forensic Trace Archive // Session-884</p>
        </div>
        <div className="flex gap-3">
          <button className="bg-surface-container-high px-6 py-2 rounded-full border border-primary/20 text-on-surface font-mono text-[10px] uppercase tracking-widest hover:bg-surface-hover transition-all">
            Filter Archive
          </button>
          <button className="bg-gradient-to-r from-primary-dim to-primary px-6 py-2 rounded-full text-background font-mono text-[10px] uppercase tracking-widest font-bold shadow-[0_0_20px_rgba(0,238,252,0.3)] hover:shadow-[0_0_30px_rgba(0,238,252,0.5)] transition-all active:scale-95">
            New Forensic Probe
          </button>
        </div>
      </header>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 shrink-0">
        <div className="bg-surface-container-low p-6 rounded-xl border-l-2 border-primary shadow-lg backdrop-blur-md">
          <p className="font-mono text-[10px] text-text-muted uppercase tracking-widest mb-1">Total Cycles</p>
          <p className="text-2xl font-headline font-bold text-primary glow-text">1,482,091</p>
        </div>
        <div className="bg-surface-container-low p-6 rounded-xl border-l-2 border-secondary shadow-lg backdrop-blur-md">
          <p className="font-mono text-[10px] text-text-muted uppercase tracking-widest mb-1">Avg Duration</p>
          <p className="text-2xl font-headline font-bold text-secondary">42.8ms</p>
        </div>
        <div className="bg-surface-container-low p-6 rounded-xl border-l-2 border-primary-dim shadow-lg backdrop-blur-md">
          <p className="font-mono text-[10px] text-text-muted uppercase tracking-widest mb-1">Node Density</p>
          <p className="text-2xl font-headline font-bold text-primary-dim">98.4%</p>
        </div>
        <div className="bg-surface-container-low p-6 rounded-xl border-l-2 border-error shadow-lg backdrop-blur-md">
          <p className="font-mono text-[10px] text-text-muted uppercase tracking-widest mb-1">Anomaly Rate</p>
          <p className="text-2xl font-headline font-bold text-error">0.02%</p>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-0">
        {/* Left Pane: Runs List (25%) */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-3 chitin-panel flex flex-col overflow-hidden h-[300px] lg:h-auto rounded-2xl"
        >
          <div className="data-ribbon">
            Recent Runs
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-2 scrollbar-thin">
            {runs.length === 0 ? (
              <div className="p-8 text-center text-text-muted text-sm">No runs available.</div>
            ) : (
              runs.map((run) => (
                <button
                  key={run.id}
                  onClick={() => setSelectedRunId(run.id)}
                  className={cn(
                    "w-full text-left p-3 rounded-lg border transition-all duration-200 liquid-hover",
                    selectedRunId === run.id 
                      ? "bg-primary/10 border-primary shadow-[0_0_15px_rgba(0,240,255,0.1)]" 
                      : "bg-surface-container-lowest/50 border-primary/10"
                  )}
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className={cn("text-[10px] font-bold uppercase px-2 py-0.5 rounded border tracking-widest", STATUS_COLORS[run.status as keyof typeof STATUS_COLORS])}>
                      {run.status}
                    </span>
                    <span className="text-[10px] text-text-muted font-mono">
                      {new Date(run.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-text-primary line-clamp-2">{run.intent}</p>
                  <div className="mt-2 text-[10px] text-text-muted font-mono flex items-center gap-1 uppercase tracking-widest">
                    <Terminal size={10} /> {run.agentId}
                  </div>
                </button>
              ))
            )}
          </div>
        </motion.div>

        {/* Middle Pane: Step Timeline (35%) */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-4 chitin-panel flex flex-col overflow-hidden h-[400px] lg:h-auto rounded-2xl"
        >
          <div className="data-ribbon justify-between">
            <span>Step Timeline</span>
            {selectedRunDetails && (
              <span className="text-primary/60">{selectedRunDetails.id}</span>
            )}
          </div>
          <div className="flex-1 overflow-y-auto p-4 scrollbar-thin relative">
            {!selectedRunDetails ? (
              <div className="h-full flex items-center justify-center text-text-muted text-sm">Loading details...</div>
            ) : !selectedRunDetails.steps || selectedRunDetails.steps.length === 0 ? (
              <div className="h-full flex items-center justify-center text-text-muted text-sm">No steps recorded.</div>
            ) : (
              <div className="space-y-4 relative">
                {/* Vertical connecting line */}
                <div className="absolute left-4 top-4 bottom-4 w-px bg-primary/20 z-0" />
                
                {selectedRunDetails.steps.map((step, idx) => (
                  <button
                    key={step.id}
                    onClick={() => setSelectedStepId(step.id)}
                    className={cn(
                      "w-full text-left relative z-10 flex gap-3 p-2 rounded-lg transition-colors",
                      selectedStepId === step.id ? "bg-surface-container-highest/80 ring-1 ring-primary/50" : "hover:bg-surface-container-highest/50"
                    )}
                  >
                    <div className={cn(
                      "w-8 h-8 rounded-full flex items-center justify-center shrink-0 border bg-background",
                      selectedStepId === step.id ? "border-primary text-primary shadow-[0_0_10px_rgba(0,240,255,0.2)] biolume-pulse" : "border-primary/20 text-text-muted"
                    )}>
                      {STEP_ICONS[step.type as keyof typeof STEP_ICONS]}
                    </div>
                    <div className="flex-1 min-w-0 pt-1">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-[10px] font-bold uppercase text-text-secondary tracking-widest">
                          {step.type.replace('_', ' ')}
                        </span>
                        <span className="text-[10px] font-mono text-text-muted">
                          {new Date(step.createdAt).toLocaleTimeString([], { second: '2-digit', fractionalSecondDigits: 3 })}
                        </span>
                      </div>
                      <p className="text-xs text-text-primary line-clamp-2">{step.content}</p>
                      {step.latencyMs && (
                        <div className="mt-1 text-[10px] font-mono text-text-muted flex items-center gap-1">
                          <Clock size={10} /> {step.latencyMs}ms
                        </div>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </motion.div>

        {/* Right Pane: Inspector (Payload / Diff) (40%) */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-5 chitin-panel flex flex-col overflow-hidden h-[500px] lg:h-auto rounded-2xl"
        >
          <div className="data-ribbon justify-between">
            <span className="flex items-center gap-2">
              <FileDiff size={14} /> Inspector
            </span>
            {selectedStep && (
              <button className="flex items-center gap-1 text-primary hover:text-primary-dim transition-colors">
                <RotateCcw size={12} /> Re-run from here
              </button>
            )}
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 scrollbar-thin">
            {!selectedStep ? (
              <div className="h-full flex items-center justify-center text-text-muted text-sm">Select a step to inspect.</div>
            ) : (
              <div className="space-y-6">
                <div>
                  <h3 className="text-[10px] font-bold text-text-muted uppercase tracking-widest mb-2">Content</h3>
                  <div className="p-3 rounded bg-surface-container-lowest/50 border border-primary/10 text-xs text-text-primary">
                    {selectedStep.content}
                  </div>
                </div>

                {selectedStep.toolName && (
                  <div>
                    <h3 className="text-[10px] font-bold text-text-muted uppercase tracking-widest mb-2">Tool Executed</h3>
                    <div className="flex items-center gap-2 text-xs font-mono text-primary bg-primary/10 border border-primary/20 p-2 rounded w-fit">
                      <Terminal size={14} /> {selectedStep.toolName}
                    </div>
                  </div>
                )}

                {selectedStep.payload && (
                  <div>
                    <h3 className="text-[10px] font-bold text-text-muted uppercase tracking-widest mb-2">Payload / Diff</h3>
                    
                    {/* Special handling for diff payloads */}
                    {selectedStep.payload.diff ? (
                      <div className="rounded border border-primary/20 overflow-hidden">
                        <div className="bg-surface-container-highest/50 p-2 text-[10px] font-mono text-text-secondary border-b border-primary/20 uppercase tracking-widest">
                          Proposed Changes
                        </div>
                        <pre className="p-4 text-[10px] font-mono overflow-x-auto whitespace-pre-wrap bg-surface-container-lowest">
                          {selectedStep.payload.diff.split('\n').map((line: string, i: number) => {
                            if (line.startsWith('+')) return <div key={i} className="text-secondary bg-secondary/10 px-2">{line}</div>;
                            if (line.startsWith('-')) return <div key={i} className="text-error bg-error/10 px-2">{line}</div>;
                            if (line.startsWith('@@')) return <div key={i} className="text-primary px-2 py-1">{line}</div>;
                            return <div key={i} className="text-text-secondary px-2">{line}</div>;
                          })}
                        </pre>
                      </div>
                    ) : (
                      /* Standard JSON payload */
                      <div className="relative">
                        <div className="absolute top-0 left-0 w-1 h-full bg-primary/50 rounded-l" />
                        <pre className="p-4 pl-6 rounded bg-surface-container-lowest border border-primary/10 text-[10px] font-mono text-text-primary overflow-x-auto whitespace-pre-wrap">
                          {JSON.stringify(selectedStep.payload, null, 2)}
                        </pre>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
