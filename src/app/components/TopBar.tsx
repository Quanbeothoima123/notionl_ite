import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Search, Bell, Settings, PanelLeft } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';

interface TopBarProps {
  onOpenSearch: () => void;
  onScroll?: boolean;
}

export function TopBar({ onOpenSearch, onScroll = false }: TopBarProps) {
  const { user, sidebarCollapsed, toggleSidebar } = useWorkspace();
  const [showAccountMenu, setShowAccountMenu] = useState(false);

  return (
    <motion.header
      initial={{ boxShadow: 'none' }}
      animate={{ 
        boxShadow: onScroll 
          ? '0 1px 3px rgba(0,0,0,0.1)' 
          : 'none' 
      }}
      transition={{ duration: 0.16 }}
      className="h-14 bg-white border-b border-gray-200 flex items-center px-4 gap-4 sticky top-0 z-10"
    >
      {/* Expand sidebar button - only show when sidebar is collapsed */}
      {sidebarCollapsed && (
        <motion.button
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.12 }}
          onClick={toggleSidebar}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-120"
        >
          <PanelLeft className="w-5 h-5 text-gray-600" />
        </motion.button>
      )}

      {/* Search pill */}
      <motion.button
        onClick={onOpenSearch}
        whileHover={{ backgroundColor: 'rgba(0,0,0,0.03)' }}
        transition={{ duration: 0.12 }}
        className="flex-1 max-w-md flex items-center gap-3 px-4 py-2 bg-gray-50 
          rounded-full border border-gray-200 text-left transition-all duration-120"
      >
        <Search className="w-4 h-4 text-gray-400" />
        <span className="text-sm text-gray-500">Search...</span>
        <kbd className="ml-auto px-2 py-0.5 text-xs bg-white rounded border border-gray-300 text-gray-600">
          ⌘K
        </kbd>
      </motion.button>

      {/* Right side icons */}
      <div className="flex items-center gap-2 ml-auto">
        {/* Notifications (optional) */}
        <motion.button
          whileHover={{ backgroundColor: 'rgba(0,0,0,0.05)' }}
          transition={{ duration: 0.12 }}
          className="p-2 rounded-lg transition-all duration-120 relative"
          title="Notifications"
        >
          <Bell className="w-5 h-5 text-gray-600" />
          {/* Notification dot */}
          <div className="absolute top-1.5 right-1.5 w-2 h-2 bg-[var(--workspace-accent)] rounded-full" />
        </motion.button>

        {/* Settings (optional) */}
        <motion.button
          whileHover={{ backgroundColor: 'rgba(0,0,0,0.05)' }}
          transition={{ duration: 0.12 }}
          className="p-2 rounded-lg transition-all duration-120"
          title="Settings"
        >
          <Settings className="w-5 h-5 text-gray-600" />
        </motion.button>

        {/* Account avatar */}
        <div className="relative">
          <motion.button
            onClick={() => setShowAccountMenu(!showAccountMenu)}
            whileHover={{ scale: 1.05 }}
            transition={{ duration: 0.12 }}
            className="w-8 h-8 rounded-full bg-[var(--workspace-accent)] 
              flex items-center justify-center text-white text-sm ml-2
              ring-2 ring-transparent hover:ring-gray-200 transition-all duration-120"
          >
            {user?.name?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || 'U'}
          </motion.button>

          {/* Account menu dropdown - could be implemented here if needed */}
        </div>
      </div>
    </motion.header>
  );
}
