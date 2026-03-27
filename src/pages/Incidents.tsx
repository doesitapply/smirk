import { motion } from 'motion/react';
import { AlertOctagon, Clock, ShieldAlert, Activity, CheckCircle, Terminal, Search, Filter } from 'lucide-react';
import { useState } from 'react';
import { cn } from '../lib/utils';

// Mock Data
const INCIDENTS = [
  {
    id: 'inc-1',
    title: 'Unauthorized Command Execution Attempt',
    severity: 'critical',
    status: 'resolved',
    timestamp: '2026-03-26T18:45:00Z',
    agent: 'agent-alpha',
    description: 'Agent attempted to run `rm -rf /` in the sandbox environment. Command was intercepted and blocked by the policy engine.',
    resolution: 'Agent session terminated. Policy rules verified.',
    duration: '2 mins'
  },
  {
    id: 'inc-2',
    title: 'Twilio API Rate Limit Exceeded',
    severity: 'warning',
    status: 'active',
    timestamp: '2026-03-26T19:10:00Z',
    agent: 'comms-bot-1',
    description: 'Agent exceeded the allowed 100 SMS/min threshold. Subsequent messages are being queued.',
    resolution: null,
    duration: 'Ongoing'
  },
  {
    id: 'inc-3',
    title: 'Database Connection Timeout',
    severity: 'elevated',
    status: 'resolved',
    timestamp: '2026-03-26T14:20:00Z',
    agent: 'data-indexer',
    description: 'Failed to connect to the primary PostgreSQL instance for 30 seconds. Fallback to replica successful.',
    resolution: 'Primary DB restarted automatically. Connection restored.',
    duration: '45 secs'
  },
  {
    id: 'inc-4',
    title: 'High Memory Usage Detected',
    severity: 'warning',
    status: 'resolved',
    timestamp: '2026-03-25T09:00:00Z',
    agent: 'agent-beta',
    description: 'Agent process consumed > 2GB RAM during a large document processing task.',
    resolution: 'Task chunked into smaller segments. Memory usage normalized.',
    duration: '15 mins'
  }
];

