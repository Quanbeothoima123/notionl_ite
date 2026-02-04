import React, { useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { LogOut, User, Mail } from 'lucide-react';

interface AccountMenuProps {
  isOpen: boolean;
  onClose: () => void;
  anchorEl: HTMLElement | null;
  userName: string;
  userEmail: string;
  userAvatar?: string;
  onLogout: () => void;
}

export function AccountMenu({
  isOpen,
  onClose,
  anchorEl,
  userName,
  userEmail,
  userAvatar,
  onLogout,
}: AccountMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(e.target as Node) &&
        anchorEl &&
        !anchorEl.contains(e.target as Node)
      ) {
        onClose();
      }
    };

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, onClose, anchorEl]);

  // Calculate position based on anchor element
  const getPosition = () => {
    if (!anchorEl) return { top: 0, left: 0 };

    const rect = anchorEl.getBoundingClientRect();
    return {
      top: rect.bottom + 8,
      left: rect.left,
    };
  };

  const position = getPosition();

  const handleLogoutClick = () => {
    onLogout();
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          ref={menuRef}
          className="fixed z-50"
          style={{
            top: `${position.top}px`,
            left: `${position.left}px`,
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="bg-white rounded-xl shadow-2xl border border-gray-200 
              overflow-hidden min-w-[280px] max-w-[320px]"
          >
            {/* User info section */}
            <div className="px-4 py-3 border-b border-gray-100">
              <div className="flex items-start gap-3">
                {/* Avatar */}
                <div className="w-10 h-10 rounded-full bg-[var(--workspace-accent)] 
                  text-white flex items-center justify-center font-semibold flex-shrink-0">
                  {userAvatar ? (
                    <img 
                      src={userAvatar} 
                      alt={userName}
                      className="w-full h-full rounded-full object-cover"
                    />
                  ) : (
                    <span className="text-sm">
                      {userName.charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>

                {/* User details */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900 truncate">
                    {userName}
                  </p>
                  <p className="text-xs text-gray-500 truncate mt-0.5 flex items-center gap-1.5">
                    <Mail className="w-3 h-3 flex-shrink-0" />
                    {userEmail}
                  </p>
                </div>
              </div>
            </div>

            {/* Menu items */}
            <div className="py-1">
              <button
                onClick={handleLogoutClick}
                className="w-full px-4 py-2.5 flex items-center gap-3
                  text-left text-sm text-gray-700
                  hover:bg-gray-50 transition-colors duration-120
                  group"
              >
                <LogOut className="w-4 h-4 text-gray-500 group-hover:text-red-600 
                  transition-colors duration-120" />
                <span className="group-hover:text-red-600 transition-colors duration-120 font-medium">
                  Log out
                </span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
