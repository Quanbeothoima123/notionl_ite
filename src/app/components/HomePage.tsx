import React from 'react';
import { motion } from 'motion/react';
import { Plus, Search, FileText, Clock, Sparkles, ChevronRight } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';

interface HomePageProps {
  onOpenSearch: () => void;
}

export function HomePage({ onOpenSearch }: HomePageProps) {
  const { pages, createPage, setCurrentPage } = useWorkspace();

  const allPages = Object.values(pages);
  const recentPages = allPages
    .sort((a, b) => b.lastEdited.getTime() - a.lastEdited.getTime())
    .slice(0, 6);

  const handleNewPage = () => {
    const newPageId = createPage();
    setCurrentPage(newPageId);
  };

  const formatRelativeTime = (date: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="flex-1 bg-[var(--workspace-canvas-bg)]">
      <div className="max-w-4xl mx-auto p-12">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.16 }}
        >
          {/* Header */}
          <h1 className="text-4xl mb-8">All pages</h1>

          {/* Quick actions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12">
            {/* New page */}
            <motion.button
              onClick={handleNewPage}
              whileHover={{ y: -2, boxShadow: '0 8px 16px rgba(0,0,0,0.1)' }}
              transition={{ duration: 0.12 }}
              className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 
                text-left transition-all duration-120 ease-out"
            >
              <div className="w-10 h-10 bg-[var(--workspace-accent)] rounded-lg 
                flex items-center justify-center mb-3">
                <Plus className="w-5 h-5 text-white" />
              </div>
              <h3 className="text-lg mb-1">New page</h3>
              <p className="text-sm text-gray-500">Create a blank page</p>
            </motion.button>

            {/* Search */}
            <motion.button
              onClick={onOpenSearch}
              whileHover={{ y: -2, boxShadow: '0 8px 16px rgba(0,0,0,0.1)' }}
              transition={{ duration: 0.12 }}
              className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 
                text-left transition-all duration-120 ease-out"
            >
              <div className="w-10 h-10 bg-gray-100 rounded-lg 
                flex items-center justify-center mb-3">
                <Search className="w-5 h-5 text-gray-600" />
              </div>
              <h3 className="text-lg mb-1">Search</h3>
              <p className="text-sm text-gray-500">
                Find pages quickly{' '}
                <kbd className="px-1.5 py-0.5 text-xs bg-gray-100 rounded border border-gray-300">
                  ⌘K
                </kbd>
              </p>
            </motion.button>

            {/* Templates - disabled with "Soon" badge */}
            <motion.div
              whileHover={{ y: -2, boxShadow: '0 8px 16px rgba(0,0,0,0.1)' }}
              transition={{ duration: 0.12 }}
              className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 
                text-left opacity-60 cursor-not-allowed relative"
            >
              <div className="w-10 h-10 bg-purple-100 rounded-lg 
                flex items-center justify-center mb-3">
                <Sparkles className="w-5 h-5 text-purple-600" />
              </div>
              <div className="flex items-center gap-2 mb-1">
                <h3 className="text-lg">Templates</h3>
                <span className="px-2 py-0.5 bg-purple-100 text-purple-700 text-xs rounded-full">
                  Soon
                </span>
              </div>
              <p className="text-sm text-gray-500">Start with a template</p>
            </motion.div>
          </div>

          {/* Recent pages section */}
          {allPages.length === 0 ? (
            // Empty state
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.16, delay: 0.1 }}
              className="bg-white rounded-xl p-16 shadow-sm border border-gray-200 text-center"
            >
              {/* Empty illustration */}
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.2, delay: 0.15 }}
                className="mb-6"
              >
                <div className="w-32 h-32 mx-auto bg-gradient-to-br from-gray-50 to-gray-100 
                  rounded-full flex items-center justify-center relative overflow-hidden"
                >
                  {/* Animated background circles */}
                  <motion.div
                    animate={{ 
                      scale: [1, 1.2, 1],
                      opacity: [0.3, 0.5, 0.3]
                    }}
                    transition={{ 
                      duration: 3,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                    className="absolute w-24 h-24 bg-[var(--workspace-accent)] rounded-full blur-2xl"
                  />
                  <FileText className="w-16 h-16 text-gray-300 relative z-10" />
                </div>
              </motion.div>

              <h3 className="text-2xl mb-2">No pages yet</h3>
              <p className="text-gray-500 mb-6 max-w-md mx-auto">
                Get started by creating your first page. You can add text, images, and more.
              </p>
              
              <motion.button
                onClick={handleNewPage}
                whileHover={{ 
                  scale: 1.02,
                  boxShadow: '0 4px 12px rgba(0,0,0,0.15)' 
                }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.12 }}
                className="px-6 py-3 bg-[var(--workspace-accent)] text-white rounded-lg 
                  hover:bg-[var(--workspace-accent-hover)] transition-all duration-120 ease-out
                  inline-flex items-center gap-2 shadow-sm"
              >
                <Plus className="w-5 h-5" />
                Create your first page
              </motion.button>
            </motion.div>
          ) : (
            // Recent pages list
            <div>
              <h2 className="text-xl mb-4">Recent</h2>
              
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                {recentPages.map((page, index) => (
                  <RecentPageItem
                    key={page.id}
                    page={page}
                    isLast={index === recentPages.length - 1}
                    onClick={() => setCurrentPage(page.id)}
                    formatTime={formatRelativeTime}
                  />
                ))}
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}

// Separate component for recent page item with hover interactions
interface RecentPageItemProps {
  page: any;
  isLast: boolean;
  onClick: () => void;
  formatTime: (date: Date) => string;
}

function RecentPageItem({ page, isLast, onClick, formatTime }: RecentPageItemProps) {
  const [isHovered, setIsHovered] = React.useState(false);

  return (
    <motion.button
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      whileHover={{ backgroundColor: 'rgba(0,0,0,0.02)' }}
      transition={{ duration: 0.12 }}
      className={`
        w-full flex items-center gap-4 px-6 py-4 text-left
        transition-all duration-120 ease-out relative
        ${!isLast ? 'border-b border-gray-100' : ''}
      `}
    >
      {/* Page icon */}
      <div className="w-10 h-10 bg-gray-50 rounded-lg flex items-center justify-center flex-shrink-0">
        <FileText className="w-5 h-5 text-gray-400" />
      </div>

      {/* Page info */}
      <div className="flex-1 min-w-0">
        <h3 className="truncate mb-0.5 text-base">{page.title || 'Untitled'}</h3>
        <p className="text-sm text-gray-500">
          {page.blocks.length} block{page.blocks.length !== 1 ? 's' : ''}
        </p>
      </div>

      {/* Timestamp */}
      <div className="flex items-center gap-2 text-sm text-gray-400 flex-shrink-0">
        <Clock className="w-4 h-4" />
        {formatTime(page.lastEdited)}
      </div>

      {/* Chevron - appears on hover */}
      <motion.div
        initial={{ opacity: 0, x: -4 }}
        animate={{ 
          opacity: isHovered ? 1 : 0,
          x: isHovered ? 0 : -4
        }}
        transition={{ duration: 0.12 }}
        className="flex-shrink-0"
      >
        <ChevronRight className="w-5 h-5 text-gray-400" />
      </motion.div>
    </motion.button>
  );
}