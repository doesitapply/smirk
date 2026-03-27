import { motion, AnimatePresence } from 'motion/react';
import { DollarSign, Activity, AlertTriangle, TrendingUp, BarChart3, Zap, ShieldAlert } from 'lucide-react';
import { useState } from 'react';
import { cn } from '../lib/utils';

// Mock Data
const QUOTA_DATA = [
  { id: 'openai', name: 'OpenAI API', limit: 500, used: 420, unit: '$', status: 'warning' },
  { id: 'anthropic', name: 'Anthropic API', limit: 200, used: 45, unit: '$', status: 'healthy' },
  { id: 'twilio', name: 'Twilio SMS', limit: 10000, used: 8500, unit: 'msgs', status: 'warning' },
  { id: 'railway', name: 'Railway Compute', limit: 50, used: 48, unit: '$', status: 'critical' },
  { id: 'pinecone', name: 'Pinecone Vector', limit: 1000000, used: 250000, unit: 'reqs', status: 'healthy' },
];

const SPEND_HISTORY = [
  { date: 'Mon', amount: 12.50 },
  { date: 'Tue', amount: 15.20 },
  { date: 'Wed', amount: 8.90 },
  { date: 'Thu', amount: 22.40 },
  { date: 'Fri', amount: 45.10 },
  { date: 'Sat', amount: 38.00 },
  { date: 'Sun', amount: 52.80 },
];

