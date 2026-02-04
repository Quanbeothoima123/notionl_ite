import React, { useState, useEffect } from 'react';
import { Toaster } from 'sonner';
import { WorkspaceProvider, useWorkspace } from './context/WorkspaceContext';
import { SignIn } from './components/SignIn';
import { SignUp } from './components/SignUp';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { HomePage } from './components/HomePage';
import { PageEditor } from './components/PageEditor';
import { CommandPalette } from './components/CommandPalette';

function AppContent() {
  const { user, currentPageId } = useWorkspace();
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [showCommandPalette, setShowCommandPalette] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Cmd/Ctrl + K for command palette
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setShowCommandPalette(true);
      }
    };

    if (user) {
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [user]);

  // Handle scroll detection for top bar shadow
  useEffect(() => {
    if (!user) return;

    const mainContent = document.getElementById('main-content');
    if (!mainContent) return;

    const handleScroll = () => {
      setIsScrolled(mainContent.scrollTop > 10);
    };

    mainContent.addEventListener('scroll', handleScroll);
    return () => mainContent.removeEventListener('scroll', handleScroll);
  }, [user, currentPageId]);

  // Not authenticated - show auth screens
  if (!user) {
    return authMode === 'signin' ? (
      <SignIn onSwitchToSignUp={() => setAuthMode('signup')} />
    ) : (
      <SignUp onSwitchToSignIn={() => setAuthMode('signin')} />
    );
  }

  // Authenticated - show main app
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      
      <main className="flex-1 flex flex-col overflow-hidden">
        <TopBar 
          onOpenSearch={() => setShowCommandPalette(true)} 
          onScroll={isScrolled}
        />
        
        <div id="main-content" className="flex-1 overflow-y-auto">
          {currentPageId ? (
            <PageEditor onOpenSlashMenu={() => setShowCommandPalette(true)} />
          ) : (
            <HomePage onOpenSearch={() => setShowCommandPalette(true)} />
          )}
        </div>
      </main>

      <CommandPalette
        isOpen={showCommandPalette}
        onClose={() => setShowCommandPalette(false)}
      />

      <Toaster position="bottom-left" />
    </div>
  );
}

export default function App() {
  return (
    <WorkspaceProvider>
      <AppContent />
    </WorkspaceProvider>
  );
}