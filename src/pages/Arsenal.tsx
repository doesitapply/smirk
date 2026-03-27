import { useState } from 'react';
import { motion } from 'motion/react';
import { Search, Wrench, Image as ImageIcon, Mic, Globe, Code, Key, Zap } from 'lucide-react';
import { useStore } from '../store/useStore';
import { cn } from '../lib/utils';

const categoryIcons: Record<string, any> = {
  'Voice & Media': Mic,
  'Integrations': Globe,
  'LLM Tasks': Code,
  'Core Platform': Wrench
};

export function Arsenal() {
  const { config, isLoading, updateConfig, activeContext, setActiveContext } = useStore();
  const [search, setSearch] = useState('');

  if (isLoading || !config) return <div>Loading...</div>;

  const filteredSkills = config.skills.filter((s: any) => 
    s.name.toLowerCase().includes(search.toLowerCase()) || 
    s.category.toLowerCase().includes(search.toLowerCase())
  );

  const toggleSkill = (id: string) => {
    const newSkills = config.skills.map((s: any) => 
      s.id === id ? { ...s, enabled: !s.enabled } : s
    );
    updateConfig({ skills: newSkills });
  };

  const isSkillActiveInContext = (skill: any) => {
    if (!activeContext || activeContext === 'general') return false;
    return skill.heuristic?.toLowerCase().includes(activeContext.toLowerCase());
  };

  return (
    <div className="space-y-8 h-full flex flex-col">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 shrink-0">
        <div>
          <h1 className="text-3xl font-headline font-bold tracking-tight text-glow-magenta uppercase">Arsenal</h1>
          <p className="text-text-secondary mt-2 font-mono text-sm">Marketplace of installed skills and tools.</p>
        </div>
        
        <div className="flex flex-col md:flex-row gap-4 w-full md:w-auto">
          <div className="relative w-full md:w-64">
            <select 
              value={activeContext}
              onChange={(e) => setActiveContext(e.target.value)}
              className="w-full bg-surface/50 border border-border rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-magenta/50 focus:ring-1 focus:ring-magenta/50 transition-all font-mono appearance-none shadow-inner"
            >
              <option value="general">CONTEXT: GENERAL</option>
              <option value="legal">CONTEXT: LEGAL_AUDIT</option>
              <option value="visual">CONTEXT: VISUAL_REQUEST</option>
              <option value="audio">CONTEXT: AUDIO_INPUT</option>
            </select>
          </div>
          <div className="relative w-full md:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={18} />
            <input 
              type="text" 
              placeholder="Search skills..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-surface/50 border border-border rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-magenta/50 focus:ring-1 focus:ring-magenta/50 transition-all font-mono shadow-inner"
            />
          </div>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto min-h-0 scrollbar-thin pr-2 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredSkills.map((skill: any, i: number) => {
            const Icon = categoryIcons[skill.category] || Wrench;
            const isActive = isSkillActiveInContext(skill);
            
            return (
              <motion.div
                key={skill.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
                className={cn(
                  "chitin-panel p-5 relative overflow-hidden group flex flex-col h-full liquid-hover transition-all duration-300",
                  skill.enabled ? (isActive ? "border-magenta/50 shadow-[0_0_30px_rgba(255,0,255,0.2)]" : "border-border hover:border-magenta/30") : "border-border opacity-70 grayscale hover:grayscale-0"
                )}
              >
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.02] pointer-events-none"></div>
                
                {isActive && (
                  <div className="absolute top-0 right-0 p-2 z-20">
                    <span className="flex items-center gap-1 text-[10px] uppercase font-bold text-magenta bg-magenta/10 px-2 py-1 rounded-full border border-magenta/30 animate-pulse shadow-[0_0_10px_rgba(255,0,255,0.3)] font-mono tracking-wider">
                      <Zap size={10} /> ACTIVE_INTENT
                    </span>
                  </div>
                )}

                <div className="flex justify-between items-start mb-4 relative z-10">
                  <div className={cn(
                    "p-2.5 rounded-lg border transition-colors shadow-lg",
                    skill.enabled ? "bg-magenta/10 border-magenta/30 text-magenta shadow-[0_0_15px_rgba(255,0,255,0.15)]" : "bg-surface border-border text-text-muted"
                  )}>
                    <Icon size={20} />
                  </div>
                  
                  {/* Toggle Switch */}
                  <div 
                    onClick={() => toggleSkill(skill.id)}
                    className={cn(
                      "w-10 h-5 rounded-full p-0.5 cursor-pointer transition-colors mt-1 shadow-inner", 
                      skill.enabled ? "bg-magenta shadow-[0_0_10px_rgba(255,0,255,0.5)]" : "bg-surface-hover border border-border"
                    )}
                  >
                    <div className={cn(
                      "w-4 h-4 rounded-full bg-white transition-transform shadow-sm", 
                      skill.enabled ? "translate-x-5" : "translate-x-0"
                    )} />
                  </div>
                </div>

                <div className="flex-1 relative z-10">
                  <h3 className={cn("font-headline font-bold text-lg transition-colors tracking-wide", skill.enabled ? "text-text-primary group-hover:text-glow-magenta" : "text-text-secondary")}>
                    {skill.name}
                  </h3>
                  <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-text-muted mt-1">{skill.category}</p>
                  
                  {skill.heuristic && (
                    <div className="mt-4 p-3 rounded-lg bg-surface/50 border border-border/50 shadow-inner">
                      <p className="text-[10px] uppercase text-magenta/80 font-bold mb-1 font-mono tracking-wider">Heuristic_Requirement</p>
                      <p className="text-xs text-text-secondary font-mono leading-relaxed">{skill.heuristic}</p>
                    </div>
                  )}
                </div>

                <div className="mt-6 pt-4 border-t border-border/50 flex justify-between items-center relative z-10">
                  <span className="text-[10px] text-text-muted font-mono uppercase tracking-wider">{skill.id}</span>
                  <button className="p-1.5 rounded hover:bg-magenta/10 text-text-secondary hover:text-magenta transition-colors group/btn relative border border-transparent hover:border-magenta/30 hover:shadow-[0_0_10px_rgba(255,0,255,0.2)]">
                    <Key size={16} />
                    <span className="absolute -top-8 left-1/2 -translate-x-1/2 bg-surface border border-magenta/30 text-magenta text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-1 rounded opacity-0 group-hover/btn:opacity-100 transition-opacity whitespace-nowrap pointer-events-none shadow-[0_0_10px_rgba(255,0,255,0.2)]">
                      Config_API_Key
                    </span>
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