export function Governor() {
  const [activeTab, setActiveTab] = useState<'quotas' | 'budgets' | 'alerts'>('quotas');

  const totalSpend = SPEND_HISTORY.reduce((acc, curr) => acc + curr.amount, 0);
  const projectedSpend = totalSpend * 4.2; // Rough monthly projection

  return (
    <div className="h-full flex flex-col space-y-6">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end shrink-0 gap-4 md:gap-0">
        <div>
          <h1 className="text-2xl md:text-3xl font-headline font-bold tracking-tight text-glow-cyan flex items-center gap-3 uppercase">
            <DollarSign className="text-cyan" size={28} />
            Cost & Quota Governor
          </h1>
          <p className="text-sm md:text-base text-text-secondary mt-2 font-mono">Monitor and enforce limits on AI service spend and API usage.</p>
        </div>
        
        <div className="flex items-center gap-4 bg-surface/50 p-3 rounded-xl border border-border/50 backdrop-blur-md shadow-inner">
          <div className="flex flex-col items-end">
            <span className="text-[10px] font-bold uppercase text-text-muted tracking-wider font-mono">7-Day Spend</span>
            <span className="text-xl font-mono font-bold text-cyan text-glow-cyan">${totalSpend.toFixed(2)}</span>
          </div>
          <div className="w-px h-8 bg-border/50" />
          <div className="flex flex-col items-end">
            <span className="text-[10px] font-bold uppercase text-text-muted tracking-wider font-mono">Projected (30d)</span>
            <span className="text-xl font-mono font-bold text-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.3)]">${projectedSpend.toFixed(2)}</span>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-border/50 pb-2 overflow-x-auto scrollbar-none">
        <button
          onClick={() => setActiveTab('quotas')}
          className={cn(
            "px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap font-mono",
            activeTab === 'quotas' ? "bg-cyan/10 text-cyan border border-cyan/30 shadow-[0_0_15px_rgba(0,255,255,0.2)]" : "text-text-muted hover:text-text-primary hover:bg-surface border border-transparent"
          )}
        >
          <Activity size={16} className="inline mr-2" />
          Active Quotas
        </button>
        <button
          onClick={() => setActiveTab('budgets')}
          className={cn(
            "px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap font-mono",
            activeTab === 'budgets' ? "bg-cyan/10 text-cyan border border-cyan/30 shadow-[0_0_15px_rgba(0,255,255,0.2)]" : "text-text-muted hover:text-text-primary hover:bg-surface border border-transparent"
          )}
        >
          <BarChart3 size={16} className="inline mr-2" />
          Budget Rules
        </button>
        <button
          onClick={() => setActiveTab('alerts')}
          className={cn(
            "px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap font-mono",
            activeTab === 'alerts' ? "bg-cyan/10 text-cyan border border-cyan/30 shadow-[0_0_15px_rgba(0,255,255,0.2)]" : "text-text-muted hover:text-text-primary hover:bg-surface border border-transparent"
          )}
        >
          <ShieldAlert size={16} className="inline mr-2" />
          Alerts & Triggers
        </button>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin pb-8 pr-2">
        <AnimatePresence mode="wait">
          {activeTab === 'quotas' && (
            <motion.div
              key="quotas"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="grid grid-cols-1 lg:grid-cols-2 gap-6"
            >
              {/* Quota Cards */}
              <div className="space-y-4">
                <h2 className="text-lg font-headline font-bold text-text-secondary flex items-center gap-2 mb-4 uppercase tracking-wide">
                  <Zap size={18} className="text-cyan" /> Service Limits
                </h2>
                {QUOTA_DATA.map((quota) => {
                  const percentage = (quota.used / quota.limit) * 100;
                  const isCritical = percentage >= 90;
                  const isWarning = percentage >= 75 && percentage < 90;
                  
                  return (
                    <div key={quota.id} className="chitin-panel p-4 relative overflow-hidden group shadow-[inset_0_0_20px_rgba(0,0,0,0.5)] border border-border/50">
                      {/* Background progress bar */}
                      <div 
                        className={cn(
                          "absolute top-0 left-0 bottom-0 opacity-10 transition-all duration-1000 ease-out",
                          isCritical ? "bg-magenta" : isWarning ? "bg-amber-500" : "bg-cyan"
                        )}
                        style={{ width: `${percentage}%` }}
                      />
                      
                      <div className="relative z-10 flex justify-between items-center mb-2">
                        <span className="font-headline font-bold text-text-primary uppercase tracking-wide">{quota.name}</span>
                        <span className={cn(
                          "text-[10px] font-bold uppercase px-2 py-0.5 rounded border font-mono shadow-sm",
                          isCritical ? "text-magenta border-magenta/50 bg-magenta/10 shadow-[0_0_10px_rgba(255,0,255,0.2)]" : 
                          isWarning ? "text-amber-500 border-amber-500/50 bg-amber-500/10 shadow-[0_0_10px_rgba(245,158,11,0.2)]" : 
                          "text-green-400 border-green-500/50 bg-green-500/10 shadow-[0_0_10px_rgba(34,197,94,0.2)]"
                        )}>
                          {isCritical ? 'CRITICAL' : isWarning ? 'WARNING' : 'HEALTHY'}
                        </span>
                      </div>
                      
                      <div className="relative z-10 flex justify-between items-end">
                        <div className="flex items-baseline gap-1">
                          <span className={cn(
                            "text-2xl font-mono font-bold",
                            isCritical ? "text-magenta text-glow-magenta" : isWarning ? "text-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.3)]" : "text-text-primary"
                          )}>
                            {quota.unit === '$' ? '$' : ''}{quota.used.toLocaleString()}
                          </span>
                          <span className="text-sm text-text-muted font-mono">
                            / {quota.unit === '$' ? '$' : ''}{quota.limit.toLocaleString()} {quota.unit !== '$' ? quota.unit : ''}
                          </span>
                        </div>
                        <span className="text-sm font-mono text-text-secondary">{percentage.toFixed(1)}%</span>
                      </div>
                      
                      {/* Thin progress line */}
                      <div className="relative z-10 w-full h-1 bg-surface mt-3 rounded-full overflow-hidden shadow-inner">
                        <div 
                          className={cn(
                            "h-full rounded-full transition-all duration-1000 ease-out",
                            isCritical ? "bg-magenta shadow-[0_0_15px_rgba(255,0,255,0.8)]" : 
                            isWarning ? "bg-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.8)]" : 
                            "bg-cyan shadow-[0_0_15px_rgba(0,255,255,0.8)]"
                          )}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Spend Chart (Mock) */}
              <div className="chitin-panel p-6 flex flex-col shadow-[inset_0_0_30px_rgba(0,0,0,0.5)] border border-border/50 relative overflow-hidden">
                {/* Background texture */}
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.02] pointer-events-none"></div>

                <h2 className="text-lg font-headline font-bold text-text-secondary flex items-center gap-2 mb-6 uppercase tracking-wide relative z-10">
                  <TrendingUp size={18} className="text-cyan" /> 7-Day Spend Velocity
                </h2>
                
                <div className="flex-1 flex items-end justify-between gap-2 pt-10 relative z-10">
                  {/* Grid lines */}
                  <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-10">
                    <div className="w-full h-px bg-cyan" />
                    <div className="w-full h-px bg-cyan" />
                    <div className="w-full h-px bg-cyan" />
                    <div className="w-full h-px bg-cyan" />
                  </div>
                  
                  {SPEND_HISTORY.map((day, i) => {
                    const maxAmount = Math.max(...SPEND_HISTORY.map(d => d.amount));
                    const height = (day.amount / maxAmount) * 100;
                    
                    return (
                      <div key={i} className="flex flex-col items-center gap-2 flex-1 group z-10">
                        <div className="text-[10px] font-mono font-bold text-cyan opacity-0 group-hover:opacity-100 transition-opacity absolute -top-6 text-glow-cyan">
                          ${day.amount.toFixed(2)}
                        </div>
                        <div className="w-full bg-surface/50 rounded-t-sm relative overflow-hidden h-full flex items-end shadow-inner border-b border-border/50">
                          <motion.div 
                            initial={{ height: 0 }}
                            animate={{ height: `${height}%` }}
                            transition={{ duration: 1, delay: i * 0.1, type: 'spring' }}
                            className="w-full bg-gradient-to-t from-cyan/20 to-cyan border-t border-cyan/50 rounded-t-sm shadow-[0_0_15px_rgba(0,255,255,0.3)]"
                          />
                        </div>
                        <span className="text-[10px] font-bold text-text-muted uppercase font-mono tracking-wider">{day.date}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'budgets' && (
            <motion.div
              key="budgets"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="chitin-panel p-8 text-center shadow-[inset_0_0_30px_rgba(0,0,0,0.5)] border border-border/50"
            >
              <BarChart3 size={48} className="mx-auto text-cyan/50 mb-4" />
              <h2 className="text-xl font-headline font-bold text-text-primary mb-2 uppercase tracking-wide">Budget Rules Engine</h2>
              <p className="text-text-secondary max-w-md mx-auto mb-6 font-mono text-sm leading-relaxed">
                Define hard limits and auto-shutdown policies based on spend velocity.
              </p>
              <button className="px-6 py-3 bg-cyan/10 text-cyan border border-cyan/30 rounded-lg font-bold uppercase tracking-wider hover:bg-cyan hover:text-background hover:shadow-[0_0_20px_rgba(0,255,255,0.5)] transition-all font-mono text-xs shadow-[0_0_10px_rgba(0,255,255,0.2)]">
                Create_New_Rule
              </button>
            </motion.div>
          )}

          {activeTab === 'alerts' && (
            <motion.div
              key="alerts"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="chitin-panel p-8 text-center shadow-[inset_0_0_30px_rgba(0,0,0,0.5)] border border-border/50"
            >
              <AlertTriangle size={48} className="mx-auto text-amber-500/50 mb-4" />
              <h2 className="text-xl font-headline font-bold text-text-primary mb-2 uppercase tracking-wide">Alert Triggers</h2>
              <p className="text-text-secondary max-w-md mx-auto mb-6 font-mono text-sm leading-relaxed">
                Configure webhook and SMS notifications when quotas approach critical thresholds.
              </p>
              <button className="px-6 py-3 bg-amber-500/10 text-amber-500 border border-amber-500/30 rounded-lg font-bold uppercase tracking-wider hover:bg-amber-500 hover:text-background hover:shadow-[0_0_20px_rgba(245,158,11,0.5)] transition-all font-mono text-xs shadow-[0_0_10px_rgba(245,158,11,0.2)]">
                Configure_Alerts
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
