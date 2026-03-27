import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bot, Cpu, Database, Shield, X, Settings2, Play, Square, Users, SplitSquareHorizontal, Zap } from 'lucide-react';
import { useStore } from '../store/useStore';
import { cn } from '../lib/utils';

export function Fleet() {
  const { config, isLoading, updateConfig } = useStore();
  const [selectedAgent, setSelectedAgent] = useState<any | null>(null);

  if (isLoading || !config) return <div>Loading...</div>;

  const toggleShadowMode = (agentId: string) => {
    const newAgents = config.agents.map((a: any) => 
      a.id === agentId ? { ...a, shadowMode: !a.shadowMode } : a
    );
    updateConfig({ agents: newAgents });
    if (selectedAgent?.id === agentId) {
      setSelectedAgent({ ...selectedAgent, shadowMode: !selectedAgent.shadowMode });
    }
  };

  return (
    <div className="space-y-8 relative h-full flex flex-col">
      <header className="flex justify-between items-end shrink-0">
        <div>
          <h1 className="text-3xl font-headline font-bold tracking-tight text-glow-cyan uppercase">Fleet Management</h1>
          <p className="text-text-secondary mt-2 font-mono text-sm">Configure and monitor your AI agent swarm.</p>
        </div>
        <button className="px-4 py-2 bg-cyan/10 text-cyan border border-cyan/30 rounded-lg hover:bg-cyan hover:text-background hover:shadow-[0_0_20px_rgba(0,255,255,0.5)] transition-all font-bold font-mono text-xs flex items-center gap-2 uppercase tracking-wider shadow-[0_0_10px_rgba(0,255,255,0.2)]">
          <Bot size={16} />
          Deploy_New_Agent
        </button>
      </header>

      <div className="flex-1 overflow-y-auto min-h-0 scrollbar-thin pr-2 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {config.agents.map((agent: any, i: number) => (
            <motion.div
              key={agent.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              onClick={() => setSelectedAgent(agent)}
              className={cn(
                "chitin-panel p-6 cursor-pointer group relative overflow-hidden liquid-hover transition-all duration-300 shadow-[inset_0_0_30px_rgba(0,0,0,0.5)]",
                agent.status === 'killed' ? "border-magenta/30 opacity-50 grayscale" : "border-cyan/20 hover:border-cyan/50"
              )}
            >
              <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.02] pointer-events-none"></div>
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity z-0">
                <Bot size={120} className={agent.status === 'killed' ? "text-magenta" : "text-cyan"} />
              </div>
              
              <div className="flex justify-between items-start mb-6 relative z-10">
                <div className={cn("p-3 rounded-xl bg-surface/50 border transition-colors shadow-lg", 
                  agent.status === 'killed' ? "border-magenta/30 text-magenta shadow-[0_0_15px_rgba(255,0,255,0.1)]" : "border-cyan/30 group-hover:border-cyan/60 text-cyan shadow-[0_0_15px_rgba(0,255,255,0.15)]"
                )}>
                  <Bot size={24} />
                </div>
                <span className={cn(
                  "px-2.5 py-1 rounded-full text-[10px] font-mono font-bold border tracking-wider uppercase shadow-sm",
                  agent.status === 'active' ? "bg-cyan/10 text-cyan border-cyan/30 shadow-[0_0_10px_rgba(0,255,255,0.2)]" : 
                  agent.status === 'killed' ? "bg-magenta/10 text-magenta border-magenta/30 shadow-[0_0_10px_rgba(255,0,255,0.2)]" :
                  "bg-surface text-text-muted border-border/50"
                )}>
                  {agent.status}
                </span>
              </div>

              <div className="relative z-10">
                <h3 className={cn("text-xl font-headline font-bold transition-all tracking-wide uppercase", 
                  agent.status === 'killed' ? "text-text-muted" : "text-text-primary group-hover:text-glow-cyan"
                )}>{agent.name}</h3>
                <div className="mt-4 space-y-3">
                  <div className="flex items-center gap-2 text-xs text-text-secondary font-mono uppercase tracking-wider">
                    <Cpu size={14} className="text-magenta" />
                    <span className="bg-surface/50 px-2 py-0.5 rounded border border-border/50 shadow-inner">{agent.model}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-text-secondary font-mono uppercase tracking-wider">
                    <Database size={14} className="text-amber-400" />
                    <span className="bg-surface/50 px-2 py-0.5 rounded border border-border/50 shadow-inner">{agent.memory}</span>
                  </div>
                  {agent.shadowMode && (
                    <div className="flex items-center gap-2 text-[10px] text-magenta font-mono font-bold bg-magenta/10 border border-magenta/30 px-2 py-1 rounded w-fit shadow-[0_0_10px_rgba(255,0,255,0.2)] uppercase tracking-widest">
                      <SplitSquareHorizontal size={14} />
                      <span>SHADOW_MODE_ACTIVE</span>
                    </div>
                  )}
                  {agent.sandbox && !agent.shadowMode && (
                    <div className="flex items-center gap-2 text-[10px] text-cyan font-mono font-bold bg-cyan/10 border border-cyan/30 px-2 py-1 rounded w-fit shadow-[0_0_10px_rgba(0,255,255,0.2)] uppercase tracking-widest">
                      <Shield size={14} />
                      <span>SANDBOX_ENABLED</span>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Slide-out Panel */}
      <AnimatePresence>
        {selectedAgent && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedAgent(null)}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-40"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 h-full w-full max-w-md bg-surface-container-high/95 backdrop-blur-2xl border-l border-cyan/30 z-50 shadow-[-20px_0_50px_rgba(0,0,0,0.8)] flex flex-col"
            >
              <div className="p-6 border-b border-cyan/20 bg-background/80 flex justify-between items-center relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan/50 to-transparent"></div>
                <div className="flex items-center gap-3 relative z-10">
                  <div className="p-2 bg-cyan/10 rounded-lg border border-cyan/30 shadow-[0_0_15px_rgba(0,255,255,0.2)]">
                    <Bot className="text-cyan" size={24} />
                  </div>
                  <div>
                    <h2 className="text-xl font-headline font-bold text-glow-cyan tracking-wide uppercase">{selectedAgent.name}</h2>
                    <p className="text-[10px] font-mono text-text-muted uppercase tracking-widest">{selectedAgent.id}</p>
                  </div>
                </div>
                <button onClick={() => setSelectedAgent(null)} className="p-2 text-text-muted hover:text-cyan hover:bg-cyan/10 rounded-lg transition-colors relative z-10">
                  <X size={20} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-8 scrollbar-thin relative">
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.02] pointer-events-none"></div>
                
                {/* Actions */}
                <div className="flex gap-3 relative z-10">
                  <button className="flex-1 py-2 bg-cyan/10 text-cyan border border-cyan/30 rounded-lg hover:bg-cyan hover:text-background hover:shadow-[0_0_15px_rgba(0,255,255,0.5)] transition-all flex items-center justify-center gap-2 text-xs font-mono font-bold uppercase tracking-wider shadow-[0_0_10px_rgba(0,255,255,0.2)]">
                    <Play size={14} /> Start
                  </button>
                  <button className="flex-1 py-2 bg-surface/50 text-text-secondary border border-border/50 rounded-lg hover:bg-surface-hover hover:text-text-primary transition-colors flex items-center justify-center gap-2 text-xs font-mono font-bold uppercase tracking-wider shadow-inner">
                    <Square size={14} /> Stop
                  </button>
                  <button className="p-2 bg-surface/50 text-text-secondary border border-border/50 rounded-lg hover:bg-surface-hover hover:text-cyan transition-colors shadow-inner">
                    <Settings2 size={18} />
                  </button>
                </div>

                {/* Config Form */}
                <div className="space-y-5 relative z-10">
                  <div>
                    <label className="block text-[10px] font-bold text-text-muted mb-1.5 uppercase tracking-wider font-mono">Model Configuration</label>
                    <select className="w-full bg-surface/50 border border-border/50 rounded-lg px-3 py-2 text-sm text-text-primary focus:outline-none focus:border-cyan/50 focus:ring-1 focus:ring-cyan/50 font-mono shadow-inner uppercase tracking-wider">
                      <option>{selectedAgent.model}</option>
                      <option>gpt-4-turbo</option>
                      <option>claude-3-opus</option>
                      <option>gemini-1.5-pro</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-text-muted mb-1.5 uppercase tracking-wider font-mono">Memory Provider</label>
                    <select className="w-full bg-surface/50 border border-border/50 rounded-lg px-3 py-2 text-sm text-text-primary focus:outline-none focus:border-cyan/50 focus:ring-1 focus:ring-cyan/50 font-mono shadow-inner uppercase tracking-wider">
                      <option>{selectedAgent.memory}</option>
                      <option>Pinecone</option>
                      <option>ChromaDB</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-text-muted mb-1.5 uppercase tracking-wider font-mono flex justify-between">
                      <span>System Prompt (SOUL.md)</span>
                      <button className="text-cyan hover:underline hover:text-glow-cyan transition-colors">Edit Full</button>
                    </label>
                    <textarea 
                      className="w-full h-32 bg-surface/50 border border-border/50 rounded-lg px-3 py-2 text-xs text-text-primary focus:outline-none focus:border-cyan/50 focus:ring-1 focus:ring-cyan/50 font-mono resize-none scrollbar-thin shadow-inner leading-relaxed"
                      defaultValue={`You are ${selectedAgent.name}, an elite AI agent operating within the OpenClaw framework. Your primary directive is...`}
                    />
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-4 rounded-lg border border-border/50 bg-surface/30 hover:bg-surface/50 transition-colors shadow-inner">
                      <div>
                        <p className="text-sm font-bold text-text-primary font-headline tracking-wide uppercase">Sandbox Mode</p>
                        <p className="text-[10px] text-text-muted mt-0.5 font-mono uppercase tracking-wider">Isolate execution environment</p>
                      </div>
                      <div className={cn("w-10 h-5 rounded-full p-0.5 cursor-pointer transition-colors shadow-inner", selectedAgent.sandbox ? "bg-cyan shadow-[0_0_10px_rgba(0,255,255,0.3)]" : "bg-surface-hover border border-border/50")}>
                        <div className={cn("w-4 h-4 rounded-full bg-white transition-transform shadow-sm", selectedAgent.sandbox ? "translate-x-5" : "translate-x-0")} />
                      </div>
                    </div>

                    <div className={cn("flex items-center justify-between p-4 rounded-lg border transition-all duration-300 shadow-inner", selectedAgent.shadowMode ? "border-magenta/50 bg-magenta/10 shadow-[inset_0_0_15px_rgba(255,0,255,0.1)]" : "border-border/50 bg-surface/30 hover:bg-surface/50")}>
                      <div>
                        <p className="text-sm font-bold text-text-primary flex items-center gap-2 font-headline tracking-wide uppercase">
                          <SplitSquareHorizontal size={14} className={selectedAgent.shadowMode ? "text-magenta" : "text-text-muted"} />
                          Shadow Mode (A/B Test)
                        </p>
                        <p className="text-[10px] text-text-muted mt-0.5 font-mono uppercase tracking-wider">Run silently alongside primary agent</p>
                      </div>
                      <div 
                        onClick={() => toggleShadowMode(selectedAgent.id)}
                        className={cn("w-10 h-5 rounded-full p-0.5 cursor-pointer transition-colors shadow-inner", selectedAgent.shadowMode ? "bg-magenta shadow-[0_0_10px_rgba(255,0,255,0.3)]" : "bg-surface-hover border border-border/50")}
                      >
                        <div className={cn("w-4 h-4 rounded-full bg-white transition-transform shadow-sm", selectedAgent.shadowMode ? "translate-x-5" : "translate-x-0")} />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Swarm Control */}
                <div className="pt-6 border-t border-border/50 relative z-10">
                  <h3 className="text-sm font-headline font-bold text-glow-cyan mb-4 flex items-center gap-2 tracking-wide uppercase">
                    <Users size={16} className="text-cyan" />
                    SUBAGENT SWARM CONTROL
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between text-[10px] font-bold text-text-secondary mb-2 font-mono uppercase tracking-wider">
                        <span>Max Concurrent Subagents</span>
                        <span className="text-cyan bg-cyan/10 px-2 py-0.5 rounded border border-cyan/30 shadow-[0_0_5px_rgba(0,255,255,0.2)]">5</span>
                      </div>
                      <input type="range" min="1" max="20" defaultValue="5" className="w-full accent-cyan h-1 bg-surface rounded-full appearance-none [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-cyan [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:shadow-[0_0_10px_rgba(0,255,255,0.8)]" />
                    </div>
                    <div className="p-3 rounded-lg bg-cyan/5 border border-cyan/20 flex items-start gap-2 shadow-inner">
                      <Zap size={14} className="text-cyan mt-0.5 shrink-0 biolume-pulse" />
                      <p className="text-xs text-cyan/80 font-mono leading-relaxed uppercase tracking-wider">Currently managing <span className="text-cyan font-bold text-glow-cyan">2</span> active subtasks in the background.</p>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="p-4 border-t border-cyan/20 bg-background/80 relative z-10">
                <button className="w-full py-3 bg-cyan/10 text-cyan border border-cyan/30 font-bold font-headline text-xs uppercase tracking-widest rounded-lg hover:bg-cyan hover:text-background transition-all shadow-[0_0_15px_rgba(0,255,255,0.2)] hover:shadow-[0_0_25px_rgba(0,255,255,0.5)]">
                  Save_Configuration
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
