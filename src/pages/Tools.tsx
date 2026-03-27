import { motion } from 'motion/react';
import { Hammer, Search, Plus, Globe, Database, Github, MessageSquare, Terminal, Activity, Settings2, Zap } from 'lucide-react';
import { useState } from 'react';
import { cn } from '../lib/utils';

// Mock Data
const TOOLS = [
  { id: 't-1', name: 'Web Scraper Pro', category: 'Extraction', status: 'active', latency: 840, successRate: 99.2, icon: Globe, description: 'Extracts structured data from any URL using headless browsers.' },
  { id: 't-2', name: 'PostgreSQL Connector', category: 'Database', status: 'active', latency: 45, successRate: 99.9, icon: Database, description: 'Direct read/write access to the primary production database.' },
  { id: 't-3', name: 'GitHub API', category: 'Integration', status: 'degraded', latency: 1250, successRate: 92.4, icon: Github, description: 'Manage PRs, read repository contents, and trigger workflows.' },
  { id: 't-4', name: 'Slack Webhook', category: 'Notification', status: 'active', latency: 120, successRate: 100, icon: MessageSquare, description: 'Send alerts and notifications to designated Slack channels.' },
  { id: 't-5', name: 'Bash Sandbox', category: 'Execution', status: 'offline', latency: 0, successRate: 0, icon: Terminal, description: 'Isolated container for executing arbitrary shell commands.' },
  { id: 't-6', name: 'Stripe Billing', category: 'Finance', status: 'active', latency: 320, successRate: 99.5, icon: Activity, description: 'Process payments, manage subscriptions, and audit revenue.' },
];

