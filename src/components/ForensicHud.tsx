import { motion, AnimatePresence } from 'motion/react';
import { FileSearch, X, CheckCircle2, AlertTriangle, ShieldCheck } from 'lucide-react';
import { useStore } from '../store/useStore';
import { useEffect, useState } from 'react';

export function ForensicHud() {
  const { droppedDocument, setDroppedDocument } = useStore();
  const [scanStep, setScanStep] = useState(0);

  useEffect(() => {
    if (droppedDocument) {
      setScanStep(0);
      const timers = [
        setTimeout(() => setScanStep(1), 800),
        setTimeout(() => setScanStep(2), 2000),
        setTimeout(() => setScanStep(3), 3500),
      ];
      return () => timers.forEach(clearTimeout);
    }
  }, [droppedDocument]);

  return (
    <AnimatePresence>
      {droppedDocument && (
        <motion.div
          initial={{ x: '100%', opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: '100%', opacity: 0 }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="fixed top-20 right-8 w-80 bg-surface/90 backdrop-blur-2xl border border-magenta/30 rounded-xl shadow-[0_0_30px_rgba(255,0,255,0.15)] z-40 overflow-hidden"
        >
          <div className="bg-magenta/10 border-b border-magenta/20 p-4 flex justify-between items-center">
            <div className="flex items-center gap-2 text-magenta">
              <FileSearch size={18} />
              <span className="font-bold text-sm uppercase tracking-wider">Forensic Audit</span>
            </div>
            <button 
              onClick={() => setDroppedDocument(null)}
              className="text-text-muted hover:text-text-primary transition-colors"
            >
              <X size={16} />
            </button>
          </div>

          <div className="p-5 space-y-6">
            <div>
              <p className="text-xs text-text-muted font-mono mb-1">TARGET ACQUIRED</p>
              <p className="font-medium text-text-primary truncate">{droppedDocument.name}</p>
              <p className="text-xs text-text-secondary mt-1">{droppedDocument.size} • {droppedDocument.type}</p>
            </div>

            <div className="space-y-4 relative">
              <div className="absolute left-2.5 top-2 bottom-2 w-px bg-border" />
              
              <div className="flex gap-3 relative z-10">
                <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${scanStep >= 1 ? 'bg-cyan/20 text-cyan' : 'bg-surface border border-border text-text-muted'}`}>
                  {scanStep >= 1 ? <CheckCircle2 size={12} /> : <div className="w-1.5 h-1.5 rounded-full bg-current" />}
                </div>
                <div>
                  <p className={`text-sm ${scanStep >= 1 ? 'text-text-primary' : 'text-text-muted'}`}>Extracting Entities</p>
                  {scanStep === 0 && <p className="text-xs text-cyan animate-pulse mt-1">Scanning...</p>}
                </div>
              </div>

              <div className="flex gap-3 relative z-10">
                <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${scanStep >= 2 ? 'bg-cyan/20 text-cyan' : 'bg-surface border border-border text-text-muted'}`}>
                  {scanStep >= 2 ? <CheckCircle2 size={12} /> : <div className="w-1.5 h-1.5 rounded-full bg-current" />}
                </div>
                <div>
                  <p className={`text-sm ${scanStep >= 2 ? 'text-text-primary' : 'text-text-muted'}`}>Cross-referencing Precedents</p>
                  {scanStep === 1 && <p className="text-xs text-cyan animate-pulse mt-1">Querying LanceDB...</p>}
                </div>
              </div>

              <div className="flex gap-3 relative z-10">
                <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${scanStep >= 3 ? 'bg-magenta/20 text-magenta' : 'bg-surface border border-border text-text-muted'}`}>
                  {scanStep >= 3 ? <AlertTriangle size={12} /> : <div className="w-1.5 h-1.5 rounded-full bg-current" />}
                </div>
                <div>
                  <p className={`text-sm ${scanStep >= 3 ? 'text-text-primary' : 'text-text-muted'}`}>Structural Analysis</p>
                  {scanStep === 2 && <p className="text-xs text-cyan animate-pulse mt-1">Analyzing clauses...</p>}
                  {scanStep >= 3 && (
                    <div className="mt-2 p-2 bg-magenta/10 border border-magenta/20 rounded text-xs text-magenta">
                      Found 2 liability loopholes in Section 4.
                    </div>
                  )}
                </div>
              </div>
            </div>

            {scanStep >= 3 && (
              <motion.button 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full py-2 bg-magenta/10 text-magenta border border-magenta/30 rounded-lg hover:bg-magenta/20 transition-colors flex items-center justify-center gap-2 text-sm font-bold shadow-[0_0_15px_rgba(255,0,255,0.2)]"
              >
                <ShieldCheck size={16} />
                Generate Audit Report
              </motion.button>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
