import { motion, AnimatePresence } from 'motion/react';
import { FileText, Search, Plus, Edit2, Trash2, Copy, History, Tag, Eye } from 'lucide-react';
import { useState } from 'react';
import { cn } from '../lib/utils';

// Mock Data
const PROMPTS = [
  {
    id: 'p-1',
    name: 'Legal Doc Summarizer',
    description: 'Extracts key clauses and liabilities from standard NDAs.',
    tags: ['legal', 'summarization', 'v2'],
    version: '2.1.0',
    updatedAt: '2026-03-25T14:30:00Z',
    content: 'You are an expert legal AI. Analyze the following document and extract:\n1. Parties involved\n2. Key liabilities\n3. Termination clauses\n\nDocument:\n{{document}}',
    variables: ['document']
  },
  {
    id: 'p-2',
    name: 'Code Reviewer (Strict)',
    description: 'Analyzes PRs for security vulnerabilities and style violations.',
    tags: ['engineering', 'security', 'v1'],
    version: '1.4.2',
    updatedAt: '2026-03-24T09:15:00Z',
    content: 'Review the following code diff. Focus ONLY on:\n- OWASP Top 10 vulnerabilities\n- Memory leaks\n- Unhandled exceptions\n\nDiff:\n{{diff}}',
    variables: ['diff']
  },
  {
    id: 'p-3',
    name: 'Customer Support Triage',
    description: 'Categorizes incoming tickets and suggests initial responses.',
    tags: ['support', 'classification'],
    version: '3.0.1',
    updatedAt: '2026-03-26T08:00:00Z',
    content: 'Categorize the following customer ticket into one of: [Billing, Technical, Feature Request, Other]. Then draft a polite 2-sentence response.\n\nTicket:\n{{ticket_body}}',
    variables: ['ticket_body']
  }
];

