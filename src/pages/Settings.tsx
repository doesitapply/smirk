import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Key, ShieldAlert, Activity, Trash2, PowerOff, Database, Github, MessageSquare, Cpu, AlertTriangle, CheckCircle, XCircle, Zap } from 'lucide-react';
import { useStore, Connector } from '../store/useStore';
import { playClunk, playThump } from '../lib/audio';
import { cn } from '../lib/utils';

const STATUS_COLORS = {
  healthy: 'text-cyan border-cyan/30 bg-cyan/10 shadow-[0_0_10px_rgba(0,255,255,0.2)]',
  degraded: 'text-amber-400 border-amber-400/30 bg-amber-400/10 shadow-[0_0_10px_rgba(251,191,36,0.2)]',
  offline: 'text-magenta border-magenta/30 bg-magenta/10 shadow-[0_0_10px_rgba(255,0,255,0.2)]',
  unconfigured: 'text-text-muted border-border/50 bg-surface/50',
};

const PROVIDER_ICONS: Record<string, any> = {
  'Twilio': <MessageSquare size={20} />,
  'Railway': <Activity size={20} />,
  'GitHub': <Github size={20} />,
  'PostgreSQL': <Database size={20} />,
  'OpenAI': <Cpu size={20} />,
};

export function Settings() {
  const { connectors, fetchConnectors, revokeConnector } = useStore();
  const [revokingId, setRevokingId] = useState<string | null>(null);

  useEffect(() => {
    fetchConnectors();
  }, [fetchConnectors]);

  const handleRevoke = (id: string) => {
    if (revokingId === id) {
      playClunk();
      revokeConnector(id);
      setRevokingId(null);
    } else {
      playThump();
      setRevokingId(id);
    }
  };

  return (
    <div className="h-full flex flex-col space-y-6">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end shrink-0 gap-4 md:gap-0">
        <div>
          <h1 className="text-2xl md:text-3xl font-headline font-bold tracking-tight text-glow-cyan flex items-center gap-3 uppercase">
            <Key className="text-cyan" size={28} />
            SECRETS & CONNECTORS
          </h1>
          <p className="text-sm md:text-base text-text-secondary mt-2 font-mono">Engine Room: Scope Viewer & Kill Switches.</p>
        </div>
        <div className="flex gap-3 w-full md:w-auto">
          <div className="w-full md:w-auto px-4 py-2 chitin-panel rounded-lg text-sm text-text-secondary flex items-center justify-center md:justify-start gap-2 font-mono shadow-[inset_0_0_20px_rgba(0,0,0,0.5)] border border-border/50">
            <Activity size={16} className="text-cyan biolume-pulse" />
            <span className="text-cyan font-bold">{connectors.filter(c => c.status === 'healthy').length}</span> / {connectors.length} HEALTHY
          </div>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto min-h-0 scrollbar-thin pr-2 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {connectors.map((connector, i) => (
            <motion.div
              key={connector.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className={cn(
                "chitin-panel flex flex-col overflow-hidden transition-all duration-300 liquid-hover border border-border/50 shadow-[inset_0_0_30px_rgba(0,0,0,0.5)]",
                connector.status === 'unconfigured' && "opacity-60 grayscale"
              )}
            >
              {/* Card Header */}
              <div className="p-4 border-b border-border/50 bg-surface/30 flex justify-between items-start relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan/20 to-transparent opacity-50"></div>
                <div className="flex items-center gap-3 relative z-10">
                  <div className={cn(
                    "w-10 h-10 rounded-lg flex items-center justify-center border",
                    connector.status === 'healthy' ? "border-cyan/30 text-cyan bg-cyan/10 shadow-[0_0_15px_rgba(0,255,255,0.15)]" :
                    connector.status === 'degraded' ? "border-amber-400/30 text-amber-400 bg-amber-400/10 shadow-[0_0_15px_rgba(251,191,36,0.15)]" :
                    connector.status === 'offline' ? "border-magenta/30 text-magenta bg-magenta/10 shadow-[0_0_15px_rgba(255,0,255,0.15)]" :
                    "border-border/50 text-text-muted bg-surface/50"
                  )}>
                    {PROVIDER_ICONS[connector.provider] || <Key size={20} />}
                  </div>
                  <div>
                    <h3 className="text-base font-headline font-bold text-text-primary tracking-wide uppercase">{connector.provider}</h3>
                    <p className="text-xs text-text-secondary font-mono uppercase tracking-wider">{connector.name}</p>
                  </div>
                </div>
                <div className={cn("text-[10px] font-mono font-bold uppercase px-2 py-1 rounded border flex items-center gap-1 relative z-10", STATUS_COLORS[connector.status])}>
                  {connector.status === 'healthy' && <CheckCircle size={10} />}
                  {connector.status === 'degraded' && <AlertTriangle size={10} />}
                  {connector.status === 'offline' && <XCircle size={10} />}
                  {connector.status}
                </div>
              </div>

              {/* Card Body */}
              <div className="p-4 flex-1 flex flex-col gap-4 relative">
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.02] pointer-events-none"></div>
                
                {/* Key & Health */}
                <div className="flex justify-between items-start relative z-10">
                  <div>
                    <div className="text-[10px] font-bold text-text-muted uppercase tracking-wider mb-1 font-mono">Masked Key</div>
                    <div className="font-mono text-sm text-cyan bg-surface/50 px-2 py-1 rounded border border-cyan/20 shadow-[inset_0_0_10px_rgba(0,255,255,0.05)] tracking-widest">
                      {connector.status === 'unconfigured' ? 'NOT_CONFIGURED' : connector.maskedKey}
                    </div>
                  </div>
                  {connector.isGodKey && connector.status !== 'unconfigured' && (
                    <div className="flex items-center gap-1 text-[10px] font-bold text-magenta bg-magenta/10 border border-magenta/30 px-2 py-1 rounded animate-pulse font-mono shadow-[0_0_10px_rgba(255,0,255,0.2)] uppercase tracking-wider">
                      <ShieldAlert size={12} /> GOD_KEY
                    </div>
                  )}
                </div>

                {/* Scopes (Least-Privilege Audit) */}
                <div className="relative z-10">
                  <div className="text-[10px] font-bold text-text-muted uppercase tracking-wider mb-2 font-mono">Granted Scopes</div>
                  <div className="flex flex-wrap gap-2">
                    {connector.scopes.length > 0 ? (
                      connector.scopes.map(scope => (
                         <span key={scope} className="text-[10px] font-mono text-cyan bg-cyan/10 border border-cyan/20 px-2 py-0.5 rounded shadow-[0_0_5px_rgba(0,255,255,0.1)] uppercase tracking-wider">
                          {scope}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-text-muted italic font-mono uppercase tracking-wider">No scopes defined</span>
                    )}
                  </div>
                </div>

                {/* Usage Stats */}
                {connector.usage && connector.status !== 'unconfigured' && (
                  <div className="relative z-10 mt-auto pt-4">
                    <div className="flex justify-between text-[10px] mb-1">
                      <span className="text-text-muted uppercase tracking-wider font-bold font-mono">Usage</span>
                      <span className="text-text-secondary font-mono uppercase tracking-wider">{connector.usage.current} / {connector.usage.limit} {connector.usage.unit}</span>
                    </div>
                    <div className="w-full h-1.5 bg-surface rounded-full overflow-hidden border border-border/50 shadow-inner">
                      <div 
                        className={cn(
                          "h-full rounded-full relative",
                          (connector.usage.current / connector.usage.limit) > 0.9 ? "bg-magenta shadow-[0_0_10px_rgba(255,0,255,0.5)]" :
                          (connector.usage.current / connector.usage.limit) > 0.7 ? "bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.5)]" : "bg-cyan shadow-[0_0_10px_rgba(0,255,255,0.5)]"
                        )}
                        style={{ width: `${Math.min(100, (connector.usage.current / connector.usage.limit) * 100)}%` }}
                      >
                        <div className="absolute inset-0 bg-white/20 w-full h-full animate-[shimmer_2s_infinite]"></div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Card Footer (Kill Switch) */}
              <div className="p-3 border-t border-border/50 bg-surface/50 flex justify-between items-center relative z-10">
                <div className="text-[10px] font-mono text-text-muted flex items-center gap-1 uppercase tracking-wider">
                  <Zap size={10} className={cn(connector.status === 'healthy' ? "text-cyan" : "text-text-muted")} /> 
                  Ping: {connector.status === 'unconfigured' ? 'NEVER' : new Date(connector.lastPing).toLocaleTimeString()}
                </div>
                
                {connector.status !== 'unconfigured' && (
                  <button
                    onClick={() => handleRevoke(connector.id)}
                    className={cn(
                      "text-[10px] font-bold font-mono px-3 py-1.5 rounded transition-all flex items-center gap-1.5 uppercase tracking-wider",
                      revokingId === connector.id 
                        ? "bg-magenta text-white shadow-[0_0_15px_rgba(255,0,255,0.4)] border border-magenta" 
                        : "bg-surface/50 border border-magenta/30 text-magenta hover:bg-magenta/10 hover:shadow-[0_0_10px_rgba(255,0,255,0.2)]"
                    )}
                  >
                    {revokingId === connector.id ? (
                      <><Trash2 size={12} /> Confirm_Revoke</>
                    ) : (
                      <><PowerOff size={12} /> Revoke_Access</>
                    )}
                  </button>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