export function Tools() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');

  const categories = ['all', ...Array.from(new Set(TOOLS.map(t => t.category)))];

  const filteredTools = TOOLS.filter(tool => {
    const matchesSearch = tool.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          tool.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = filterCategory === 'all' || tool.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="h-full flex flex-col space-y-6">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end shrink-0 gap-4 md:gap-0">
        <div>
          <h1 className="text-2xl md:text-3xl font-headline font-bold tracking-tight text-glow-cyan flex items-center gap-3 uppercase">
            <Hammer className="text-cyan" size={28} />
            Tool Registry
          </h1>
          <p className="text-sm md:text-base text-text-secondary mt-2 font-mono">Manage agent capabilities, external integrations, and execution environments.</p>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-4 bg-surface/50 p-3 rounded-xl border border-border/50 backdrop-blur-md mr-2 shadow-inner">
            <div className="flex flex-col items-end">
              <span className="text-[10px] font-bold uppercase text-text-muted tracking-wider font-mono">Active Tools</span>
              <span className="text-xl font-mono font-bold text-cyan text-glow-cyan">24</span>
            </div>
            <div className="w-px h-8 bg-border/50" />
            <div className="flex flex-col items-end">
              <span className="text-[10px] font-bold uppercase text-text-muted tracking-wider font-mono">Avg Success</span>
              <span className="text-xl font-mono font-bold text-green-400 shadow-[0_0_10px_rgba(34,197,94,0.3)]">98.5%</span>
            </div>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 bg-cyan/10 text-cyan border border-cyan/30 rounded-lg font-bold uppercase tracking-wider hover:bg-cyan hover:text-background hover:shadow-[0_0_20px_rgba(0,255,255,0.5)] transition-all text-xs font-mono shadow-[0_0_10px_rgba(0,255,255,0.2)]">
            <Plus size={16} /> Add_Tool
          </button>
        </div>
      </header>

      <div className="chitin-panel p-4 flex flex-col sm:flex-row justify-between items-center gap-4 shadow-[inset_0_0_20px_rgba(0,0,0,0.5)] border border-border/50">
        <div className="relative w-full sm:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={16} />
          <input 
            type="text"
            placeholder="SEARCH_TOOLS..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-surface border border-border/50 rounded-lg pl-9 pr-4 py-2 text-sm text-text-primary placeholder:text-text-muted/50 focus:outline-none focus:border-cyan/50 focus:ring-1 focus:ring-cyan/50 transition-all font-mono uppercase tracking-wider shadow-inner"
          />
        </div>
        
        <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto pb-2 sm:pb-0 scrollbar-none">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setFilterCategory(cat)}
              className={cn(
                "px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider whitespace-nowrap transition-all border font-mono",
                filterCategory === cat 
                  ? "bg-cyan/10 text-cyan border-cyan/30 shadow-[0_0_10px_rgba(0,255,255,0.2)]" 
                  : "bg-surface text-text-secondary border-border/50 hover:bg-surface-hover hover:text-text-primary"
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin pb-8 pr-2">
        {filteredTools.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center justify-center border-2 border-dashed border-border/50 rounded-xl bg-surface/20">
            <Hammer size={48} className="text-text-muted mb-4 opacity-20" />
            <p className="text-text-secondary font-mono uppercase tracking-wider">No tools found matching criteria.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredTools.map((tool, index) => (
              <motion.div
                key={tool.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="chitin-panel p-6 rounded-xl border border-border/50 hover:border-cyan/40 transition-all group flex flex-col relative overflow-hidden liquid-hover shadow-[inset_0_0_30px_rgba(0,0,0,0.5)]"
              >
                {/* Background texture */}
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.02] pointer-events-none"></div>
                
                <div className="flex justify-between items-start mb-4 relative z-10">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-surface/50 flex items-center justify-center border border-border/50 group-hover:border-cyan/30 group-hover:text-cyan transition-colors shadow-inner">
                      <tool.icon size={20} />
                    </div>
                    <div>
                      <h3 className="font-headline font-bold text-text-primary group-hover:text-glow-cyan transition-all tracking-wide uppercase">{tool.name}</h3>
                      <span className="text-[10px] font-mono text-text-muted uppercase tracking-wider">{tool.category}</span>
                    </div>
                  </div>
                  <div className={cn(
                    "flex items-center gap-1.5 px-2 py-1 rounded border text-[10px] font-bold uppercase tracking-wider font-mono shadow-sm",
                    tool.status === 'active' ? "bg-green-500/10 text-green-400 border-green-500/30 shadow-[0_0_10px_rgba(34,197,94,0.2)]" :
                    tool.status === 'degraded' ? "bg-amber-500/10 text-amber-500 border-amber-500/30 shadow-[0_0_10px_rgba(245,158,11,0.2)]" :
                    "bg-magenta/10 text-magenta border-magenta/30 shadow-[0_0_10px_rgba(255,0,255,0.2)]"
                  )}>
                    {tool.status === 'active' && <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />}
                    {tool.status === 'degraded' && <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />}
                    {tool.status === 'offline' && <span className="w-1.5 h-1.5 rounded-full bg-magenta" />}
                    {tool.status}
                  </div>
                </div>

                <p className="text-xs text-text-secondary mb-6 flex-1 relative z-10 font-mono leading-relaxed">{tool.description}</p>

                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border/50 relative z-10">
                  <div>
                    <span className="block text-[10px] font-bold uppercase text-text-muted tracking-wider mb-1 font-mono">Avg Latency</span>
                    <span className={cn(
                      "text-sm font-mono flex items-center gap-1",
                      tool.status === 'offline' ? "text-text-muted" :
                      tool.latency > 1000 ? "text-amber-500" : "text-cyan"
                    )}>
                      {tool.status === 'offline' ? '--' : `${tool.latency}ms`}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold uppercase text-text-muted tracking-wider mb-1 font-mono">Success Rate</span>
                    <span className={cn(
                      "text-sm font-mono flex items-center gap-1",
                      tool.status === 'offline' ? "text-text-muted" :
                      tool.successRate < 95 ? "text-amber-500" : "text-green-400"
                    )}>
                      {tool.status === 'offline' ? '--' : `${tool.successRate}%`}
                    </span>
                  </div>
                </div>

                {/* Hover Actions */}
                <div className="absolute bottom-0 left-0 right-0 p-4 bg-surface-container-high/95 backdrop-blur-md border-t border-cyan/30 translate-y-full group-hover:translate-y-0 transition-transform flex gap-2 z-20 shadow-[0_-10px_20px_rgba(0,0,0,0.5)]">
                  <button className="flex-1 flex items-center justify-center gap-2 py-2 bg-cyan/10 text-cyan border border-cyan/30 rounded-lg text-[10px] font-bold uppercase tracking-wider hover:bg-cyan hover:text-background hover:shadow-[0_0_15px_rgba(0,255,255,0.5)] transition-all font-mono">
                    <Settings2 size={14} /> Configure
                  </button>
                  <button className="flex-1 flex items-center justify-center gap-2 py-2 bg-surface/50 text-text-secondary border border-border/50 rounded-lg text-[10px] font-bold uppercase tracking-wider hover:bg-surface-hover hover:text-text-primary transition-colors font-mono shadow-inner">
                    <Zap size={14} /> Test
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
