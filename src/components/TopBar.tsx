import { Activity, Server, ShieldAlert, Skull, FolderSync } from 'lucide-react';
import { useStore } from '../store/useStore';
import { cn } from '../lib/utils';
import { useEffect, useRef } from 'react';
import { playStatic } from '../lib/audio';

export function TopBar() {
  const { isGatewayOnline, systemHealth, fetchStatus, nukeAllProcesses, ghostConflicts, toggleGhostModal } = useStore();
  const prevLatencyRef = useRef<boolean>(false);

  useEffect(() => {
    fetchStatus();
    const interval = setInterval(fetchStatus, 5000);
    return () => clearInterval(interval);
  }, [fetchStatus]);

  const handleNuke = () => {
    if (window.confirm("CRITICAL WARNING: This will send SIGKILL to all active agents and processes. Proceed?")) {
      nukeAllProcesses();
    }
  };

  const ttftLatency = systemHealth.latency?.ttft || [];
  const currentTtft = ttftLatency[ttftLatency.length - 1] || 0;
  const isHighLatency = currentTtft > 300;

  useEffect(() => {
    if (isHighLatency && !prevLatencyRef.current) {
      playStatic();
    }
    prevLatencyRef.current = isHighLatency;
  }, [isHighLatency]);

  return (
    <header className="h-auto min-h-16 py-2 md:py-0 border-b border-primary/10 bg-background/60 backdrop-blur-2xl flex flex-col md:flex-row items-center justify-between px-4 md:px-8 relative z-10 gap-4 md:gap-0 shadow-[0_4px_30px_rgba(0,0,0,0.8)]">
      <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-start">
        <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-surface-container rounded-full border border-primary/20 biolume-pulse">
          <div className={cn(
            "w-2 h-2 rounded-full",
            isGatewayOnline ? "bg-primary shadow-[0_0_8px_rgba(0,240,255,0.8)]" : "bg-error shadow-[0_0_8px_rgba(255,82,82,0.8)]"
          )} />
          <span className="text-[10px] md:text-xs font-mono text-primary uppercase tracking-widest">
            {isGatewayOnline ? 'Abyssal Core' : 'Offline'}
          </span>
        </div>
        
        <div className="hidden md:block h-4 w-px bg-border/50" />
        
        <div className="flex items-center gap-2 text-[10px] md:text-xs font-mono text-text-muted">
          <Server size={14} />
          <span className="hidden sm:inline">127.0.0.1:18789</span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center md:justify-end gap-3 md:gap-6 w-full md:w-auto">
        {/* Ghost Folder Alert */}
        {ghostConflicts.length > 0 && (
          <button 
            onClick={toggleGhostModal}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber/10 border border-amber/30 text-amber hover:bg-amber/20 transition-all group"
          >
            <FolderSync size={16} className="group-hover:animate-spin" />
            <span className="text-[10px] md:text-xs font-bold uppercase tracking-wider">Ghost Folder ({ghostConflicts.length})</span>
          </button>
        )}

        {/* Latency Visualizer */}
        {ttftLatency.length > 0 && (
          <div className={cn(
            "hidden sm:flex items-center gap-3 px-3 py-1.5 rounded-lg border transition-colors",
            isHighLatency ? "bg-error/10 border-error/50 shadow-[0_0_10px_rgba(255,82,82,0.2)]" : "bg-surface-container border-primary/20"
          )}>
            <div className="flex flex-col items-end">
              <span className="text-[10px] uppercase font-mono text-text-muted leading-none mb-1">TTFT</span>
              <span className={cn("text-xs font-mono font-bold leading-none", isHighLatency ? "text-error" : "text-primary")}>
                {currentTtft}ms
              </span>
            </div>
            <div className="flex items-end gap-[1px] h-6">
              {ttftLatency.slice(-20).map((val, i) => {
                const height = Math.max(10, Math.min(100, (val / 500) * 100));
                return (
                  <div 
                    key={i} 
                    className={cn("w-1 rounded-t-sm", val > 300 ? "bg-error" : "bg-primary/50")}
                    style={{ height: `${height}%` }}
                  />
                );
              })}
            </div>
          </div>
        )}

        <div className="hidden sm:flex items-center gap-2 text-xs md:text-sm text-text-secondary">
          <Activity size={16} className="text-primary" />
          <span className="font-mono text-xs">Uptime: {Math.floor(systemHealth.uptime / 60)}m</span>
        </div>

        <button 
          onClick={handleNuke}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-error/10 border border-error/30 text-error hover:bg-error/20 hover:border-error/50 hover:shadow-[0_0_15px_rgba(255,82,82,0.3)] transition-all"
        >
          <Skull size={16} />
          <span className="text-[10px] md:text-xs font-bold uppercase tracking-widest font-headline">Nuke All</span>
        </button>
      </div>
    </header>
  );
}
