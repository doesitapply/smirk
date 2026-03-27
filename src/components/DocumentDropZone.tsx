import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FileText, ScanLine } from 'lucide-react';
import { useStore } from '../store/useStore';
import { playThump } from '../lib/audio';

export function DocumentDropZone({ children }: { children: React.ReactNode }) {
  const [isDragging, setIsDragging] = useState(false);
  const { setDroppedDocument, setActiveContext } = useStore();

  useEffect(() => {
    const handleDragOver = (e: DragEvent) => {
      e.preventDefault();
      if (e.dataTransfer?.types.includes('Files')) {
        setIsDragging(true);
      }
    };

    const handleDragLeave = (e: DragEvent) => {
      e.preventDefault();
      if (e.clientX === 0 && e.clientY === 0) {
        setIsDragging(false);
      }
    };

    const handleDrop = (e: DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      
      if (e.dataTransfer?.files && e.dataTransfer.files.length > 0) {
        const file = e.dataTransfer.files[0];
        playThump();
        setDroppedDocument({
          name: file.name,
          size: (file.size / 1024).toFixed(2) + ' KB',
          type: file.type || 'text/plain',
          timestamp: new Date().toLocaleTimeString()
        });
        
        // Auto-trigger Intent Mapping based on file drop
        setActiveContext('legal');
      }
    };

    window.addEventListener('dragover', handleDragOver);
    window.addEventListener('dragleave', handleDragLeave);
    window.addEventListener('drop', handleDrop);

    return () => {
      window.removeEventListener('dragover', handleDragOver);
      window.removeEventListener('dragleave', handleDragLeave);
      window.removeEventListener('drop', handleDrop);
    };
  }, [setDroppedDocument, setActiveContext]);

  return (
    <>
      {children}
      <AnimatePresence>
        {isDragging && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-magenta/10 backdrop-blur-sm border-4 border-magenta border-dashed flex items-center justify-center pointer-events-none m-4 rounded-2xl"
          >
            <div className="text-center bg-surface/80 p-12 rounded-2xl border border-magenta/30 shadow-[0_0_50px_rgba(255,0,255,0.2)]">
              <div className="relative inline-block mb-6">
                <FileText size={80} className="text-magenta relative z-10" />
                <ScanLine size={80} className="text-cyan absolute inset-0 animate-pulse mix-blend-screen" />
              </div>
              <h2 className="text-4xl font-bold text-glow-magenta mb-2">Forensic Audit HUD</h2>
              <p className="text-text-secondary font-mono">Drop document to initiate heuristic scan...</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
