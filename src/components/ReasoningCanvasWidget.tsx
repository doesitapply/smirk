import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BrainCircuit, Code, MessageSquare, User, X, Edit2, Check, Plus } from 'lucide-react';
import { useStore, ReasoningNode } from '../store/useStore';
import { cn } from '../lib/utils';
import { playThump } from '../lib/audio';

export function ReasoningCanvasWidget() {
  const { reasoningNodes, updateReasoningNode, removeReasoningNode, addReasoningNode } = useStore();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (editingId && inputRef.current) {
      inputRef.current.focus();
    }
  }, [editingId]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollLeft = scrollRef.current.scrollWidth;
    }
  }, [reasoningNodes.length]);

  const startEdit = (node: ReasoningNode) => {
    setEditingId(node.id);
    setEditContent(node.content);
  };

  const saveEdit = () => {
    if (editingId) {
      updateReasoningNode(editingId, editContent);
      setEditingId(null);
      playThump();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') saveEdit();
    if (e.key === 'Escape') setEditingId(null);
  };

  const getNodeStyles = (type: string, status: string) => {
    const base = "relative flex flex-col min-w-[200px] max-w-[280px] p-4 rounded-xl border backdrop-blur-md transition-all duration-300";
    
    let colors = "";
    switch (type) {
      case 'input': colors = "border-cyan/30 bg-cyan/5 text-cyan"; break;
      case 'thought': colors = "border-magenta/30 bg-magenta/5 text-magenta"; break;
      case 'tool': colors = "border-amber/30 bg-amber/5 text-amber"; break;
      case 'output': colors = "border-green-500/30 bg-green-500/5 text-green-500"; break;
      default: colors = "border-border bg-surface text-text-primary";
    }

    let statusStyles = "";
    if (status === 'active') {
      statusStyles = `shadow-[0_0_20px_currentColor] scale-105 z-10`;
    } else if (status === 'pending') {
      statusStyles = "opacity-50 border-dashed";
    }

    return cn(base, colors, statusStyles);
  };

  const getNodeIcon = (type: string) => {
    switch (type) {
      case 'input': return <User size={16} />;
      case 'thought': return <BrainCircuit size={16} />;
      case 'tool': return <Code size={16} />;
      case 'output': return <MessageSquare size={16} />;
      default: return <BrainCircuit size={16} />;
    }
  };

  return (
    <div 
      ref={scrollRef}
      className="h-64 bg-black/30 rounded-lg border border-border/50 relative overflow-x-auto overflow-y-hidden flex items-center px-8 scrollbar-thin"
    >
      {/* Grid Background */}
      <div className="absolute inset-0 opacity-20 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(255,255,255,0.15) 1px, transparent 0)', backgroundSize: '24px 24px' }} />

      <div className="flex items-center gap-4 relative z-10 min-w-max py-8">
        <AnimatePresence mode="popLayout">
          {reasoningNodes.map((node, index) => (
            <React.Fragment key={node.id}>
              {/* Node */}
              <motion.div
                layout
                initial={{ opacity: 0, scale: 0.8, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.8, y: -20 }}
                className={cn(getNodeStyles(node.type, node.status), "group")}
              >
                {/* Node Header */}
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider opacity-80">
                    {getNodeIcon(node.type)}
                    <span>{node.type}</span>
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={() => startEdit(node)}
                      className="p-1 hover:bg-white/10 rounded text-current"
                    >
                      <Edit2 size={12} />
                    </button>
                    <button 
                      onClick={() => removeReasoningNode(node.id)}
                      className="p-1 hover:bg-red-500/20 hover:text-red-500 rounded text-current transition-colors"
                    >
                      <X size={12} />
                    </button>
                  </div>
                </div>

                {/* Node Content */}
                {editingId === node.id ? (
                  <div className="flex items-center gap-2">
                    <input
                      ref={inputRef}
                      type="text"
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                      onKeyDown={handleKeyDown}
                      onBlur={saveEdit}
                      className="flex-1 bg-black/50 border border-current/30 rounded px-2 py-1 text-sm text-text-primary outline-none focus:border-current"
                    />
                    <button onClick={saveEdit} className="p-1 hover:bg-white/10 rounded">
                      <Check size={14} />
                    </button>
                  </div>
                ) : (
                  <div 
                    onDoubleClick={() => startEdit(node)}
                    className="text-sm text-text-primary font-mono cursor-text"
                  >
                    {node.content}
                  </div>
                )}

                {/* Active Pulse Indicator */}
                {node.status === 'active' && (
                  <span className="absolute -top-1 -right-1 flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-current opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-current"></span>
                  </span>
                )}
              </motion.div>

              {/* Connecting Line */}
              {index < reasoningNodes.length - 1 && (
                <div className="h-0.5 w-12 shrink-0 bg-border relative overflow-hidden">
                  {(node.status === 'active' || reasoningNodes[index + 1].status === 'active') && (
                    <motion.div
                      className="absolute inset-0 bg-cyan"
                      initial={{ x: '-100%' }}
                      animate={{ x: '100%' }}
                      transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                    />
                  )}
                </div>
              )}
            </React.Fragment>
          ))}
        </AnimatePresence>

        {/* Add Node Button (for playground manipulation) */}
        <motion.button
          layout
          onClick={() => addReasoningNode({ type: 'thought', content: 'New thought...', status: 'pending' })}
          className="w-12 h-12 shrink-0 rounded-full border border-dashed border-border flex items-center justify-center text-text-muted hover:text-cyan hover:border-cyan hover:bg-cyan/5 transition-all ml-4"
        >
          <Plus size={20} />
        </motion.button>
      </div>
    </div>
  );
}
