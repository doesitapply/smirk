import { motion } from 'motion/react';
import { Database, Activity, Server, Search, RefreshCw, AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import { useState } from 'react';
import { cn } from '../lib/utils';

// Mock Data
const INDEXES = [
  { id: 'idx-1', name: 'legal-docs-v2', dimension: 1536, count: 124500, status: 'healthy', lastSync: '10 mins ago', latency: 45 },
  { id: 'idx-2', name: 'codebase-main', dimension: 1536, count: 850000, status: 'syncing', lastSync: 'In progress', latency: 120 },
  { id: 'idx-3', name: 'customer-support-kb', dimension: 768, count: 45000, status: 'healthy', lastSync: '1 hour ago', latency: 30 },
  { id: 'idx-4', name: 'slack-archive', dimension: 1536, count: 2100000, status: 'degraded', lastSync: '2 days ago', latency: 450 },
];

const RECENT_QUERIES = [
  { id: 'q-1', query: 'indemnification clause examples', index: 'legal-docs-v2', latency: 42, results: 15, time: '2 mins ago' },
  { id: 'q-2', query: 'auth middleware implementation', index: 'codebase-main', latency: 115, results: 5, time: '5 mins ago' },
  { id: 'q-3', query: 'how to reset password', index: 'customer-support-kb', latency: 28, results: 3, time: '12 mins ago' },
  { id: 'q-4', query: 'Q3 roadmap discussion', index: 'slack-archive', latency: 410, results: 0, time: '1 hour ago' },
];

export function Embeddings() {
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <div className="h-full flex flex-col space-y-6">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end shrink-0 gap-4 md:gap-0">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-glow-cyan flex items-center gap-3">
            <Database className="text-cyan" size={28} />
            Vector Indices
          </h1>
          <p className="text-sm md:text-base text-text-secondary mt-2">Monitor embedding health, sync status, and retrieval latency.</p>
        </div>
        
        <div className="flex items-center gap-4 bg-surface/50 p-3 rounded-xl border border-border/50 backdrop-blur-md">
          <div className="flex flex-col items-end">
            <span className="text-xs font-bold uppercase text-text-muted tracking-wider">Total Vectors</span>
            <span className="text-xl font-mono font-bold text-cyan">3.1M</span>
          </div>
          <div className="w-px h-8 bg-border/50" />
          <div className="flex flex-col items-end">
            <span className="text-xs font-bold uppercase text-text-muted tracking-wider">Avg Latency</span>
            <span className="text-xl font-mono font-bold text-amber-500">151ms</span>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Indexes */}
        <div className="lg:col-span-2 space-y-6">
          <div className="chitin-panel p-4 flex justify-between items-center">
            <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={16} />
              <input 
                type="text"
                placeholder="Search indices..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-surface border border-border/50 rounded-lg pl-9 pr-4 py-2 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-cyan/50 focus:ring-1 focus:ring-cyan/50 transition-all"
              />
            </div>
            <button className="flex items-center gap-2 px-4 py-2 bg-surface text-text-secondary border border-border/50 rounded-lg text-sm font-bold uppercase tracking-wider hover:bg-surface-hover hover:text-text-primary transition-colors">
              <RefreshCw size={16} /> Sync All
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {INDEXES.map((index) => (
              <div key={index.id} className="chitin-panel p-5 relative overflow-hidden group hover:border-cyan/30 transition-colors">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-bold text-text-primary flex items-center gap-2">
                      <Server size={16} className="text-cyan" /> {index.name}
                    </h3>
                    <p className="text-xs text-text-muted font-mono mt-1">{index.dimension}d • {index.count.toLocaleString()} vectors</p>
                  </div>
                  <span className={cn(
                    "text-[10px] font-bold uppercase px-2 py-0.5 rounded border flex items-center gap-1",
                    index.status === 'healthy' ? "text-green-500 border-green-500/50 bg-green-500/10" :
                    index.status === 'syncing' ? "text-cyan border-cyan/50 bg-cyan/10" :
                    "text-amber-500 border-amber-500/50 bg-amber-500/10"
                  )}>
                    {index.status === 'healthy' && <CheckCircle size={10} />}
                    {index.status === 'syncing' && <RefreshCw size={10} className="animate-spin" />}
                    {index.status === 'degraded' && <AlertTriangle size={10} />}
                    {index.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 mt-4 pt-4 border-t border-border/50">
                  <div>
                    <span className="block text-[10px] font-bold uppercase text-text-muted tracking-wider mb-1">Last Sync</span>
                    <span className="text-sm font-mono text-text-secondary">{index.lastSync}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold uppercase text-text-muted tracking-wider mb-1">Query Latency</span>
                    <span className={cn(
                      "text-sm font-mono",
                      index.latency > 300 ? "text-amber-500" : "text-cyan"
                    )}>{index.latency}ms</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Recent Queries */}
        <div className="chitin-panel flex flex-col h-[600px] lg:h-auto">
          <div className="p-4 border-b border-border/50 bg-background/50 flex justify-between items-center">
            <h3 className="font-bold text-text-secondary flex items-center gap-2">
              <Activity size={16} className="text-cyan" /> Live Query Stream
            </h3>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin">
            {RECENT_QUERIES.map((query) => (
              <div key={query.id} className="p-3 rounded-lg bg-surface/30 border border-border/50">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-xs font-mono text-text-muted">{query.time}</span>
                  <span className="text-[10px] font-bold uppercase text-text-secondary bg-surface px-1.5 py-0.5 rounded border border-border/50">
                    {query.index}
                  </span>
                </div>
                <p className="text-sm text-text-primary font-medium mb-3">"{query.query}"</p>
                <div className="flex justify-between items-center text-xs font-mono">
                  <span className={cn(
                    "flex items-center gap-1",
                    query.latency > 300 ? "text-amber-500" : "text-cyan"
                  )}>
                    <Clock size={12} /> {query.latency}ms
                  </span>
                  <span className="text-text-secondary">{query.results} results</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
