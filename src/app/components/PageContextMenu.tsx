import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FileEdit, FolderInput, Archive } from 'lucide-react';

interface PageContextMenuProps {
  isOpen: boolean;
  position: { x: number; y: number };
  onClose: () => void;
  onRename: () => void;
  onMove: () => void;
  onArchive: () => void;
}

export function PageContextMenu({
  isOpen,
  position,
  onClose,
  onRename,
  onMove,
  onArchive,
}: PageContextMenuProps) {
  React.useEffect(() => {
    if (isOpen) {
      const handleClickOutside = (e: MouseEvent) => {
        const target = e.target as HTMLElement;
        if (!target.closest('[data-context-menu]')) {
          onClose();
        }
      };

      // Small delay to prevent immediate close from the same click that opened it
      setTimeout(() => {
        document.addEventListener('click', handleClickOutside);
      }, 10);

      return () => document.removeEventListener('click', handleClickOutside);
    }
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.12 }}
            className="fixed inset-0 z-40"
            onClick={onClose}
          />

          {/* Menu */}
          <motion.div
            data-context-menu
            initial={{ opacity: 0, y: -4, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.95 }}
            transition={{ duration: 0.12 }}
            style={{
              position: 'fixed',
              left: position.x,
              top: position.y,
              zIndex: 50,
            }}
            className="bg-white rounded-lg shadow-xl border border-gray-200 overflow-hidden min-w-[180px]"
          >
            <div className="py-1">
              <MenuItem
                icon={<FileEdit className="w-4 h-4" />}
                label="Rename"
                onClick={() => {
                  onRename();
                  onClose();
                }}
              />
              <MenuItem
                icon={<FolderInput className="w-4 h-4" />}
                label="Move"
                onClick={() => {
                  onMove();
                  onClose();
                }}
              />
              <div className="border-t border-gray-100 my-1" />
              <MenuItem
                icon={<Archive className="w-4 h-4" />}
                label="Archive"
                onClick={() => {
                  onArchive();
                  onClose();
                }}
                variant="danger"
              />
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

interface MenuItemProps {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  variant?: 'default' | 'danger';
}

function MenuItem({ icon, label, onClick, variant = 'default' }: MenuItemProps) {
  return (
    <motion.button
      onClick={onClick}
      whileHover={{ backgroundColor: variant === 'danger' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(0,0,0,0.05)' }}
      transition={{ duration: 0.12 }}
      className={`
        w-full px-3 py-2 text-left text-sm flex items-center gap-3
        transition-colors duration-120
        ${variant === 'danger' ? 'text-red-600' : 'text-gray-700'}
      `}
    >
      {icon}
      {label}
    </motion.button>
  );
}
