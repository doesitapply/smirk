import { motion, AnimatePresence } from 'motion/react';
import { Terminal, X, Play, Clock, Code, BrainCircuit, AlertTriangle, Wrench } from 'lucide-react';
import { useStore } from '../store/useStore';
import { cn } from '../lib/utils';
import { playThump } from '../lib/audio';
import { useState } from 'react';

export function GlobalTerminal() {
  const { isTerminalOpen, toggleTerminal, terminalLogs, addTerminalLog } = useStore();
  const [expandedError, setExpandedError] = useState<number | null>(null);

  const handleFix = (logId: number, fixCmd: string) => {
    playThump();
    addTerminalLog({ type: 'log', content: `Executing command: ${fixCmd}` });
    setExpandedError(null);
    
    // Simulate fix success
    setTimeout(() => {
      addTerminalLog({ type: 'log', content: `Command successful. Service restarted.` });
    }, 1500);
  };

  return (
    <AnimatePresence>
      {isTerminalOpen && (
        <motion.div
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="fixed bottom-0 left-64 right-0 h-96 bg-surface/95 backdrop-blur-3xl border-t border-border z-40 shadow-[0_-10px_40px_rgba(0,0,0,0.5)] flex flex-col"
        >
          <div className="flex items-center justify-between px-4 py-2 border-b border-border bg-background/50">
            <div className="flex items-center gap-3">
              <Terminal size={16} className="text-cyan" />
              <span className="text-sm font-mono font-bold text-text-primary">Black Box Recorder</span>
              <span className="text-xs text-text-muted px-2 py-0.5 rounded bg-surface border border-border">Session Replay</span>
            </div>
            <div className="flex items-center gap-2">
              <button className="flex items-center gap-1.5 px-3 py-1 text-xs font-medium text-background bg-cyan rounded hover:bg-cyan/90 transition-colors">
                <Play size={12} /> Replay Trace
              </button>
              <button onClick={toggleTerminal} className="p-1 text-text-muted hover:text-text-primary rounded hover:bg-surface-hover transition-colors">
                <X size={16} />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 font-mono text-sm scrollbar-thin">
            <div className="space-y-1">
              {terminalLogs.map((entry) => (
                <div key={entry.id} className="flex flex-col">
                  <div 
                    onClick={() => entry.type === 'error' && setExpandedError(expandedError === entry.id ? null : entry.id)}
                    className={cn(
                      "flex gap-4 p-2 rounded transition-colors group",
                      entry.type === 'error' ? "cursor-pointer hover:bg-red-500/10" : "hover:bg-white/5"
                    )}
                  >
                    <span className="text-text-muted w-28 shrink-0 flex items-center gap-1.5">
                      <Clock size={12} /> {entry.time}
                    </span>
                    
                    <span className={cn(
                      "w-24 shrink-0 flex items-center gap-1.5 text-xs uppercase tracking-wider",
                      entry.type === 'log' ? "text-text-secondary" :
                      entry.type === 'thought' ? "text-magenta" : 
                      entry.type === 'error' ? "text-red-500" : "text-amber"
                    )}>
                      {entry.type === 'log' && <Terminal size={12} />}
                      {entry.type === 'thought' && <BrainCircuit size={12} />}
                      {entry.type === 'tool' && <Code size={12} />}
                      {entry.type === 'error' && <AlertTriangle size={12} />}
                      {entry.type}
                    </span>
                    
                    <span className={cn(
                      "flex-1",
                      entry.type === 'thought' ? "text-magenta/90 italic" :
                      entry.type === 'tool' ? "text-amber/90" : 
                      entry.type === 'error' ? "text-red-500 font-bold" : "text-text-primary"
                    )}>
                      {entry.content}
                    </span>
                  </div>

                  {/* Interactive Command Injection Panel */}
                  <AnimatePresence>
                    {expandedError === entry.id && entry.fix && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="ml-32 mr-4 my-2 p-3 bg-surface border border-red-500/30 rounded-lg flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <Wrench size={16} className="text-amber" />
                            <div>
                              <p className="text-xs text-text-muted uppercase tracking-wider mb-1">Suggested Fix</p>
                              <code className="text-cyan bg-background px-2 py-1 rounded border border-border">{entry.fix}</code>
                            </div>
                          </div>
                          <button 
                            onClick={(e) => { e.stopPropagation(); handleFix(entry.id, entry.fix); }}
                            className="px-4 py-2 bg-red-500/10 text-red-500 border border-red-500/30 rounded hover:bg-red-500/20 transition-colors text-xs font-bold uppercase tracking-wider"
                          >
                            Run Fix
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
