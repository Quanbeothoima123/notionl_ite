import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Check, FileText, ChevronRight, Folder, Home } from 'lucide-react';
import { useWorkspace, Page } from '../context/WorkspaceContext';

interface MovePageModalProps {
  isOpen: boolean;
  onClose: () => void;
  pageId: string;
}

export function MovePageModal({ isOpen, onClose, pageId }: MovePageModalProps) {
  const { pages, movePage } = useWorkspace();
  const [selectedDestination, setSelectedDestination] = useState<string | null>(null);
  const [expandedPages, setExpandedPages] = useState<Set<string>>(new Set());

  const currentPage = pages[pageId];

  // Get all descendants of a page (to prevent moving to child)
  const getDescendants = (id: string): Set<string> => {
    const descendants = new Set<string>();
    const page = pages[id];
    
    if (!page) return descendants;
    
    const traverse = (pageId: string) => {
      const p = pages[pageId];
      if (!p) return;
      
      descendants.add(pageId);
      p.children.forEach(childId => traverse(childId));
    };
    
    traverse(id);
    return descendants;
  };

  const descendants = getDescendants(pageId);

  // Check if a page can be selected as destination
  const canSelectPage = (targetId: string): boolean => {
    // Can't move to itself or its descendants
    return targetId !== pageId && !descendants.has(targetId);
  };

  // Get root pages (pages without parent)
  const rootPages = Object.values(pages).filter(p => p.parentId === null);

  // Reset state when modal opens
  useEffect(() => {
    if (isOpen) {
      setSelectedDestination(null);
      // Expand the current page's ancestors
      const newExpanded = new Set<string>();
      let current = currentPage?.parentId;
      while (current) {
        newExpanded.add(current);
        current = pages[current]?.parentId || null;
      }
      setExpandedPages(newExpanded);
    }
  }, [isOpen, currentPage, pages]);

  const handleMove = () => {
    if (selectedDestination !== null) {
      movePage(pageId, selectedDestination === 'root' ? null : selectedDestination);
      onClose();
    }
  };

  const toggleExpanded = (id: string) => {
    setExpandedPages(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.12 }}
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="relative bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Move page</h2>
                <p className="text-sm text-gray-500 mt-0.5">
                  Choose a new location for "{currentPage?.title || 'Untitled'}"
                </p>
              </div>
              <button
                onClick={onClose}
                className="w-8 h-8 flex items-center justify-center rounded-lg
                  hover:bg-gray-100 transition-colors duration-120"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            {/* Tree Picker */}
            <div className="px-6 py-4 max-h-96 overflow-y-auto">
              <div className="space-y-0.5">
                {/* Root option */}
                <PageTreeItem
                  id="root"
                  label="Workspace (root)"
                  icon={<Home className="w-4 h-4" />}
                  level={0}
                  isSelected={selectedDestination === 'root'}
                  isDisabled={false}
                  canExpand={false}
                  isExpanded={false}
                  hasChildren={false}
                  onSelect={() => setSelectedDestination('root')}
                  onToggle={() => {}}
                />

                {/* Pages tree */}
                {rootPages.map(page => (
                  <PageTreeNode
                    key={page.id}
                    page={page}
                    pages={pages}
                    level={0}
                    selectedDestination={selectedDestination}
                    expandedPages={expandedPages}
                    currentPageId={pageId}
                    canSelectPage={canSelectPage}
                    onSelect={setSelectedDestination}
                    onToggle={toggleExpanded}
                  />
                ))}
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-200 bg-gray-50">
              <button
                onClick={onClose}
                className="px-4 py-2 rounded-lg text-sm font-medium text-gray-700
                  hover:bg-gray-200 transition-all duration-120"
              >
                Cancel
              </button>
              <button
                onClick={handleMove}
                disabled={selectedDestination === null}
                className={`
                  px-4 py-2 rounded-lg text-sm font-medium
                  transition-all duration-120
                  ${selectedDestination !== null
                    ? 'bg-[var(--workspace-accent)] text-white hover:bg-[var(--workspace-accent)]/90 shadow-sm'
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  }
                `}
              >
                Move
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

interface PageTreeNodeProps {
  page: Page;
  pages: Record<string, Page>;
  level: number;
  selectedDestination: string | null;
  expandedPages: Set<string>;
  currentPageId: string;
  canSelectPage: (id: string) => boolean;
  onSelect: (id: string) => void;
  onToggle: (id: string) => void;
}

function PageTreeNode({
  page,
  pages,
  level,
  selectedDestination,
  expandedPages,
  currentPageId,
  canSelectPage,
  onSelect,
  onToggle,
}: PageTreeNodeProps) {
  const hasChildren = page.children.length > 0;
  const isExpanded = expandedPages.has(page.id);
  const isSelected = selectedDestination === page.id;
  const isDisabled = !canSelectPage(page.id);
  const isCurrent = page.id === currentPageId;

  return (
    <>
      <PageTreeItem
        id={page.id}
        label={page.title || 'Untitled'}
        icon={hasChildren ? <Folder className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
        level={level}
        isSelected={isSelected}
        isDisabled={isDisabled}
        isCurrent={isCurrent}
        canExpand={hasChildren}
        isExpanded={isExpanded}
        hasChildren={hasChildren}
        onSelect={() => !isDisabled && onSelect(page.id)}
        onToggle={() => hasChildren && onToggle(page.id)}
      />

      {/* Children */}
      <AnimatePresence initial={false}>
        {isExpanded && hasChildren && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="overflow-hidden"
          >
            {page.children.map(childId => {
              const childPage = pages[childId];
              if (!childPage) return null;
              
              return (
                <PageTreeNode
                  key={childId}
                  page={childPage}
                  pages={pages}
                  level={level + 1}
                  selectedDestination={selectedDestination}
                  expandedPages={expandedPages}
                  currentPageId={currentPageId}
                  canSelectPage={canSelectPage}
                  onSelect={onSelect}
                  onToggle={onToggle}
                />
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

interface PageTreeItemProps {
  id: string;
  label: string;
  icon: React.ReactNode;
  level: number;
  isSelected: boolean;
  isDisabled: boolean;
  isCurrent?: boolean;
  canExpand: boolean;
  isExpanded: boolean;
  hasChildren: boolean;
  onSelect: () => void;
  onToggle: () => void;
}

function PageTreeItem({
  id,
  label,
  icon,
  level,
  isSelected,
  isDisabled,
  isCurrent,
  canExpand,
  isExpanded,
  hasChildren,
  onSelect,
  onToggle,
}: PageTreeItemProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`
        flex items-center gap-2 rounded-lg
        transition-all duration-120
        ${isDisabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}
        ${isSelected ? 'bg-[var(--workspace-accent)]/10' : isHovered && !isDisabled ? 'bg-gray-100' : ''}
      `}
      style={{ paddingLeft: `${level * 20 + 8}px` }}
    >
      {/* Expand/collapse chevron */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onToggle();
        }}
        className={`
          w-5 h-5 flex items-center justify-center rounded
          transition-all duration-120
          ${canExpand ? 'hover:bg-gray-200' : 'invisible'}
        `}
      >
        {canExpand && (
          <motion.div
            animate={{ rotate: isExpanded ? 90 : 0 }}
            transition={{ duration: 0.16 }}
          >
            <ChevronRight className="w-4 h-4 text-gray-500" />
          </motion.div>
        )}
      </button>

      {/* Selectable row */}
      <button
        onClick={onSelect}
        disabled={isDisabled}
        className="flex-1 flex items-center gap-2 py-2 pr-3 min-w-0"
      >
        {/* Icon */}
        <div className={`
          flex-shrink-0
          ${isSelected ? 'text-[var(--workspace-accent)]' : 'text-gray-500'}
        `}>
          {icon}
        </div>

        {/* Label */}
        <span className={`
          flex-1 text-sm truncate text-left
          ${isCurrent ? 'font-medium text-gray-900' : 'text-gray-700'}
          ${isSelected ? 'font-medium' : ''}
        `}>
          {label}
          {isCurrent && (
            <span className="ml-2 text-xs text-gray-400">(current)</span>
          )}
        </span>

        {/* Checkmark */}
        <AnimatePresence>
          {isSelected && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.12 }}
              className="flex-shrink-0"
            >
              <div className="w-5 h-5 rounded-full bg-[var(--workspace-accent)] 
                flex items-center justify-center">
                <Check className="w-3 h-3 text-white" />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </button>
    </motion.div>
  );
}
