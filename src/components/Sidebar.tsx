import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, Wrench, Radio, Settings, TerminalSquare, Code, Network, ListTodo, Zap, Hammer, Shield, Server, DollarSign, FileText, Database, AlertOctagon } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';

const navItems = [
  { icon: LayoutDashboard, label: 'Command Center', path: '/' },
  { icon: ListTodo, label: 'Tasks / Runs', path: '/runs' },
  { icon: Zap, label: 'Skills', path: '/skills' },
  { icon: FileText, label: 'Prompts', path: '/prompts' },
  { icon: Hammer, label: 'Tools', path: '/tools' },
  { icon: Network, label: 'Memory Palace', path: '/memory' },
  { icon: Database, label: 'Embeddings', path: '/embeddings' },
  { icon: Code, label: 'Sandbox', path: '/sandbox' },
  { icon: Users, label: 'Fleet', path: '/fleet' },
  { icon: Radio, label: 'Comms', path: '/comms' },
  { icon: Server, label: 'Infra', path: '/infrastructure' },
  { icon: Shield, label: 'Security / Policy', path: '/security' },
  { icon: AlertOctagon, label: 'Incidents', path: '/incidents' },
  { icon: DollarSign, label: 'Cost Governor', path: '/governor' },
  { icon: Settings, label: 'Settings', path: '/settings' },
];

export function Sidebar({ onCloseMobile }: { onCloseMobile?: () => void }) {
  return (
    <aside className="w-64 h-screen border-r border-primary/10 bg-background/80 backdrop-blur-2xl flex flex-col relative z-20">
      <div className="p-6 flex items-center gap-3 border-b border-outline-variant/10 mb-2">
        <div className="relative flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10 border border-primary/30 text-primary biolume-pulse">
          <TerminalSquare size={24} />
        </div>
        <div>
          <h1 className="font-bold text-xl tracking-tighter text-primary glow-text font-headline">OPENCLAW</h1>
          <p className="text-[10px] font-mono text-primary/60 tracking-widest uppercase">Omega-3D Core</p>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto scrollbar-thin">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            onClick={() => onCloseMobile?.()}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-300 relative group overflow-hidden",
                isActive 
                  ? "text-primary bg-primary/10 border border-primary/20 shadow-[0_0_15px_rgba(0,240,255,0.1)]" 
                  : "text-text-secondary hover:text-primary hover:bg-surface-hover border border-transparent hover:translate-x-1"
              )
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-primary rounded-r-full shadow-[0_0_10px_rgba(0,240,255,0.8)]" />
                )}
                <item.icon size={18} className={cn("relative z-10 transition-colors", isActive ? "text-primary" : "group-hover:text-primary/70")} />
                <span className="relative z-10 font-mono text-xs uppercase tracking-widest">{item.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-primary/10">
        <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-surface-container border border-primary/20 hover:border-primary/40 transition-colors cursor-pointer group">
          <div className="w-8 h-8 rounded-full bg-secondary-container flex items-center justify-center text-xs font-bold text-white shadow-[0_0_10px_rgba(178,135,255,0.3)] group-hover:shadow-[0_0_15px_rgba(178,135,255,0.5)] transition-shadow">
            OP
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-headline font-bold text-text-primary truncate uppercase tracking-wider">Operator_01</p>
            <p className="text-[10px] font-mono text-primary/60 truncate uppercase tracking-widest">Level 4 Access</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
