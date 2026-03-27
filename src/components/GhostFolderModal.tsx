import { motion, AnimatePresence } from 'motion/react';
import { GitCompare, X, Check, ArrowRight } from 'lucide-react';
import { useStore } from '../store/useStore';
import { playThump } from '../lib/audio';

export function GhostFolderModal() {
  const { isGhostModalOpen, toggleGhostModal, ghostConflicts, resolveConflict } = useStore();

  const handleSync = (id: string) => {
    playThump();
    resolveConflict(id);
    if (ghostConflicts.length <= 1) {
      setTimeout(toggleGhostModal, 500);
    }
  };

  return (
    <AnimatePresence>
      {isGhostModalOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={toggleGhostModal}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-3xl bg-surface border border-border rounded-xl shadow-2xl z-50 overflow-hidden flex flex-col max-h-[80vh]"
          >
            <div className="p-4 border-b border-border bg-background/50 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-amber/10 rounded-lg border border-amber/30 text-amber">
                  <GitCompare size={20} />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-glow-amber">Ghost Folder Conflicts</h2>
                  <p className="text-xs text-text-muted">Local vs. Remote state divergence detected.</p>
                </div>
              </div>
              <button onClick={toggleGhostModal} className="p-2 text-text-muted hover:text-text-primary rounded-lg transition-colors">
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin">
              {ghostConflicts.length === 0 ? (
                <div className="text-center py-12 text-text-muted">
                  <Check size={48} className="mx-auto mb-4 text-cyan opacity-50" />
                  <p>All files are synchronized.</p>
                </div>
              ) : (
                ghostConflicts.map((conflict) => (
                  <div key={conflict.id} className="border border-border rounded-lg overflow-hidden">
                    <div className="bg-surface-hover p-3 border-b border-border flex justify-between items-center">
                      <div className="flex items-center gap-4 text-sm font-mono">
                        <span className="text-text-secondary">{conflict.localPath}</span>
                        <ArrowRight size={14} className="text-text-muted" />
                        <span className="text-cyan">{conflict.remotePath}</span>
                      </div>
                      <button 
                        onClick={() => handleSync(conflict.id)}
                        className="px-4 py-1.5 bg-cyan/10 text-cyan border border-cyan/30 rounded hover:bg-cyan/20 transition-colors text-xs font-bold uppercase tracking-wider"
                      >
                        Sync to Remote
                      </button>
                    </div>
                    <div className="p-4 bg-background font-mono text-xs overflow-x-auto">
                      {conflict.diff.map((line: any, i: number) => (
                        <div key={i} className={`py-0.5 px-2 flex ${
                          line.type === 'added' ? 'bg-green-500/10 text-green-400' :
                          line.type === 'removed' ? 'bg-red-500/10 text-red-400' : 'text-text-secondary'
                        }`}>
                          <span className="w-6 shrink-0 opacity-50 select-none">
                            {line.type === 'added' ? '+' : line.type === 'removed' ? '-' : ' '}
                          </span>
                          <span className="whitespace-pre">{line.content}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
