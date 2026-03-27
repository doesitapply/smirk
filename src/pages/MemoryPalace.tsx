import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Network, Search, ZoomIn, ZoomOut, Maximize, Filter, X, Zap } from 'lucide-react';
import { useStore, KnowledgeNode, KnowledgeEdge } from '../store/useStore';
import { cn } from '../lib/utils';
import { playThump } from '../lib/audio';

export function MemoryPalace() {
  const { knowledgeNodes, knowledgeEdges } = useStore();
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setPan({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleNodeClick = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedNode(id);
    playThump();
  };

  const getNodeColor = (type: string) => {
    switch (type) {
      case 'person': return 'text-magenta border-magenta/50 bg-magenta/10 shadow-[0_0_20px_rgba(255,0,255,0.3)] hover:shadow-[0_0_30px_rgba(255,0,255,0.5)]';
      case 'project': return 'text-cyan border-cyan/50 bg-cyan/10 shadow-[0_0_20px_rgba(0,240,255,0.3)] hover:shadow-[0_0_30px_rgba(0,240,255,0.5)]';
      case 'case': return 'text-amber border-amber/50 bg-amber/10 shadow-[0_0_20px_rgba(255,176,0,0.3)] hover:shadow-[0_0_30px_rgba(255,176,0,0.5)]';
      case 'concept': return 'text-green-500 border-green-500/50 bg-green-500/10 shadow-[0_0_20px_rgba(34,197,94,0.3)] hover:shadow-[0_0_30px_rgba(34,197,94,0.5)]';
      default: return 'text-text-primary border-border/50 bg-surface/80 shadow-inner hover:border-text-muted';
    }
  };

  return (
    <div className="h-[calc(100vh-12rem)] flex flex-col space-y-4">
      <header className="flex justify-between items-end shrink-0">
        <div>
          <h1 className="text-3xl font-headline font-bold tracking-tight text-glow-magenta uppercase">Memory Palace</h1>
          <p className="text-text-secondary mt-2 font-mono text-sm">Persistent knowledge graph and context mapping.</p>
        </div>
        <div className="flex gap-3">
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={16} />
            <input 
              type="text" 
              placeholder="SEARCH_ENTITIES..." 
              className="w-full bg-surface/50 border border-border/50 rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-magenta/50 focus:ring-1 focus:ring-magenta/50 transition-all font-mono shadow-inner placeholder:text-text-muted/50 uppercase tracking-wider"
            />
          </div>
          <button className="p-2 bg-surface/50 border border-border/50 rounded-lg hover:border-magenta/50 text-text-secondary hover:text-magenta transition-all shadow-inner hover:shadow-[0_0_15px_rgba(255,0,255,0.2)]">
            <Filter size={18} />
          </button>
        </div>
      </header>

      <div className="flex-1 chitin-panel relative overflow-hidden rounded-xl border border-border/50 shadow-[inset_0_0_50px_rgba(0,0,0,0.5)]">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.02] pointer-events-none"></div>
        
        {/* Controls Overlay */}
        <div className="absolute top-4 right-4 z-20 flex flex-col gap-2 bg-surface-container/80 backdrop-blur-md p-2 rounded-lg border border-border/50 shadow-lg">
          <button onClick={() => setZoom(z => Math.min(z + 0.2, 3))} className="p-2 hover:bg-surface-hover rounded text-text-secondary hover:text-magenta transition-colors hover:shadow-[0_0_10px_rgba(255,0,255,0.2)]">
            <ZoomIn size={18} />
          </button>
          <button onClick={() => setZoom(z => Math.max(z - 0.2, 0.5))} className="p-2 hover:bg-surface-hover rounded text-text-secondary hover:text-magenta transition-colors hover:shadow-[0_0_10px_rgba(255,0,255,0.2)]">
            <ZoomOut size={18} />
          </button>
          <button onClick={() => { setZoom(1); setPan({ x: 0, y: 0 }); }} className="p-2 hover:bg-surface-hover rounded text-text-secondary hover:text-magenta transition-colors hover:shadow-[0_0_10px_rgba(255,0,255,0.2)]">
            <Maximize size={18} />
          </button>
        </div>

        {/* Graph Canvas */}
        <div 
          ref={containerRef}
          className="absolute inset-0 cursor-grab active:cursor-grabbing bg-[#030305]"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          style={{
            backgroundImage: `
              radial-gradient(circle at 2px 2px, rgba(0,240,255,0.05) 1px, transparent 0),
              linear-gradient(to right, rgba(255,255,255,0.02) 1px, transparent 1px),
              linear-gradient(to bottom, rgba(255,255,255,0.02) 1px, transparent 1px)
            `,
            backgroundSize: '48px 48px, 96px 96px, 96px 96px',
            backgroundPosition: `${pan.x}px ${pan.y}px`
          }}
        >
          <motion.div 
            className="absolute inset-0 origin-center"
            style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})` }}
          >
            {/* Edges */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none overflow-visible">
              <defs>
                <filter id="glow">
                  <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
                  <feMerge>
                    <feMergeNode in="coloredBlur"/>
                    <feMergeNode in="SourceGraphic"/>
                  </feMerge>
                </filter>
              </defs>
              {knowledgeEdges.map((edge, i) => {
                const sourceNode = knowledgeNodes.find(n => n.id === edge.source);
                const targetNode = knowledgeNodes.find(n => n.id === edge.target);
                if (!sourceNode || !targetNode) return null;

                const isSelected = selectedNode === sourceNode.id || selectedNode === targetNode.id;

                return (
                  <g key={i}>
                    <line
                      x1={sourceNode.x}
                      y1={sourceNode.y}
                      x2={targetNode.x}
                      y2={targetNode.y}
                      stroke={isSelected ? 'rgba(255, 0, 255, 0.6)' : 'rgba(0, 240, 255, 0.15)'}
                      strokeWidth={isSelected ? 2 : 1}
                      className="transition-all duration-300"
                      filter={isSelected ? "url(#glow)" : ""}
                    />
                    <text
                      x={(sourceNode.x + targetNode.x) / 2}
                      y={(sourceNode.y + targetNode.y) / 2 - 5}
                      fill={isSelected ? 'rgba(255, 0, 255, 0.9)' : 'rgba(0, 240, 255, 0.4)'}
                      fontSize="10"
                      textAnchor="middle"
                      className="font-mono transition-all duration-300 pointer-events-none tracking-wider uppercase"
                      style={{ textShadow: isSelected ? '0 0 5px rgba(255,0,255,0.5)' : 'none' }}
                    >
                      {edge.label}
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Nodes */}
            {knowledgeNodes.map((node) => {
              const isSelected = selectedNode === node.id;
              return (
                <motion.div
                  key={node.id}
                  className={cn(
                    "absolute -translate-x-1/2 -translate-y-1/2 px-4 py-2 rounded-full border backdrop-blur-md cursor-pointer transition-all duration-300 flex items-center gap-2 font-headline uppercase tracking-wider",
                    getNodeColor(node.type),
                    isSelected ? "scale-110 z-10 ring-2 ring-white/20 shadow-[0_0_40px_rgba(255,255,255,0.2)]" : "hover:scale-105"
                  )}
                  style={{ left: node.x, top: node.y }}
                  onClick={(e) => handleNodeClick(node.id, e)}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: isSelected ? 1.1 : 1 }}
                >
                  <Network size={14} className={isSelected ? "animate-pulse" : ""} />
                  <span className="font-bold text-xs whitespace-nowrap">{node.label}</span>
                  {isSelected && (
                    <div className="absolute -inset-2 rounded-full border border-white/10 animate-ping pointer-events-none"></div>
                  )}
                </motion.div>
              );
            })}
          </motion.div>
        </div>

        {/* Selected Node Details Panel */}
        <AnimatePresence>
          {selectedNode && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="absolute top-4 bottom-4 right-4 w-80 bg-surface-container-high/95 backdrop-blur-xl border border-magenta/30 rounded-xl p-6 shadow-[0_0_50px_rgba(0,0,0,0.8),0_0_20px_rgba(255,0,255,0.1)] flex flex-col z-30"
            >
              <div className="flex justify-between items-start mb-6 border-b border-border/50 pb-4">
                <div>
                  <h3 className="text-xl font-headline font-bold text-glow-magenta uppercase tracking-wide">
                    {knowledgeNodes.find(n => n.id === selectedNode)?.label}
                  </h3>
                  <p className="text-[10px] font-mono font-bold text-magenta/70 uppercase tracking-widest mt-1 flex items-center gap-1">
                    <Zap size={10} /> {knowledgeNodes.find(n => n.id === selectedNode)?.type}_NODE
                  </p>
                </div>
                <button onClick={() => setSelectedNode(null)} className="p-1 hover:bg-magenta/10 rounded text-text-muted hover:text-magenta transition-colors">
                  <X size={16} />
                </button>
              </div>

              <div className="flex-1 space-y-4 overflow-y-auto scrollbar-thin pr-2">
                <div className="p-4 bg-black/40 rounded-lg border border-border/50 shadow-inner">
                  <p className="text-xs text-text-secondary leading-relaxed font-mono">
                    Agent context loaded. This entity was last referenced in relation to the Acme Corp audit.
                  </p>
                </div>

                <div>
                  <h4 className="text-[10px] font-headline font-bold text-text-muted uppercase tracking-widest mb-3">Connections</h4>
                  <div className="space-y-2">
                    {knowledgeEdges.filter(e => e.source === selectedNode || e.target === selectedNode).map((edge, i) => {
                      const otherId = edge.source === selectedNode ? edge.target : edge.source;
                      const otherNode = knowledgeNodes.find(n => n.id === otherId);
                      return (
                        <div key={i} className="flex items-center gap-2 p-3 rounded-lg bg-surface/50 border border-border/50 text-sm liquid-hover transition-all duration-300">
                          <span className="text-magenta font-mono text-[10px] uppercase tracking-wider font-bold">{edge.label}</span>
                          <span className="text-text-secondary/50">→</span>
                          <span className="text-text-primary font-headline text-xs uppercase tracking-wide">{otherNode?.label}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="pt-4 mt-auto border-t border-border/50">
                <button className="w-full py-3 bg-magenta/10 text-magenta border border-magenta/30 rounded-lg hover:bg-magenta hover:text-background transition-all duration-300 text-xs font-headline font-bold uppercase tracking-widest shadow-[0_0_15px_rgba(255,0,255,0.2)] hover:shadow-[0_0_25px_rgba(255,0,255,0.5)]">
                  Teleport_Context_Here
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
