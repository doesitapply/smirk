import { motion } from 'motion/react';
import { MessageCircle, Phone, Radio, Settings, Volume2, Zap } from 'lucide-react';
import { useStore } from '../store/useStore';
import { cn } from '../lib/utils';

export function Comms() {
  const { config, isLoading } = useStore();

  if (isLoading || !config) return <div>Loading...</div>;

  const platforms = [
    { id: 'discord', name: 'Discord', icon: MessageCircle, color: '#5865F2' },
    { id: 'slack', name: 'Slack', icon: MessageCircle, color: '#E01E5A' },
    { id: 'telegram', name: 'Telegram', icon: MessageCircle, color: '#229ED9' },
    { id: 'whatsapp', name: 'WhatsApp', icon: MessageCircle, color: '#25D366' },
  ];

  return (
    <div className="space-y-8 h-full flex flex-col">
      <header className="shrink-0">
        <h1 className="text-3xl font-headline font-bold tracking-tight text-glow-amber uppercase">Comms Array</h1>
        <p className="text-text-secondary mt-2 font-mono text-sm">Manage messaging channels and voice operations.</p>
      </header>

      <div className="flex-1 overflow-y-auto min-h-0 scrollbar-thin pr-2 pb-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Messaging Platforms */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="chitin-panel p-6 space-y-6 relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.02] pointer-events-none"></div>
            
            <div className="flex items-center gap-3 border-b border-border/50 pb-4 relative z-10">
              <div className="p-2 rounded-lg bg-amber/10 border border-amber/30 text-amber shadow-[0_0_15px_rgba(255,176,0,0.15)]">
                <Radio size={24} />
              </div>
              <h2 className="text-xl font-headline font-bold uppercase tracking-wide">Messaging Platforms</h2>
            </div>

            <div className="space-y-4 relative z-10">
              {platforms.map((platform) => {
                const data = config.comms[platform.id as keyof typeof config.comms] as any;
                return (
                  <div key={platform.id} className={cn(
                    "p-4 rounded-lg border transition-all duration-300 liquid-hover",
                    data?.enabled ? "bg-surface/80 border-amber/30 shadow-[0_0_15px_rgba(255,176,0,0.1)]" : "bg-background border-border/50 opacity-70 grayscale hover:grayscale-0"
                  )}>
                    <div className="flex justify-between items-center mb-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-md bg-surface border border-border/50 shadow-inner">
                          <platform.icon size={20} style={{ color: data?.enabled ? platform.color : '#a1a1aa' }} />
                        </div>
                        <span className="font-headline font-bold tracking-wide">{platform.name}</span>
                      </div>
                      <div className={cn("w-10 h-5 rounded-full p-0.5 cursor-pointer transition-colors shadow-inner", data?.enabled ? "bg-amber shadow-[0_0_10px_rgba(255,176,0,0.5)]" : "bg-surface-hover border border-border")}>
                        <div className={cn("w-4 h-4 rounded-full bg-white transition-transform shadow-sm", data?.enabled ? "translate-x-5" : "translate-x-0")} />
                      </div>
                    </div>
                    
                    {data?.enabled && (
                      <div className="space-y-3 mt-4 pt-4 border-t border-border/50">
                        <div>
                          <label className="block text-[10px] text-text-muted mb-1 font-mono uppercase tracking-wider">Bot_Token</label>
                          <input 
                            type="password" 
                            defaultValue={data.botToken}
                            className="w-full bg-background/50 border border-border/50 rounded px-3 py-1.5 text-sm focus:outline-none focus:border-amber/50 focus:ring-1 focus:ring-amber/50 font-mono shadow-inner transition-all"
                          />
                        </div>
                        <div className="flex justify-end">
                          <button className="text-[10px] text-amber hover:text-amber/80 flex items-center gap-1 font-mono uppercase tracking-wider transition-colors hover:shadow-[0_0_10px_rgba(255,176,0,0.2)] px-2 py-1 rounded">
                            <Settings size={12} /> Advanced_Policies
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </motion.div>

          {/* Voice Operations */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="chitin-panel p-6 space-y-6 border-amber/50 shadow-[0_0_30px_rgba(255,176,0,0.1)] relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.02] pointer-events-none"></div>
            
            <div className="flex items-center justify-between border-b border-border/50 pb-4 relative z-10">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-amber/10 border border-amber/30 text-amber shadow-[0_0_15px_rgba(255,176,0,0.15)]">
                  <Phone size={24} />
                </div>
                <h2 className="text-xl font-headline font-bold uppercase tracking-wide">Voice Operations</h2>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber/10 border border-amber/30 text-amber text-[10px] font-mono font-bold uppercase tracking-wider animate-pulse shadow-[0_0_10px_rgba(255,176,0,0.3)]">
                <Volume2 size={12} />
                LIVE_FEED
              </div>
            </div>

            <div className="space-y-5 relative z-10">
              <div className="p-4 rounded-lg bg-surface/50 border border-border/50 shadow-inner">
                <label className="block text-[10px] font-bold text-amber/80 mb-2 uppercase tracking-wider font-mono">Twilio_Webhook_Mapping</label>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    defaultValue={config.comms.voice.twilioWebhook}
                    className="flex-1 bg-background/50 border border-border/50 rounded-lg px-3 py-2 text-sm text-text-primary focus:outline-none focus:border-amber/50 focus:ring-1 focus:ring-amber/50 font-mono shadow-inner transition-all"
                  />
                  <button className="px-4 py-2 bg-surface border border-border/50 rounded-lg hover:bg-amber/10 hover:border-amber/30 hover:text-amber text-sm font-mono uppercase tracking-wider transition-all shadow-sm">Test</button>
                </div>
              </div>

              <div className="p-4 rounded-lg bg-surface/50 border border-border/50 shadow-inner">
                <label className="block text-[10px] font-bold text-amber/80 mb-2 uppercase tracking-wider font-mono">Streaming_Model</label>
                <select className="w-full bg-background/50 border border-border/50 rounded-lg px-3 py-2 text-sm text-text-primary focus:outline-none focus:border-amber/50 focus:ring-1 focus:ring-amber/50 font-mono shadow-inner transition-all appearance-none">
                  <option>{config.comms.voice.model}</option>
                  <option>gemini-1.5-flash-audio</option>
                  <option>custom-webrtc-pipeline</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-lg bg-surface/50 border border-border/50 shadow-inner">
                  <label className="block text-[10px] font-bold text-amber/80 mb-2 uppercase tracking-wider font-mono">VAD_Threshold</label>
                  <input 
                    type="number" 
                    step="0.1"
                    defaultValue={config.comms.voice.vadThreshold}
                    className="w-full bg-background/50 border border-border/50 rounded-lg px-3 py-2 text-sm text-text-primary focus:outline-none focus:border-amber/50 focus:ring-1 focus:ring-amber/50 font-mono shadow-inner transition-all"
                  />
                </div>
                <div className="p-4 rounded-lg bg-surface/50 border border-border/50 shadow-inner">
                  <label className="block text-[10px] font-bold text-amber/80 mb-2 uppercase tracking-wider font-mono">Silence_Duration_(ms)</label>
                  <input 
                    type="number" 
                    defaultValue={config.comms.voice.silenceDuration}
                    className="w-full bg-background/50 border border-border/50 rounded-lg px-3 py-2 text-sm text-text-primary focus:outline-none focus:border-amber/50 focus:ring-1 focus:ring-amber/50 font-mono shadow-inner transition-all"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-border/50">
                <h3 className="text-xs font-headline font-bold uppercase tracking-wider mb-3 flex items-center gap-2">
                  <Zap size={14} className="text-amber" /> Active Streams
                </h3>
                <div className="p-4 rounded-lg bg-black/60 border border-amber/20 flex flex-col items-center justify-center h-32 shadow-inner relative overflow-hidden group">
                  <div className="absolute inset-0 bg-amber/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                  <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-20"></div>
                  <p className="text-text-muted text-xs font-mono uppercase tracking-widest relative z-10">No_Active_Calls_Detected</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
