import { motion } from 'motion/react';
import { Activity, Cpu, MessageSquare, Zap, X, Bot, Terminal, BrainCircuit, LayoutGrid } from 'lucide-react';
import { useStore } from '../store/useStore';
import { ReasoningCanvasWidget } from '../components/ReasoningCanvasWidget';

const metrics = [
  { label: 'Messages Processed', value: '14,289', change: '+12%', icon: MessageSquare, color: 'primary' },
  { label: 'Active Voice Calls', value: '3', change: 'Stable', icon: Activity, color: 'secondary' },
  { label: 'API Tokens Consumed', value: '2.4M', change: '+5%', icon: Zap, color: 'amber' },
  { label: 'System Uptime', value: '99.9%', change: 'Optimal', icon: Cpu, color: 'primary' },
];

const logs = [
  { time: '14:22:01', level: 'INFO', msg: 'Agent [legal-sentinel] initialized sandbox environment.' },
  { time: '14:21:45', level: 'WARN', msg: 'Twilio webhook latency spike detected (450ms).' },
  { time: '14:20:12', level: 'INFO', msg: 'Processed 150 messages in channel #general.' },
  { time: '14:19:05', level: 'ERROR', msg: 'Failed to connect to WhatsApp Business API.' },
  { time: '14:18:30', level: 'INFO', msg: 'Skill [code-interpreter] executed successfully.' },
  { time: '14:15:00', level: 'INFO', msg: 'System heartbeat OK.' },
];