export function Incidents() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'resolved'>('all');

  const filteredIncidents = INCIDENTS.filter(inc => {
    const matchesSearch = inc.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          inc.agent.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === 'all' || inc.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="h-full flex flex-col space-y-6">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end shrink-0 gap-4 md:gap-0">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-glow-cyan flex items-center gap-3">
            <AlertOctagon className="text-cyan" size={28} />
            Incident Timeline
          </h1>
          <p className="text-sm md:text-base text-text-secondary mt-2">Track, analyze, and resolve critical system and agent events.</p>
        </div>
        
        <div className="flex items-center gap-4 bg-surface/50 p-3 rounded-xl border border-border/50 backdrop-blur-md">
          <div className="flex flex-col items-end">
            <span className="text-xs font-bold uppercase text-text-muted tracking-wider">Active Incidents</span>
            <span className="text-xl font-mono font-bold text-amber-500">1</span>
          </div>
          <div className="w-px h-8 bg-border/50" />
          <div className="flex flex-col items-end">
            <span className="text-xs font-bold uppercase text-text-muted tracking-wider">MTTR (7d)</span>
            <span className="text-xl font-mono font-bold text-cyan">4.2m</span>
          </div>
        </div>
      </header>

      <div className="chitin-panel p-4 flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="relative w-full sm:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={16} />
          <input 
            type="text"
            placeholder="Search incidents by title or agent..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-surface border border-border/50 rounded-lg pl-9 pr-4 py-2 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-cyan/50 focus:ring-1 focus:ring-cyan/50 transition-all"
          />
        </div>
        
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter size={16} className="text-text-muted hidden sm:block" />
          <select 
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as any)}
            className="w-full sm:w-auto bg-surface border border-border/50 rounded-lg px-4 py-2 text-sm text-text-primary focus:outline-none focus:border-cyan/50"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="resolved">Resolved</option>
          </select>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin pb-8 relative">
        {/* Timeline vertical line */}
        <div className="absolute left-8 top-4 bottom-4 w-px bg-border/50 z-0 hidden md:block" />
        
        <div className="space-y-6 relative z-10">
          {filteredIncidents.length === 0 ? (
            <div className="p-8 text-center text-text-muted">No incidents found matching criteria.</div>
          ) : (
            filteredIncidents.map((incident, index) => (
              <motion.div 
                key={incident.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex flex-col md:flex-row gap-4 md:gap-6"
              >
                {/* Timeline Node */}
                <div className="hidden md:flex flex-col items-center shrink-0 w-16 pt-2">
                  <div className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center border-2 bg-background z-10",
                    incident.status === 'active' ? "border-amber-500 text-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.3)] animate-pulse" : "border-border text-text-muted"
                  )}>
                    {incident.status === 'active' ? <Activity size={14} /> : <CheckCircle size={14} />}
                  </div>
                  <span className="text-[10px] font-mono text-text-muted mt-2 text-center">
                    {new Date(incident.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>

                {/* Incident Card */}
                <div className={cn(
                  "flex-1 chitin-panel p-5 rounded-xl border-l-4 transition-all hover:bg-surface/40",
                  incident.severity === 'critical' ? "border-l-red-500" :
                  incident.severity === 'elevated' ? "border-l-amber-500" :
                  "border-l-cyan"
                )}>
                  <div className="flex flex-col sm:flex-row justify-between items-start gap-2 mb-3">
                    <div>
                      <h3 className="text-lg font-bold text-text-primary flex items-center gap-2">
                        {incident.severity === 'critical' && <ShieldAlert size={18} className="text-red-500" />}
                        {incident.title}
                      </h3>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="text-xs font-mono text-text-muted flex items-center gap-1">
                          <Terminal size={12} /> {incident.agent}
                        </span>
                        <span className="text-xs font-mono text-text-muted flex items-center gap-1 md:hidden">
                          <Clock size={12} /> {new Date(incident.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 shrink-0">
                      <span className={cn(
                        "text-[10px] font-bold uppercase px-2 py-0.5 rounded border",
                        incident.status === 'active' ? "text-amber-500 border-amber-500/50 bg-amber-500/10" : "text-green-500 border-green-500/50 bg-green-500/10"
                      )}>
                        {incident.status}
                      </span>
                      <span className={cn(
                        "text-[10px] font-bold uppercase px-2 py-0.5 rounded border",
                        incident.severity === 'critical' ? "text-red-500 border-red-500/50 bg-red-500/10" :
                        incident.severity === 'elevated' ? "text-amber-500 border-amber-500/50 bg-amber-500/10" :
                        "text-cyan border-cyan/50 bg-cyan/10"
                      )}>
                        {incident.severity}
                      </span>
                    </div>
                  </div>

                  <p className="text-sm text-text-secondary mb-4">{incident.description}</p>

                  <div className="bg-surface/50 rounded-lg p-3 border border-border/50">
                    <h4 className="text-xs font-bold text-text-muted uppercase tracking-wider mb-1">Resolution / Status</h4>
                    <p className={cn(
                      "text-sm font-mono",
                      incident.status === 'active' ? "text-amber-500" : "text-green-400"
                    )}>
                      {incident.resolution || 'Pending investigation...'}
                    </p>
                    <div className="mt-2 text-[10px] font-mono text-text-muted flex items-center gap-1">
                      <Clock size={10} /> Duration: {incident.duration}
                    </div>
                  </div>
                  
                  {incident.status === 'active' && (
                    <div className="mt-4 flex gap-2">
                      <button className="px-3 py-1.5 bg-cyan/10 text-cyan border border-cyan/30 rounded text-xs font-bold uppercase tracking-wider hover:bg-cyan/20 transition-colors">
                        Acknowledge
                      </button>
                      <button className="px-3 py-1.5 bg-surface text-text-secondary border border-border/50 rounded text-xs font-bold uppercase tracking-wider hover:bg-surface-hover hover:text-text-primary transition-colors">
                        View Logs
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
