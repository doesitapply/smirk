import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, LayoutGrid, Activity, Cpu, Bot, Terminal, BrainCircuit } from 'lucide-react';
import { useStore } from '../store/useStore';
import { useHotkeys } from '../hooks/useHotkeys';
import { playThump } from '../lib/audio';

const WIDGET_REGISTRY = [
  { type: 'latency', title: 'Latency Graph', icon: Activity, description: 'Real-time TTFT and VAD tracking' },
  { type: 'cpu', title: 'CPU/RAM Telemetry', icon: Cpu, description: 'System resource utilization' },
  { type: 'agents', title: 'Active Agents', icon: Bot, description: 'Fleet status and shadow mode toggles' },
  { type: 'logs', title: 'Recent Logs', icon: Terminal, description: 'Mini terminal output stream' },
  { type: 'reasoning', title: 'Reasoning Canvas', icon: BrainCircuit, description: 'Visualized cognition flow' },
];

export function CommandPalette() {
  const { isCommandPaletteOpen, toggleCommandPalette, addWidget } = useStore();
  const [search, setSearch] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useHotkeys('cmd+k', (e) => {
    e.preventDefault();
    toggleCommandPalette();
  });
  useHotkeys('ctrl+k', (e) => {
    e.preventDefault();
    toggleCommandPalette();
  });

  useEffect(() => {
    if (isCommandPaletteOpen && inputRef.current) {
      inputRef.current.focus();
    } else {
      setSearch('');
    }
  }, [isCommandPaletteOpen]);

  const filteredWidgets = WIDGET_REGISTRY.filter(w => 
    w.title.toLowerCase().includes(search.toLowerCase()) || 
    w.description.toLowerCase().includes(search.toLowerCase())
  );

  const handleAddWidget = (type: string, title: string) => {
    playThump();
    addWidget(type, title);
  };

  return (
    <AnimatePresence>
      {isCommandPaletteOpen && (
        <div className="fixed inset-0 z-[200] flex items-start justify-center pt-[20vh]">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-background/80 backdrop-blur-sm"
            onClick={toggleCommandPalette}
          />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            className="relative w-full max-w-2xl bg-surface border border-border/50 rounded-xl shadow-2xl overflow-hidden"
          >
            <div className="flex items-center px-4 py-3 border-b border-border/50">
              <Search className="w-5 h-5 text-text-muted mr-3" />
              <input
                ref={inputRef}
                type="text"
                placeholder="Type a command or search widgets..."
                className="flex-1 bg-transparent border-none outline-none text-text-primary placeholder:text-text-muted"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') toggleCommandPalette();
                  if (e.key === 'Enter' && filteredWidgets.length > 0) {
                    handleAddWidget(filteredWidgets[0].type, filteredWidgets[0].title);
                  }
                }}
              />
              <div className="flex items-center gap-1 text-xs text-text-muted font-mono bg-surface-hover px-2 py-1 rounded">
                <span>ESC</span>
              </div>
            </div>

            <div className="max-h-[60vh] overflow-y-auto p-2 scrollbar-thin">
              <div className="px-2 py-1.5 text-xs font-semibold text-text-muted uppercase tracking-wider">
                Available Widgets
              </div>
              
              {filteredWidgets.length === 0 ? (
                <div className="px-4 py-8 text-center text-text-muted">
                  No widgets found matching "{search}"
                </div>
              ) : (
                <div className="space-y-1 mt-1">
                  {filteredWidgets.map((widget, index) => {
                    const Icon = widget.icon;
                    return (
                      <button
                        key={widget.type}
                        onClick={() => handleAddWidget(widget.type, widget.title)}
                        className={`w-full flex items-start text-left px-3 py-3 rounded-lg hover:bg-surface-hover transition-colors group ${index === 0 && search ? 'bg-surface-hover' : ''}`}
                      >
                        <div className="p-2 bg-background rounded-md border border-border/50 group-hover:border-cyan/30 group-hover:text-cyan transition-colors mr-4">
                          <Icon className="w-5 h-5" />
                        </div>
                        <div className="flex-1">
                          <div className="font-medium text-text-primary group-hover:text-cyan transition-colors">
                            {widget.title}
                          </div>
                          <div className="text-sm text-text-muted mt-0.5">
                            {widget.description}
                          </div>
                        </div>
                        <div className="opacity-0 group-hover:opacity-100 text-xs font-mono text-cyan flex items-center h-full">
                          Press Enter
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
