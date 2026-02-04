import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, FileText, Clock, ArrowRight } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CommandPalette({ isOpen, onClose }: CommandPaletteProps) {
  const { pages, setCurrentPage } = useWorkspace();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const resultsRef = useRef<HTMLDivElement>(null);

  const allPages = Object.values(pages);
  
  // Enhanced filtering with content matching
  const filteredPages = query
    ? allPages.filter(page => {
        const lowerQuery = query.toLowerCase();
        const titleMatch = page.title.toLowerCase().includes(lowerQuery);
        const contentMatch = page.blocks.some(block => 
          block.content.toLowerCase().includes(lowerQuery)
        );
        return titleMatch || contentMatch;
      }).sort((a, b) => {
        // Prioritize title matches over content matches
        const aTitleMatch = a.title.toLowerCase().includes(query.toLowerCase());
        const bTitleMatch = b.title.toLowerCase().includes(query.toLowerCase());
        if (aTitleMatch && !bTitleMatch) return -1;
        if (!aTitleMatch && bTitleMatch) return 1;
        return b.lastEdited.getTime() - a.lastEdited.getTime();
      }).slice(0, 8) // Limit to 8 results
    : allPages
        .sort((a, b) => b.lastEdited.getTime() - a.lastEdited.getTime())
        .slice(0, 8); // Show 8 recent pages
  
  // Get content snippet for a page
  const getContentSnippet = (page: typeof pages[string]) => {
    if (!query) return null;
    
    const lowerQuery = query.toLowerCase();
    const matchingBlock = page.blocks.find(block => 
      block.content.toLowerCase().includes(lowerQuery)
    );
    
    if (!matchingBlock) return null;
    
    const content = matchingBlock.content;
    const matchIndex = content.toLowerCase().indexOf(lowerQuery);
    
    if (matchIndex === -1) return null;
    
    // Get context around the match
    const start = Math.max(0, matchIndex - 30);
    const end = Math.min(content.length, matchIndex + query.length + 30);
    
    let snippet = content.slice(start, end);
    if (start > 0) snippet = '...' + snippet;
    if (end < content.length) snippet = snippet + '...';
    
    return snippet;
  };
  
  // Highlight matching text
  const highlightMatch = (text: string, query: string) => {
    if (!query) return text;
    
    const parts = text.split(new RegExp(`(${query})`, 'gi'));
    return parts.map((part, index) => 
      part.toLowerCase() === query.toLowerCase() 
        ? <mark key={index} className="bg-yellow-200 text-gray-900 rounded px-0.5">{part}</mark>
        : part
    );
  };

  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      setSelectedIndex(0);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev => Math.min(prev + 1, filteredPages.length - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => Math.max(prev - 1, 0));
      } else if (e.key === 'Enter' && filteredPages[selectedIndex]) {
        e.preventDefault();
        setCurrentPage(filteredPages[selectedIndex].id);
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, selectedIndex, filteredPages, setCurrentPage, onClose]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-24 px-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.12 }}
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Palette */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 8 }}
            transition={{ duration: 0.16 }}
            className="relative bg-white rounded-xl shadow-2xl w-full max-w-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Search input */}
            <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-200">
              <Search className="w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search pages..."
                className="flex-1 outline-none text-base"
                autoFocus
              />
              <kbd className="px-2 py-1 text-xs bg-gray-100 rounded border border-gray-300">
                Esc
              </kbd>
            </div>

            {/* Results */}
            <div className="max-h-96 overflow-y-auto p-2" ref={resultsRef}>
              {!query && (
                <div className="px-3 py-2 text-xs text-gray-500">
                  RECENT PAGES
                </div>
              )}

              {filteredPages.length === 0 ? (
                <div className="text-center py-12">
                  <Search className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-sm text-gray-500">No pages found</p>
                  {query && (
                    <p className="text-xs text-gray-400 mt-1">
                      Try a different search term
                    </p>
                  )}
                </div>
              ) : (
                filteredPages.map((page, index) => {
                  const isSelected = index === selectedIndex;
                  const snippet = getContentSnippet(page);
                  
                  return (
                    <motion.button
                      key={page.id}
                      onClick={() => {
                        setCurrentPage(page.id);
                        onClose();
                      }}
                      onMouseEnter={() => setSelectedIndex(index)}
                      className={`
                        w-full flex items-start gap-3 px-3 py-2.5 rounded-lg
                        transition-all duration-120 ease-out text-left
                        ${isSelected
                          ? 'bg-[var(--workspace-accent)]/10 border-l-2 border-[var(--workspace-accent)]'
                          : 'hover:bg-gray-50 border-l-2 border-transparent'
                        }
                      `}
                      animate={isSelected ? { x: 2 } : { x: 0 }}
                      transition={{ duration: 0.12 }}
                    >
                      {/* Icon */}
                      <div className="pt-0.5">
                        <FileText className={`w-4 h-4 flex-shrink-0 ${isSelected ? 'text-[var(--workspace-accent)]' : 'text-gray-400'}`} />
                      </div>
                      
                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm truncate mb-0.5 ${isSelected ? 'font-medium' : ''}`}>
                          {highlightMatch(page.title || 'Untitled', query)}
                        </p>
                        {snippet ? (
                          <p className="text-xs text-gray-500 line-clamp-1">
                            {highlightMatch(snippet, query)}
                          </p>
                        ) : (
                          <p className="text-xs text-gray-500">
                            {page.blocks.length} block{page.blocks.length !== 1 ? 's' : ''}
                          </p>
                        )}
                      </div>
                      
                      {/* Right indicator */}
                      <div className="flex items-center gap-2 flex-shrink-0 pt-0.5">
                        {!query && (
                          <Clock className="w-3.5 h-3.5 text-gray-300" />
                        )}
                        <AnimatePresence>
                          {isSelected && (
                            <motion.div
                              initial={{ opacity: 0, x: -4 }}
                              animate={{ opacity: 1, x: 0 }}
                              exit={{ opacity: 0, x: -4 }}
                              transition={{ duration: 0.12 }}
                            >
                              <ArrowRight className="w-4 h-4 text-[var(--workspace-accent)]" />
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </motion.button>
                  );
                })
              )}
            </div>

            {/* Footer hint */}
            <div className="flex items-center justify-between px-4 py-2 border-t border-gray-200 bg-gray-50 text-xs text-gray-500">
              <div className="flex items-center gap-4">
                <span>
                  <kbd className="px-1.5 py-0.5 bg-white rounded border border-gray-300">↑</kbd>{' '}
                  <kbd className="px-1.5 py-0.5 bg-white rounded border border-gray-300">↓</kbd>{' '}
                  to navigate
                </span>
                <span>
                  <kbd className="px-1.5 py-0.5 bg-white rounded border border-gray-300">↵</kbd>{' '}
                  to select
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}