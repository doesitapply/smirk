import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';
import { GlobalTerminal } from './GlobalTerminal';
import { DocumentDropZone } from './DocumentDropZone';
import { ForensicHud } from './ForensicHud';
import { GhostFolderModal } from './GhostFolderModal';
import { CommandPalette } from './CommandPalette';
import { useStore } from '../store/useStore';
import { useHotkeys } from '../hooks/useHotkeys';
import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { motion } from 'motion/react';

export function Layout() {
  const { fetchConfig, toggleTerminal, toggleCommandPalette } = useStore();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    fetchConfig();
  }, [fetchConfig]);

  // Global hotkey to toggle terminal (L)
  useHotkeys('l', () => {
    toggleTerminal();
  });

  // Global hotkey to toggle command palette (Cmd+K)
  useHotkeys('meta+k', (e) => {
    e.preventDefault();
    toggleCommandPalette();
  });
  useHotkeys('ctrl+k', (e) => {
    e.preventDefault();
    toggleCommandPalette();
  });

  return (
    <DocumentDropZone>
      <div className="flex h-screen w-full overflow-hidden bg-background text-text-primary liquid-bg relative font-body">
        <div className="scanlines" />
        
        {/* Abyssal Light Nodes */}
        <div className="light-node w-[400px] h-[400px] top-[-10%] left-[10%] opacity-40 biolume-pulse" style={{ animationDelay: '-1s' }} />
        <div className="light-node w-[300px] h-[300px] bottom-[5%] right-[15%] opacity-30 biolume-pulse" style={{ animationDelay: '-3s' }} />
        <div className="light-node w-[500px] h-[500px] top-[40%] right-[-5%] opacity-20 biolume-pulse" style={{ animationDelay: '-5s' }} />

        {/* Mobile Header */}
        <div className="md:hidden absolute top-0 left-0 right-0 h-16 bg-background/60 backdrop-blur-2xl z-50 flex items-center justify-between px-4 border-b border-primary/10">
          <div className="flex items-center gap-2 text-primary font-bold tracking-widest font-headline glow-text">
            OPENCLAW
          </div>
          <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="text-primary p-2">
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Sidebar */}
        <div className={`fixed inset-y-0 left-0 z-40 w-64 transform ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'} md:relative md:translate-x-0 transition-transform duration-300 ease-in-out`}>
          <Sidebar onCloseMobile={() => setIsMobileMenuOpen(false)} />
        </div>

        <div className="flex-1 flex flex-col min-w-0 relative z-10 pt-16 md:pt-0">
          <TopBar />
          <main className="flex-1 overflow-y-auto overflow-x-hidden p-4 md:p-6 lg:p-8 scrollbar-thin pb-32 relative">
            <div className="max-w-7xl mx-auto w-full h-full relative z-10">
              <Outlet />
            </div>
          </main>
          <GlobalTerminal />
          <ForensicHud />
          <GhostFolderModal />
          <CommandPalette />
        </div>
      </div>
    </DocumentDropZone>
  );
}