export function Dashboard() {
  const { config, isLoading, widgets, removeWidget, toggleCommandPalette } = useStore();

  if (isLoading || !config) return <div className="animate-pulse flex space-x-4">Loading...</div>;

  const renderWidget = (widget: any) => {
    switch (widget.type) {
      case 'agents':
        return (
          <div className="space-y-4">
            {config.agents.map((agent: any) => (
              <div key={agent.id} className="flex items-center justify-between p-3 rounded-lg bg-surface-container-lowest/50 border border-primary/10 hover:border-primary/30 transition-colors cursor-pointer group">
                <div className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full ${agent.status === 'active' ? 'bg-primary shadow-[0_0_8px_rgba(0,240,255,0.8)] biolume-pulse' : agent.status === 'killed' ? 'bg-error shadow-[0_0_8px_rgba(255,82,82,0.8)]' : 'bg-text-muted'}`} />
                  <div>
                    <p className="text-sm font-medium group-hover:text-primary transition-colors">{agent.name}</p>
                    <p className="text-[10px] text-text-muted font-mono uppercase tracking-widest">{agent.model}</p>
                  </div>
                </div>
                <div className="text-[10px] font-mono text-text-secondary bg-surface-container px-2 py-1 rounded border border-primary/20 uppercase tracking-widest">
                  {agent.status}
                </div>
              </div>
            ))}
          </div>
        );
      case 'logs':
        return (
          <div className="flex-1 bg-surface-container-lowest/80 rounded-lg border border-primary/10 p-4 font-mono text-[11px] overflow-y-auto scrollbar-thin h-64">
            {logs.map((log, i) => (
              <div key={i} className="mb-2 flex gap-4 hover:bg-white/5 p-1 rounded transition-colors">
                <span className="text-text-muted w-16 shrink-0">{log.time}</span>
                <span className={`w-12 shrink-0 ${
                  log.level === 'INFO' ? 'text-primary' : 
                  log.level === 'WARN' ? 'text-amber' : 'text-error'
                }`}>
                  [{log.level}]
                </span>
                <span className="text-text-secondary break-words">{log.msg}</span>
              </div>
            ))}
          </div>
        );
      case 'latency':
        return (
          <div className="h-48 flex items-end justify-between gap-1 p-4 bg-surface-container-lowest/50 rounded-lg border border-primary/10">
            {Array.from({ length: 40 }).map((_, i) => {
              const height = Math.random() * 100;
              const isHigh = height > 80;
              return (
                <div 
                  key={i} 
                  className={`w-full rounded-t-sm transition-all duration-300 ${isHigh ? 'bg-error' : 'bg-primary/50'}`}
                  style={{ height: `${height}%` }}
                />
              );
            })}
          </div>
        );
      case 'cpu':
        return (
          <div className="space-y-6 p-4">
            <div>
              <div className="flex justify-between text-[10px] font-mono uppercase tracking-widest mb-2">
                <span className="text-text-secondary">CPU (M4 Max)</span>
                <span className="text-primary">24%</span>
              </div>
              <div className="h-1.5 bg-surface-container-lowest rounded-full overflow-hidden">
                <div className="h-full bg-primary w-[24%] shadow-[0_0_10px_rgba(0,240,255,0.5)] biolume-pulse" />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-[10px] font-mono uppercase tracking-widest mb-2">
                <span className="text-text-secondary">RAM (128GB)</span>
                <span className="text-secondary">64GB</span>
              </div>
              <div className="h-1.5 bg-surface-container-lowest rounded-full overflow-hidden">
                <div className="h-full bg-secondary w-[50%] shadow-[0_0_10px_rgba(178,135,255,0.5)]" />
              </div>
            </div>
          </div>
        );
      case 'reasoning':
        return <ReasoningCanvasWidget />;
      default:
        return <div className="text-text-muted p-4">Unknown widget type</div>;
    }
  };

  return (
    <div className="space-y-8 pb-8">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 md:gap-0">
        <div>
          <h1 className="text-4xl md:text-5xl font-black tracking-tighter text-primary font-headline glow-text uppercase">Operations Hub</h1>
          <p className="text-xs md:text-sm text-text-secondary mt-2 font-mono uppercase tracking-widest">Global overview of OpenClaw operations.</p>
        </div>
        <button 
          onClick={toggleCommandPalette}
          className="w-full md:w-auto flex items-center justify-center md:justify-start gap-2 px-6 py-3 bg-primary/10 border border-primary/30 hover:bg-primary/20 rounded-lg text-xs font-mono uppercase tracking-widest text-primary transition-colors biolume-pulse"
        >
          <LayoutGrid size={16} />
          <span>Add Widget</span>
          <kbd className="hidden md:inline-block ml-2 px-1.5 py-0.5 bg-background/50 rounded text-[10px] font-mono border border-primary/20">⌘K</kbd>
        </button>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {metrics.map((metric, i) => (
          <motion.div
            key={metric.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className={`chitin-panel p-6 rounded-2xl relative overflow-hidden group`}
          >
            <div className={`absolute -right-6 -top-6 w-24 h-24 bg-${metric.color}/10 rounded-full blur-2xl group-hover:bg-${metric.color}/20 transition-all`} />
            <div className="flex justify-between items-start mb-4 relative z-10">
              <div className={`p-2 rounded-full bg-${metric.color}/10 text-${metric.color} biolume-pulse`}>
                <metric.icon size={20} />
              </div>
              <span className="text-[10px] font-mono text-text-muted bg-surface-container-lowest px-2 py-1 rounded-full border border-primary/10 uppercase tracking-widest">
                {metric.change}
              </span>
            </div>
            <div className="relative z-10">
              <h3 className="text-text-secondary text-[10px] font-headline font-bold uppercase tracking-widest opacity-70">{metric.label}</h3>
              <p className={`text-3xl font-mono font-medium mt-2 text-${metric.color} glow-text`}>{metric.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {widgets.map((widget, i) => (
          <motion.div 
            key={widget.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            className={`chitin-panel p-8 rounded-2xl flex flex-col ${widget.type === 'logs' || widget.type === 'reasoning' ? 'lg:col-span-2' : ''}`}
          >
            <div className="flex justify-between items-center mb-6 group cursor-move">
              <h2 className="text-sm font-headline font-bold uppercase tracking-widest text-primary flex items-center gap-2 glow-text">
                {widget.title}
              </h2>
              <button 
                onClick={() => removeWidget(widget.id)}
                className="p-1 text-text-muted hover:text-error hover:bg-error/10 rounded transition-colors opacity-0 group-hover:opacity-100"
              >
                <X size={16} />
              </button>
            </div>
            
            {renderWidget(widget)}
          </motion.div>
        ))}
      </div>
    </div>
  );
}
