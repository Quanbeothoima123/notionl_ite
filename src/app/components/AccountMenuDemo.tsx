import React, { useState, useRef } from 'react';
import { AccountMenu } from './AccountMenu';
import { useWorkspace } from '../context/WorkspaceContext';

export function AccountMenuDemo() {
  const { user, signOut } = useWorkspace();
  const [isOpen, setIsOpen] = useState(true);
  const avatarRef = useRef<HTMLButtonElement>(null);

  return (
    <div className="fixed inset-0 bg-gray-50 flex items-center justify-center">
      <div className="max-w-2xl w-full p-8">
        <div className="bg-white rounded-xl shadow-lg p-8 border border-gray-200">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Account Menu Component</h1>
          <p className="text-gray-600 mb-8">
            Click the avatar below to see the account dropdown menu with fade + slide animation.
          </p>

          {/* Mock top bar with avatar */}
          <div className="bg-gray-100 rounded-lg p-4 flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[var(--workspace-accent)] flex items-center justify-center">
                <span className="text-white text-sm font-semibold">W</span>
              </div>
              <span className="font-medium text-gray-900">My Workspace</span>
            </div>

            {/* Avatar button (anchor) */}
            <button
              ref={avatarRef}
              onClick={() => setIsOpen(!isOpen)}
              className="w-10 h-10 rounded-full bg-[var(--workspace-accent)] 
                flex items-center justify-center text-white text-sm font-semibold
                hover:ring-4 hover:ring-[var(--workspace-accent)]/20
                transition-all duration-120 shadow-md hover:shadow-lg"
              title="Account menu"
            >
              {user?.name?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || 'U'}
            </button>
          </div>

          {/* Account Menu */}
          <AccountMenu
            isOpen={isOpen}
            onClose={() => setIsOpen(false)}
            anchorEl={avatarRef.current}
            userName={user?.name || 'Demo User'}
            userEmail={user?.email || 'demo@example.com'}
            onLogout={() => {
              console.log('Logging out...');
              signOut();
            }}
          />

          {/* Demo info */}
          <div className="space-y-3 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full" />
              <span className="text-gray-700">
                <strong>Open animation:</strong> Fade + slide up (160ms, spring easing)
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full" />
              <span className="text-gray-700">
                <strong>Hover state:</strong> Gray background on menu item (120ms)
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-purple-500 rounded-full" />
              <span className="text-gray-700">
                <strong>Log out:</strong> Red text/icon on hover
              </span>
            </div>
          </div>

          <button
            onClick={() => setIsOpen(true)}
            className="mt-6 w-full px-4 py-2 bg-[var(--workspace-accent)] text-white
              rounded-lg hover:bg-[var(--workspace-accent-hover)]
              transition-colors duration-120 font-medium"
          >
            Open Menu Again
          </button>
        </div>
      </div>
    </div>
  );
}
