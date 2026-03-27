import { motion } from 'motion/react';
import { Server, Network, Activity, Save } from 'lucide-react';
import { useStore } from '../store/useStore';
import { cn } from '../lib/utils';

export function Infrastructure() {
  const { config, isLoading } = useStore();

  if (isLoading || !config) return <div>Loading...</div>;

  return (
    <div className="space-y-8 max-w-4xl h-full flex flex-col">
      <header className="shrink-0">
        <h1 className="text-3xl font-headline font-bold tracking-tight text-glow-cyan uppercase">Infrastructure</h1>
        <p className="text-text-secondary mt-2 font-mono text-sm">Core gateway routing and diagnostic settings.</p>
      </header>

      <div className="flex-1 overflow-y-auto min-h-0 scrollbar-thin pr-2 pb-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="chitin-panel p-8 space-y-8 relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.02] pointer-events-none"></div>

          {/* Gateway Config */}
          <section className="relative z-10">
            <h2 className="text-lg font-headline font-bold uppercase tracking-wide flex items-center gap-3 mb-6 pb-4 border-b border-border/50">
              <div className="p-2 rounded-lg bg-cyan/10 border border-cyan/30 text-cyan shadow-[0_0_15px_rgba(0,240,255,0.15)]">
                <Network size={20} />
              </div>
              Gateway Configuration
            </h2>
            
            <div className="space-y-6">
              <div>
                <label className="block text-[10px] font-bold text-cyan/80 mb-3 uppercase tracking-wider font-mono">Routing_Mode</label>
                <div className="flex gap-4">
                  <label className={cn(
                    "flex-1 p-4 rounded-lg border cursor-pointer transition-all duration-300 liquid-hover relative overflow-hidden",
                    config.infrastructure.routing === 'local' ? "bg-cyan/10 border-cyan/50 shadow-[0_0_20px_rgba(0,240,255,0.15)]" : "bg-surface/50 border-border/50 hover:border-cyan/30 grayscale hover:grayscale-0"
                  )}>
                    <input type="radio" name="routing" value="local" defaultChecked={config.infrastructure.routing === 'local'} className="sr-only" />
                    <div className="font-headline font-bold uppercase tracking-wide mb-1 relative z-10">Local Loopback</div>
                    <div className="text-xs text-text-muted font-mono relative z-10">127.0.0.1:18789</div>
                    {config.infrastructure.routing === 'local' && (
                      <div className="absolute top-0 right-0 w-16 h-16 bg-cyan/20 blur-[20px] rounded-full -mr-8 -mt-8 pointer-events-none"></div>
                    )}
                  </label>
                  
                  <label className={cn(
                    "flex-1 p-4 rounded-lg border cursor-pointer transition-all duration-300 liquid-hover relative overflow-hidden",
                    config.infrastructure.routing === 'tailscale' ? "bg-cyan/10 border-cyan/50 shadow-[0_0_20px_rgba(0,240,255,0.15)]" : "bg-surface/50 border-border/50 hover:border-cyan/30 grayscale hover:grayscale-0"
                  )}>
                    <input type="radio" name="routing" value="tailscale" defaultChecked={config.infrastructure.routing === 'tailscale'} className="sr-only" />
                    <div className="font-headline font-bold uppercase tracking-wide mb-1 relative z-10">Tailscale Mesh</div>
                    <div className="text-xs text-text-muted font-mono relative z-10">openclaw-gw.ts.net</div>
                    {config.infrastructure.routing === 'tailscale' && (
                      <div className="absolute top-0 right-0 w-16 h-16 bg-cyan/20 blur-[20px] rounded-full -mr-8 -mt-8 pointer-events-none"></div>
                    )}
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-cyan/80 mb-3 uppercase tracking-wider font-mono">HTTP_Endpoints</label>
                <div className="space-y-2 font-mono text-sm">
                  <div className="flex items-center gap-4 bg-background/50 p-3 rounded-lg border border-border/50 shadow-inner group hover:border-cyan/30 transition-colors">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-cyan bg-cyan/10 px-2 py-1 rounded border border-cyan/20 w-14 text-center group-hover:shadow-[0_0_10px_rgba(0,240,255,0.2)] transition-shadow">GET</span>
                    <span className="text-text-secondary flex-1 group-hover:text-text-primary transition-colors">/api/config</span>
                  </div>
                  <div className="flex items-center gap-4 bg-background/50 p-3 rounded-lg border border-border/50 shadow-inner group hover:border-magenta/30 transition-colors">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-magenta bg-magenta/10 px-2 py-1 rounded border border-magenta/20 w-14 text-center group-hover:shadow-[0_0_10px_rgba(255,0,255,0.2)] transition-shadow">POST</span>
                    <span className="text-text-secondary flex-1 group-hover:text-text-primary transition-colors">/api/config/update</span>
                  </div>
                  <div className="flex items-center gap-4 bg-background/50 p-3 rounded-lg border border-border/50 shadow-inner group hover:border-cyan/30 transition-colors">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-cyan bg-cyan/10 px-2 py-1 rounded border border-cyan/20 w-14 text-center group-hover:shadow-[0_0_10px_rgba(0,240,255,0.2)] transition-shadow">GET</span>
                    <span className="text-text-secondary flex-1 group-hover:text-text-primary transition-colors">/api/health</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Diagnostics */}
          <section className="relative z-10">
            <h2 className="text-lg font-headline font-bold uppercase tracking-wide flex items-center gap-3 mb-6 pb-4 border-b border-border/50">
              <div className="p-2 rounded-lg bg-magenta/10 border border-magenta/30 text-magenta shadow-[0_0_15px_rgba(255,0,255,0.15)]">
                <Activity size={20} />
              </div>
              Diagnostic Triggers
            </h2>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 rounded-lg bg-surface/50 border border-border/50 shadow-inner liquid-hover transition-all duration-300">
                <div>
                  <p className="font-headline font-bold uppercase tracking-wide">Cache Tracing</p>
                  <p className="text-xs text-text-muted mt-1 font-mono">Log detailed cache hits/misses to stdout.</p>
                </div>
                <div className={cn("w-12 h-6 rounded-full p-1 cursor-pointer transition-colors shadow-inner", config.infrastructure.cacheTracing ? "bg-magenta shadow-[0_0_10px_rgba(255,0,255,0.5)]" : "bg-surface-hover border border-border")}>
                  <div className={cn("w-4 h-4 rounded-full bg-white transition-transform shadow-sm", config.infrastructure.cacheTracing ? "translate-x-6" : "translate-x-0")} />
                </div>
              </div>

              <div className="flex items-center justify-between p-4 rounded-lg bg-surface/50 border border-border/50 shadow-inner liquid-hover transition-all duration-300">
                <div>
                  <p className="font-headline font-bold uppercase tracking-wide">Payload Inspector</p>
                  <p className="text-xs text-text-muted mt-1 font-mono">Capture and store raw request/response payloads.</p>
                </div>
                <div className={cn("w-12 h-6 rounded-full p-1 cursor-pointer transition-colors shadow-inner", config.infrastructure.payloadInspector ? "bg-magenta shadow-[0_0_10px_rgba(255,0,255,0.5)]" : "bg-surface-hover border border-border")}>
                  <div className={cn("w-4 h-4 rounded-full bg-white transition-transform shadow-sm", config.infrastructure.payloadInspector ? "translate-x-6" : "translate-x-0")} />
                </div>
              </div>
            </div>
          </section>

          <div className="pt-6 flex justify-end relative z-10">
            <button className="px-6 py-3 bg-cyan/10 text-cyan border border-cyan/30 font-headline font-bold uppercase tracking-wider rounded-lg hover:bg-cyan hover:text-background transition-all duration-300 shadow-[0_0_15px_rgba(0,240,255,0.2)] hover:shadow-[0_0_25px_rgba(0,240,255,0.5)] flex items-center gap-2 group">
              <Save size={18} className="group-hover:animate-pulse" />
              Apply_Changes
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