export function Prompts() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPromptId, setSelectedPromptId] = useState<string | null>(PROMPTS[0].id);
  const [isEditing, setIsEditing] = useState(false);

  const filteredPrompts = PROMPTS.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const selectedPrompt = PROMPTS.find(p => p.id === selectedPromptId);

  return (
    <div className="h-full flex flex-col space-y-6">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end shrink-0 gap-4 md:gap-0">
        <div>
          <h1 className="text-2xl md:text-3xl font-headline font-bold tracking-tight text-glow-cyan flex items-center gap-3 uppercase">
            <FileText className="text-cyan" size={28} />
            Prompt Registry
          </h1>
          <p className="text-sm md:text-base text-text-secondary mt-2 font-mono">Manage, version, and test AI prompt templates.</p>
        </div>
        
        <button className="flex items-center gap-2 px-4 py-2 bg-cyan/10 text-cyan border border-cyan/30 rounded-lg font-bold uppercase tracking-wider hover:bg-cyan hover:text-background hover:shadow-[0_0_20px_rgba(0,255,255,0.5)] transition-all text-xs font-mono shadow-[0_0_10px_rgba(0,255,255,0.2)]">
          <Plus size={16} /> New_Template
        </button>
      </header>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-0">
        {/* Left Pane: Prompt List (30%) */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-4 chitin-panel flex flex-col overflow-hidden h-[400px] lg:h-auto shadow-[inset_0_0_30px_rgba(0,0,0,0.5)] border border-border/50 relative"
        >
          {/* Background texture */}
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.02] pointer-events-none"></div>

          <div className="p-4 border-b border-border/50 bg-background/50 relative z-10">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={16} />
              <input 
                type="text"
                placeholder="SEARCH_TEMPLATES..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-surface border border-border/50 rounded-lg pl-9 pr-4 py-2 text-sm text-text-primary placeholder:text-text-muted/50 focus:outline-none focus:border-cyan/50 focus:ring-1 focus:ring-cyan/50 transition-all font-mono uppercase tracking-wider shadow-inner"
              />
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto p-2 space-y-2 scrollbar-thin relative z-10">
            {filteredPrompts.length === 0 ? (
              <div className="p-8 text-center text-text-muted text-sm font-mono uppercase tracking-wider">No templates found.</div>
            ) : (
              filteredPrompts.map((prompt) => (
                <button
                  key={prompt.id}
                  onClick={() => { setSelectedPromptId(prompt.id); setIsEditing(false); }}
                  className={cn(
                    "w-full text-left p-4 rounded-lg border transition-all duration-200 liquid-hover",
                    selectedPromptId === prompt.id 
                      ? "bg-cyan/5 border-cyan/50 shadow-[inset_0_0_20px_rgba(0,255,255,0.1)]" 
                      : "bg-surface/30 border-border/30 hover:bg-surface/50 hover:border-border/50"
                  )}
                >
                  <div className="flex justify-between items-start mb-1">
                    <span className={cn(
                      "font-headline font-bold truncate pr-2 uppercase tracking-wide transition-colors",
                      selectedPromptId === prompt.id ? "text-glow-cyan text-cyan" : "text-text-primary"
                    )}>{prompt.name}</span>
                    <span className="text-[10px] font-mono text-cyan bg-cyan/10 px-1.5 py-0.5 rounded border border-cyan/30 shrink-0 shadow-[0_0_10px_rgba(0,255,255,0.2)]">
                      v{prompt.version}
                    </span>
                  </div>
                  <p className="text-xs text-text-muted line-clamp-2 mb-3 font-mono leading-relaxed">{prompt.description}</p>
                  <div className="flex flex-wrap gap-1">
                    {prompt.tags.map(tag => (
                      <span key={tag} className="text-[9px] uppercase tracking-wider font-bold text-text-secondary bg-surface/50 px-1.5 py-0.5 rounded border border-border/50 shadow-sm">
                        {tag}
                      </span>
                    ))}
                  </div>
                </button>
              ))
            )}
          </div>
        </motion.div>

        {/* Right Pane: Editor / Viewer (70%) */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-8 chitin-panel flex flex-col overflow-hidden h-[600px] lg:h-auto relative shadow-[inset_0_0_30px_rgba(0,0,0,0.5)] border border-border/50"
        >
          {/* Background texture */}
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.02] pointer-events-none"></div>

          {selectedPrompt ? (
            <>
              <div className="p-4 border-b border-border/50 bg-background/50 flex flex-wrap justify-between items-center gap-4 relative z-10">
                <div>
                  <h2 className="text-lg font-headline font-bold text-text-primary flex items-center gap-2 uppercase tracking-wide">
                    {selectedPrompt.name}
                    <span className="text-[10px] font-mono text-cyan bg-cyan/10 px-2 py-0.5 rounded border border-cyan/30 shadow-[0_0_10px_rgba(0,255,255,0.2)]">
                      v{selectedPrompt.version}
                    </span>
                  </h2>
                  <p className="text-[10px] text-text-muted mt-1 font-mono uppercase tracking-wider">Last updated: {new Date(selectedPrompt.updatedAt).toLocaleString()}</p>
                </div>
                
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => setIsEditing(!isEditing)}
                    className={cn(
                      "flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all border font-mono",
                      isEditing 
                        ? "bg-cyan/10 text-cyan border-cyan/30 shadow-[0_0_10px_rgba(0,255,255,0.2)]" 
                        : "bg-surface text-text-secondary border-border/50 hover:bg-surface-hover hover:text-text-primary"
                    )}
                  >
                    {isEditing ? <Eye size={14} /> : <Edit2 size={14} />}
                    {isEditing ? 'Preview' : 'Edit'}
                  </button>
                  <button className="p-1.5 text-text-muted hover:text-cyan rounded-lg hover:bg-cyan/10 transition-colors border border-transparent hover:border-cyan/30">
                    <History size={16} />
                  </button>
                  <button className="p-1.5 text-text-muted hover:text-magenta rounded-lg hover:bg-magenta/10 transition-colors border border-transparent hover:border-magenta/30">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
              
              <div className="flex-1 overflow-y-auto p-6 scrollbar-thin flex flex-col gap-6 relative z-10">
                {/* Metadata Section */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-text-muted uppercase tracking-wider mb-1 font-mono">Description</label>
                    {isEditing ? (
                      <input 
                        type="text" 
                        defaultValue={selectedPrompt.description}
                        className="w-full bg-surface border border-border/50 rounded p-2 text-xs text-text-primary focus:border-cyan/50 focus:outline-none font-mono shadow-inner"
                      />
                    ) : (
                      <p className="text-xs text-text-secondary font-mono leading-relaxed">{selectedPrompt.description}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-text-muted uppercase tracking-wider mb-1 font-mono">Tags</label>
                    {isEditing ? (
                      <input 
                        type="text" 
                        defaultValue={selectedPrompt.tags.join(', ')}
                        className="w-full bg-surface border border-border/50 rounded p-2 text-xs text-text-primary focus:border-cyan/50 focus:outline-none font-mono shadow-inner"
                      />
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {selectedPrompt.tags.map(tag => (
                          <span key={tag} className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-text-secondary bg-surface/50 px-2 py-1 rounded border border-border/50 shadow-sm">
                            <Tag size={10} /> {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Variables Section */}
                <div>
                  <label className="block text-[10px] font-bold text-text-muted uppercase tracking-wider mb-2 font-mono">Required Variables</label>
                  <div className="flex flex-wrap gap-2">
                    {selectedPrompt.variables.map(v => (
                      <code key={v} className="text-[10px] font-bold uppercase tracking-wider font-mono text-amber-500 bg-amber-500/10 px-2 py-1 rounded border border-amber-500/30 shadow-[0_0_10px_rgba(245,158,11,0.2)]">
                        {`{{${v}}}`}
                      </code>
                    ))}
                    {selectedPrompt.variables.length === 0 && (
                      <span className="text-xs text-text-muted italic font-mono uppercase tracking-wider">No variables defined.</span>
                    )}
                  </div>
                </div>

                {/* Content Editor */}
                <div className="flex-1 flex flex-col min-h-[300px]">
                  <div className="flex justify-between items-end mb-2">
                    <label className="block text-[10px] font-bold text-text-muted uppercase tracking-wider font-mono">Template Content</label>
                    <button className="text-[10px] font-bold uppercase tracking-wider font-mono flex items-center gap-1 text-text-muted hover:text-cyan transition-colors">
                      <Copy size={12} /> Copy
                    </button>
                  </div>
                  
                  <div className="flex-1 relative rounded-lg border border-border/50 overflow-hidden bg-background/80 shadow-inner">
                    {/* Line numbers background */}
                    <div className="absolute left-0 top-0 bottom-0 w-10 bg-surface/80 border-r border-border/50 pointer-events-none" />
                    
                    {isEditing ? (
                      <textarea 
                        defaultValue={selectedPrompt.content}
                        className="w-full h-full bg-transparent text-xs font-mono text-text-primary p-4 pl-14 resize-none focus:outline-none focus:ring-1 focus:ring-cyan/50 leading-relaxed"
                        spellCheck={false}
                      />
                    ) : (
                      <pre className="w-full h-full p-4 pl-14 text-xs font-mono text-text-primary overflow-auto whitespace-pre-wrap leading-relaxed">
                        {selectedPrompt.content.split(/(\{\{[^}]+\}\})/).map((part, i) => {
                          if (part.startsWith('{{') && part.endsWith('}}')) {
                            return <span key={i} className="text-amber-500 bg-amber-500/10 px-1 rounded border border-amber-500/20">{part}</span>;
                          }
                          return <span key={i}>{part}</span>;
                        })}
                      </pre>
                    )}
                  </div>
                </div>
                
                {isEditing && (
                  <div className="flex justify-end gap-3 pt-4 border-t border-border/50">
                    <button 
                      onClick={() => setIsEditing(false)}
                      className="px-4 py-2 rounded-lg text-[10px] font-bold uppercase tracking-wider text-text-secondary hover:bg-surface transition-colors font-mono border border-transparent hover:border-border/50"
                    >
                      Cancel
                    </button>
                    <button className="px-4 py-2 bg-cyan/10 text-cyan border border-cyan/30 rounded-lg text-[10px] font-bold uppercase tracking-wider hover:bg-cyan hover:text-background hover:shadow-[0_0_20px_rgba(0,255,255,0.5)] transition-all font-mono shadow-[0_0_10px_rgba(0,255,255,0.2)]">
                      Save_Changes
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="h-full flex items-center justify-center text-text-muted font-mono uppercase tracking-wider text-sm relative z-10">
              Select a template to view details.
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
