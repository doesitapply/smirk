import { useState } from 'react';
import { motion } from 'motion/react';
import { Play, Code2, Terminal as TerminalIcon, Save, Settings2, Wrench, GripVertical } from 'lucide-react';
import { useStore } from '../store/useStore';
import { playClunk } from '../lib/audio';
import { cn } from '../lib/utils';

export function Sandbox() {
  const { config, sandboxCode, sandboxOutput, setSandboxCode, runSandboxCode, executeToolInSandbox } = useStore();
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  const handleRun = () => {
    playClunk();
    runSandboxCode();
  };

  const handleDragStart = (e: React.DragEvent, tool: any) => {
    e.dataTransfer.setData('application/json', JSON.stringify(tool));
    e.dataTransfer.effectAllowed = 'copy';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
    if (!isDraggingOver) setIsDraggingOver(true);
  };

  const handleDragLeave = () => {
    setIsDraggingOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOver(false);
    
    try {
      const toolData = e.dataTransfer.getData('application/json');
      if (toolData) {
        const tool = JSON.parse(toolData);
        playClunk();
        executeToolInSandbox(tool);
      }
    } catch (err) {
      console.error('Failed to parse dropped tool', err);
    }
  };

  return (
    <div className="h-[calc(100vh-12rem)] flex flex-col space-y-4">
      <header className="flex justify-between items-end shrink-0">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-glow-cyan">Sandbox</h1>
          <p className="text-text-secondary mt-2">Isolated execution environment for OpenClaw agents.</p>
        </div>
        <div className="flex gap-3">
          <button className="px-4 py-2 bg-surface border border-border rounded-lg hover:border-cyan/50 text-sm text-text-secondary hover:text-cyan transition-colors flex items-center gap-2">
            <Save size={16} /> Save Snippet
          </button>
          <button 
            onClick={handleRun}
            className="px-4 py-2 bg-cyan/10 text-cyan border border-cyan/30 rounded-lg hover:bg-cyan/20 hover:shadow-[0_0_15px_rgba(0,240,255,0.2)] transition-all font-medium text-sm flex items-center gap-2"
          >
            <Play size={16} /> Execute Code
          </button>
        </div>
      </header>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-0">
        {/* Arsenal Tools Sidebar */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-3 chitin-panel flex flex-col overflow-hidden"
        >
          <div className="flex justify-between items-center p-3 border-b border-border/50 bg-background/50">
            <div className="flex items-center gap-2 text-sm font-medium text-text-secondary">
              <Wrench size={16} className="text-magenta" />
              <span>Arsenal Tools</span>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-2 scrollbar-thin">
            <p className="text-xs text-text-muted mb-3 px-1">Drag tools onto the editor to inject them.</p>
            {config?.skills?.filter((s: any) => s.enabled).map((tool: any) => (
              <div
                key={tool.id}
                draggable
                onDragStart={(e) => handleDragStart(e, tool)}
                className="flex items-center gap-3 p-3 rounded-lg bg-surface/50 border border-border/50 hover:bg-surface hover:border-magenta/30 cursor-grab active:cursor-grabbing transition-all group"
              >
                <GripVertical size={14} className="text-text-muted group-hover:text-magenta transition-colors" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-text-primary truncate">{tool.name}</p>
                  <p className="text-xs text-text-muted font-mono truncate">{tool.category}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Code Editor Pane */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={cn(
            "lg:col-span-5 chitin-panel flex flex-col overflow-hidden transition-all duration-300",
            isDraggingOver ? "ring-2 ring-magenta shadow-[0_0_30px_rgba(255,0,255,0.2)]" : ""
          )}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <div className="flex justify-between items-center p-3 border-b border-border/50 bg-background/50">
            <div className="flex items-center gap-2 text-sm font-medium text-text-secondary">
              <Code2 size={16} className="text-cyan" />
              <span>agent_logic.py</span>
            </div>
            <div className="flex gap-2">
              <button className="p-1 hover:bg-surface-hover rounded text-text-muted hover:text-text-primary transition-colors">
                <Settings2 size={14} />
              </button>
            </div>
          </div>
          <div className="flex-1 relative bg-[#0d0d0d]">
            {/* Line numbers mock */}
            <div className="absolute left-0 top-0 bottom-0 w-10 bg-surface/30 border-r border-border/50 text-right pr-2 py-4 font-mono text-xs text-text-muted select-none">
              {sandboxCode.split('\n').map((_, i) => (
                <div key={i} className="leading-relaxed">{i + 1}</div>
              ))}
            </div>
            <textarea
              value={sandboxCode}
              onChange={(e) => setSandboxCode(e.target.value)}
              className="w-full h-full bg-transparent text-text-primary font-mono text-sm p-4 pl-14 resize-none outline-none leading-relaxed scrollbar-thin"
              spellCheck="false"
            />
            
            {/* Drag Overlay */}
            {isDraggingOver && (
              <div className="absolute inset-0 bg-magenta/5 backdrop-blur-[1px] flex items-center justify-center pointer-events-none">
                <div className="px-6 py-3 rounded-full bg-magenta/20 border border-magenta/50 text-magenta font-bold tracking-widest uppercase shadow-[0_0_20px_rgba(255,0,255,0.3)]">
                  Drop to Inject Tool
                </div>
              </div>
            )}
          </div>
        </motion.div>

        {/* Output/Terminal Pane */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-4 chitin-panel flex flex-col overflow-hidden"
        >
          <div className="flex justify-between items-center p-3 border-b border-border/50 bg-background/50">
            <div className="flex items-center gap-2 text-sm font-medium text-text-secondary">
              <TerminalIcon size={16} className="text-magenta" />
              <span>Execution Output</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.8)]" />
              <span className="text-xs font-mono text-text-muted">IDLE</span>
            </div>
          </div>
          <div className="flex-1 bg-black p-4 font-mono text-sm overflow-y-auto scrollbar-thin">
            <pre className="text-text-secondary whitespace-pre-wrap leading-relaxed">
              {sandboxOutput}
            </pre>
            <div className="mt-4 flex items-center gap-2 text-cyan/50 animate-pulse">
              <span className="w-2 h-4 bg-cyan/50 block" />
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
