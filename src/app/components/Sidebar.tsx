import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ChevronRight, 
  ChevronDown,
  Plus, 
  FileText, 
  MoreHorizontal, 
  PanelLeftClose,
  PanelLeft,
  LogOut
} from 'lucide-react';
import { toast } from 'sonner';
import { useWorkspace } from '../context/WorkspaceContext';
import { PageContextMenu } from './PageContextMenu';
import { MovePageModal } from './MovePageModal';
import { ArchiveDialog } from './ArchiveDialog';
import { AccountMenu } from './AccountMenu';

export function Sidebar() {
  const { 
    pages, 
    currentPageId, 
    sidebarCollapsed, 
    user,
    createPage, 
    setCurrentPage,
    toggleSidebar,
    signOut,
    updatePageTitle,
    archivePage
  } = useWorkspace();

  const [expandedPages, setExpandedPages] = useState<Set<string>>(new Set());
  const [hoveredPage, setHoveredPage] = useState<string | null>(null);
  const [showAccountMenu, setShowAccountMenu] = useState(false);
  const [showWorkspaceSwitcher, setShowWorkspaceSwitcher] = useState(false);
  const [contextMenu, setContextMenu] = useState<{ pageId: string; x: number; y: number } | null>(null);
  const [movePageModal, setMovePageModal] = useState<{ pageId: string; x: number; y: number } | null>(null);
  const [archiveDialog, setArchiveDialog] = useState<{ pageId: string; x: number; y: number } | null>(null);
  const accountButtonRef = useRef<HTMLButtonElement>(null);

  const togglePageExpanded = (pageId: string) => {
    setExpandedPages(prev => {
      const next = new Set(prev);
      if (next.has(pageId)) {
        next.delete(pageId);
      } else {
        next.add(pageId);
      }
      return next;
    });
  };

  const handleNewPage = () => {
    const newPageId = createPage();
    setCurrentPage(newPageId);
  };

  const rootPages = Object.values(pages).filter(page => !page.parentId);

  const renderPageItem = (pageId: string, level: number = 0) => {
    const page = pages[pageId];
    if (!page) return null;

    const isSelected = currentPageId === pageId;
    const isExpanded = expandedPages.has(pageId);
    const hasChildren = page.children.length > 0;

    return (
      <div key={pageId}>
        <motion.div
          className={`
            flex items-center gap-2 px-3 py-1.5 rounded-lg cursor-pointer
            transition-colors duration-120 ease-out group relative
            ${isSelected 
              ? 'bg-[var(--workspace-sidebar-selected)] border-l-2 border-[var(--workspace-accent)]' 
              : 'hover:bg-[var(--workspace-sidebar-hover)]'
            }
          `}
          style={{ paddingLeft: `${12 + level * 16}px` }}
          onClick={() => setCurrentPage(pageId)}
          onMouseEnter={() => setHoveredPage(pageId)}
          onMouseLeave={() => setHoveredPage(null)}
        >
          {hasChildren && (
            <motion.button
              onClick={(e) => {
                e.stopPropagation();
                togglePageExpanded(pageId);
              }}
              animate={{ rotate: isExpanded ? 90 : 0 }}
              transition={{ duration: 0.15 }}
              className="p-0.5 hover:bg-[var(--workspace-sidebar-selected)] rounded"
            >
              <ChevronRight className="w-3.5 h-3.5 text-[var(--workspace-sidebar-muted)]" />
            </motion.button>
          )}
          {!hasChildren && <div className="w-4" />}
          
          <FileText className="w-4 h-4 text-[var(--workspace-sidebar-muted)]" />
          
          <span className={`flex-1 text-sm truncate ${
            isSelected ? 'text-[var(--workspace-sidebar-text)]' : 'text-[var(--workspace-sidebar-muted)]'
          }`}>
            {page.title || 'Untitled'}
          </span>
          
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: hoveredPage === pageId ? 1 : 0 }}
            transition={{ duration: 0.12 }}
            className="p-1 hover:bg-[var(--workspace-sidebar-selected)] rounded"
            onClick={(e) => {
              e.stopPropagation();
              const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
              setContextMenu({
                pageId,
                x: rect.right + 4,
                y: rect.top
              });
            }}
          >
            <MoreHorizontal className="w-4 h-4 text-[var(--workspace-sidebar-muted)]" />
          </motion.button>
        </motion.div>

        <AnimatePresence>
          {hasChildren && isExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="overflow-hidden"
            >
              {page.children.map(childId => renderPageItem(childId, level + 1))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  return (
    <motion.aside
      animate={{ width: sidebarCollapsed ? 0 : 260 }}
      transition={{ duration: 0.2 }}
      className="h-screen bg-[var(--workspace-sidebar-bg)] border-r border-[var(--workspace-sidebar-bg)] 
        flex flex-col overflow-hidden"
      style={{ boxShadow: '2px 0 8px rgba(0,0,0,0.1)' }}
    >
      <AnimatePresence>
        {!sidebarCollapsed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="flex-1 flex flex-col"
          >
            {/* Header */}
            <div className="p-4 border-b border-gray-700">
              {/* Workspace switcher */}
              <div className="relative mb-3">
                <motion.button
                  onClick={() => setShowWorkspaceSwitcher(!showWorkspaceSwitcher)}
                  whileHover={{ backgroundColor: 'rgba(255,255,255,0.05)' }}
                  transition={{ duration: 0.12 }}
                  className="w-full flex items-center gap-2 p-2 rounded-lg transition-colors duration-120"
                >
                  <div className="w-7 h-7 bg-[var(--workspace-accent)] rounded-lg flex items-center justify-center flex-shrink-0">
                    <span className="text-white text-sm">
                      {user?.name?.[0]?.toUpperCase() || 'W'}
                    </span>
                  </div>
                  <div className="flex-1 text-left min-w-0">
                    <p className="text-sm text-[var(--workspace-sidebar-text)] truncate">
                      {user?.name ? `${user.name}'s Workspace` : 'My Workspace'}
                    </p>
                  </div>
                  <motion.div
                    animate={{ rotate: showWorkspaceSwitcher ? 180 : 0 }}
                    transition={{ duration: 0.15 }}
                  >
                    <ChevronDown className="w-4 h-4 text-[var(--workspace-sidebar-muted)]" />
                  </motion.div>
                </motion.button>

                {/* Workspace switcher dropdown */}
                <AnimatePresence>
                  {showWorkspaceSwitcher && (
                    <motion.div
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.12 }}
                      className="absolute top-full left-2 right-2 mt-1 bg-white rounded-lg shadow-xl 
                        border border-gray-200 overflow-hidden z-50"
                    >
                      <div className="p-2">
                        <button
                          className="w-full px-3 py-2 text-left text-sm hover:bg-gray-50 
                            rounded-lg transition-colors duration-120 flex items-center gap-2 text-gray-700"
                        >
                          <div className="w-6 h-6 bg-[var(--workspace-accent)] rounded flex items-center justify-center">
                            <span className="text-white text-xs">
                              {user?.name?.[0]?.toUpperCase() || 'W'}
                            </span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm truncate">
                              {user?.name ? `${user.name}'s Workspace` : 'My Workspace'}
                            </p>
                          </div>
                          <div className="w-2 h-2 bg-[var(--workspace-accent)] rounded-full" />
                        </button>
                      </div>
                      <div className="border-t border-gray-100" />
                      <div className="p-2">
                        <button
                          className="w-full px-3 py-2 text-left text-sm hover:bg-gray-50 
                            rounded-lg transition-colors duration-120 text-gray-500 flex items-center gap-2"
                        >
                          <Plus className="w-4 h-4" />
                          Add workspace
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="flex items-center justify-end mb-3">
                <button
                  onClick={toggleSidebar}
                  className="p-1.5 hover:bg-[var(--workspace-sidebar-hover)] rounded-lg transition-colors duration-120"
                >
                  <PanelLeftClose className="w-4 h-4 text-[var(--workspace-sidebar-muted)]" />
                </button>
              </div>
              
              <button
                onClick={handleNewPage}
                className="w-full px-3 py-2 bg-[var(--workspace-accent)] hover:bg-[var(--workspace-accent-hover)]
                  text-white rounded-lg transition-all duration-120 ease-out hover:-translate-y-[1px]
                  flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" />
                New page
              </button>
            </div>

            {/* Page tree */}
            <div className="flex-1 overflow-y-auto p-2">
              {rootPages.length === 0 ? (
                <div className="text-center py-12 px-4">
                  <FileText className="w-12 h-12 text-[var(--workspace-sidebar-muted)] mx-auto mb-3 opacity-50" />
                  <p className="text-sm text-[var(--workspace-sidebar-muted)] mb-3">No pages yet</p>
                  <button
                    onClick={handleNewPage}
                    className="text-sm text-[var(--workspace-accent)] hover:underline"
                  >
                    Create your first page
                  </button>
                </div>
              ) : (
                rootPages.map(page => renderPageItem(page.id))
              )}
            </div>

            {/* Account footer */}
            <div className="p-3 border-t border-gray-700 relative">
              <button
                ref={accountButtonRef}
                onClick={() => setShowAccountMenu(!showAccountMenu)}
                className="w-full flex items-center gap-3 p-2 hover:bg-[var(--workspace-sidebar-hover)] 
                  rounded-lg transition-colors duration-120"
              >
                <div className="w-8 h-8 rounded-full bg-[var(--workspace-accent)] 
                  flex items-center justify-center text-white text-sm">
                  {user?.name?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || 'U'}
                </div>
                <div className="flex-1 text-left">
                  <p className="text-sm text-[var(--workspace-sidebar-text)] truncate">
                    {user?.name || user?.email}
                  </p>
                  <p className="text-xs text-[var(--workspace-sidebar-muted)] truncate">
                    {user?.email}
                  </p>
                </div>
              </button>

              <AnimatePresence>
                {showAccountMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.12 }}
                    className="absolute bottom-full left-3 right-3 mb-2 bg-white rounded-lg shadow-xl 
                      border border-gray-200 overflow-hidden"
                  >
                    <button
                      onClick={() => {
                        signOut();
                        setShowAccountMenu(false);
                      }}
                      className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 
                        transition-colors duration-120 flex items-center gap-2 text-gray-700"
                    >
                      <LogOut className="w-4 h-4" />
                      Log out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {sidebarCollapsed && (
        <button
          onClick={toggleSidebar}
          className="p-2 m-2 hover:bg-[var(--workspace-sidebar-hover)] rounded-lg transition-colors duration-120"
        >
          <PanelLeft className="w-5 h-5 text-[var(--workspace-sidebar-muted)]" />
        </button>
      )}

      {/* Context Menu */}
      <PageContextMenu
        isOpen={!!contextMenu}
        position={contextMenu ? { x: contextMenu.x, y: contextMenu.y } : { x: 0, y: 0 }}
        onClose={() => setContextMenu(null)}
        onRename={() => {
          if (contextMenu) {
            const newTitle = prompt('Enter new page title:', pages[contextMenu.pageId]?.title || '');
            if (newTitle !== null && newTitle.trim()) {
              updatePageTitle(contextMenu.pageId, newTitle.trim());
            }
          }
        }}
        onMove={() => {
          if (contextMenu) {
            setMovePageModal({
              pageId: contextMenu.pageId,
              x: contextMenu.x,
              y: contextMenu.y
            });
            setContextMenu(null);
          }
        }}
        onArchive={() => {
          if (contextMenu) {
            setArchiveDialog({
              pageId: contextMenu.pageId,
              x: contextMenu.x,
              y: contextMenu.y
            });
            setContextMenu(null);
          }
        }}
      />

      {/* Move Page Modal */}
      <MovePageModal
        isOpen={!!movePageModal}
        onClose={() => setMovePageModal(null)}
        pageId={movePageModal?.pageId || ''}
      />

      {/* Archive Dialog */}
      <ArchiveDialog
        isOpen={!!archiveDialog}
        onClose={() => setArchiveDialog(null)}
        pageTitle={archiveDialog ? (pages[archiveDialog.pageId]?.title || 'Untitled') : ''}
        onConfirm={() => {
          if (archiveDialog) {
            const pageTitle = pages[archiveDialog.pageId]?.title || 'Untitled';
            archivePage(archiveDialog.pageId);
            toast.success('Page archived', {
              description: `"${pageTitle}" has been moved to the archive.`,
            });
          }
        }}
      />
    </motion.aside>
  );
}