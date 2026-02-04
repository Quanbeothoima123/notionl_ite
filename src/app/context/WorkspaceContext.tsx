import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';

export interface Block {
  id: string;
  type: 'text' | 'heading1' | 'heading2' | 'heading3' | 'bullet' | 'numbered' | 'todo' | 'quote' | 'code' | 'divider' | 'image';
  content: string;
  checked?: boolean;
  level?: number;
}

export interface Page {
  id: string;
  title: string;
  blocks: Block[];
  parentId: string | null;
  children: string[];
  lastEdited: Date;
  icon?: string;
}

export interface User {
  id: string;
  email: string;
  name?: string;
}

interface WorkspaceContextType {
  user: User | null;
  pages: Record<string, Page>;
  currentPageId: string | null;
  sidebarCollapsed: boolean;
  saveStatus: 'saved' | 'saving' | 'error';
  
  // Auth
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, name?: string) => Promise<void>;
  signOut: () => void;
  
  // Pages
  createPage: (parentId?: string | null) => string;
  deletePage: (pageId: string) => void;
  archivePage: (pageId: string) => void;
  movePage: (pageId: string, newParentId: string | null) => void;
  updatePageTitle: (pageId: string, title: string) => void;
  setCurrentPage: (pageId: string | null) => void;
  
  // Blocks
  addBlock: (pageId: string, type: Block['type'], index?: number) => void;
  updateBlock: (pageId: string, blockId: string, updates: Partial<Block>) => void;
  deleteBlock: (pageId: string, blockId: string) => void;
  
  // UI
  toggleSidebar: () => void;
}

const WorkspaceContext = createContext<WorkspaceContextType | undefined>(undefined);

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [pages, setPages] = useState<Record<string, Page>>({});
  const [currentPageId, setCurrentPageId] = useState<string | null>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'error'>('saved');

  const signIn = useCallback(async (email: string, password: string) => {
    // Mock sign in - in real app would use Supabase
    await new Promise(resolve => setTimeout(resolve, 800));
    setUser({ id: '1', email, name: email.split('@')[0] });
    
    // Create sample pages with hierarchy
    const timestamp = Date.now();
    const inboxId = 'inbox-' + timestamp;
    const productId = 'product-' + timestamp;
    const mvpId = 'mvp-' + timestamp;
    const designId = 'design-' + timestamp;
    const docsId = 'docs-' + timestamp;
    
    const samplePages: Record<string, Page> = {
      [inboxId]: {
        id: inboxId,
        title: 'Inbox',
        blocks: [
          { id: '1', type: 'text', content: 'Quick notes and ideas go here. Perfect for capturing thoughts on the fly.' },
          { id: '2', type: 'bullet', content: 'Meeting notes from yesterday', level: 1 },
          { id: '3', type: 'bullet', content: 'Research links for the new project', level: 1 },
        ],
        parentId: null,
        children: [],
        lastEdited: new Date(Date.now() - 1000 * 60 * 30), // 30 mins ago
      },
      [productId]: {
        id: productId,
        title: 'Product',
        blocks: [
          { id: '1', type: 'text', content: 'Product planning and roadmap for 2026 and beyond.' },
          { id: '2', type: 'heading2', content: 'Vision', level: 2 },
          { id: '3', type: 'text', content: 'Build the best workspace collaboration tool for modern teams.' },
        ],
        parentId: null,
        children: [mvpId, designId],
        lastEdited: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
      },
      [mvpId]: {
        id: mvpId,
        title: 'MVP Notes',
        blocks: [
          { id: '1', type: 'text', content: 'MVP planning and features for initial launch.' },
          { id: '2', type: 'todo', content: 'Authentication system', checked: true },
          { id: '3', type: 'todo', content: 'Page editor with blocks', checked: true },
          { id: '4', type: 'todo', content: 'Search functionality', checked: false },
          { id: '5', type: 'code', content: 'const mvp = {\n  launch: "Q2 2026"\n};' },
        ],
        parentId: productId,
        children: [],
        lastEdited: new Date(Date.now() - 1000 * 60 * 15), // 15 mins ago
      },
      [designId]: {
        id: designId,
        title: 'Design System',
        blocks: [
          { id: '1', type: 'text', content: 'Design system components and guidelines for consistent UI.' },
          { id: '2', type: 'quote', content: 'Consistency is the foundation of great user experience.' },
          { id: '3', type: 'numbered', content: 'Colors and typography', level: 1 },
          { id: '4', type: 'numbered', content: 'Spacing and layout', level: 2 },
          { id: '5', type: 'numbered', content: 'Components library', level: 3 },
        ],
        parentId: productId,
        children: [],
        lastEdited: new Date(Date.now() - 1000 * 60 * 45), // 45 mins ago
      },
      [docsId]: {
        id: docsId,
        title: 'Docs',
        blocks: [
          { id: '1', type: 'text', content: 'Documentation and guides for the team and users.' },
          { id: '2', type: 'heading2', content: 'Getting Started', level: 2 },
          { id: '3', type: 'text', content: 'Learn how to use the workspace effectively with these quick tips.' },
        ],
        parentId: null,
        children: [],
        lastEdited: new Date(Date.now() - 1000 * 60 * 60 * 5), // 5 hours ago
      },
    };
    
    setPages(samplePages);
    setCurrentPageId(mvpId); // Start on MVP Notes
  }, []);

  const signUp = useCallback(async (email: string, password: string, name?: string) => {
    // Mock sign up
    await new Promise(resolve => setTimeout(resolve, 800));
    setUser({ id: '1', email, name: name || email.split('@')[0] });
    
    // Create a sample page
    const welcomePageId = 'welcome-' + Date.now();
    const welcomePage: Page = {
      id: welcomePageId,
      title: 'Welcome to your workspace',
      blocks: [
        { id: '1', type: 'text', content: 'Start writing by typing / for commands...' }
      ],
      parentId: null,
      children: [],
      lastEdited: new Date(),
    };
    setPages({ [welcomePageId]: welcomePage });
    setCurrentPageId(welcomePageId);
  }, []);

  const signOut = useCallback(() => {
    setUser(null);
    setPages({});
    setCurrentPageId(null);
  }, []);

  const createPage = useCallback((parentId: string | null = null): string => {
    const newPageId = 'page-' + Date.now();
    const newPage: Page = {
      id: newPageId,
      title: 'Untitled',
      blocks: [{ id: 'block-1', type: 'text', content: '' }],
      parentId,
      children: [],
      lastEdited: new Date(),
    };

    setPages(prev => {
      const updated = { ...prev, [newPageId]: newPage };
      
      // Update parent's children
      if (parentId && updated[parentId]) {
        updated[parentId] = {
          ...updated[parentId],
          children: [...updated[parentId].children, newPageId]
        };
      }
      
      return updated;
    });

    return newPageId;
  }, []);

  const deletePage = useCallback((pageId: string) => {
    setPages(prev => {
      const updated = { ...prev };
      const page = updated[pageId];
      
      if (page) {
        // Remove from parent's children
        if (page.parentId && updated[page.parentId]) {
          updated[page.parentId] = {
            ...updated[page.parentId],
            children: updated[page.parentId].children.filter(id => id !== pageId)
          };
        }
        
        // Delete children recursively
        page.children.forEach(childId => {
          delete updated[childId];
        });
        
        delete updated[pageId];
      }
      
      return updated;
    });

    if (currentPageId === pageId) {
      setCurrentPageId(null);
    }
  }, [currentPageId]);

  const archivePage = useCallback((pageId: string) => {
    // For MVP, archive is the same as delete
    deletePage(pageId);
  }, [deletePage]);

  const movePage = useCallback((pageId: string, newParentId: string | null) => {
    setPages(prev => {
      const updated = { ...prev };
      const page = updated[pageId];
      
      if (!page) return prev;
      
      // Remove from old parent
      if (page.parentId && updated[page.parentId]) {
        updated[page.parentId] = {
          ...updated[page.parentId],
          children: updated[page.parentId].children.filter(id => id !== pageId)
        };
      }
      
      // Add to new parent
      if (newParentId && updated[newParentId]) {
        updated[newParentId] = {
          ...updated[newParentId],
          children: [...updated[newParentId].children, pageId]
        };
      }
      
      // Update page's parentId
      updated[pageId] = { ...page, parentId: newParentId };
      
      return updated;
    });
  }, []);

  const updatePageTitle = useCallback((pageId: string, title: string) => {
    setSaveStatus('saving');
    setPages(prev => ({
      ...prev,
      [pageId]: prev[pageId] ? {
        ...prev[pageId],
        title,
        lastEdited: new Date()
      } : prev[pageId]
    }));
    
    setTimeout(() => setSaveStatus('saved'), 500);
  }, []);

  const setCurrentPage = useCallback((pageId: string | null) => {
    setCurrentPageId(pageId);
  }, []);

  const addBlock = useCallback((pageId: string, type: Block['type'], index?: number) => {
    setSaveStatus('saving');
    
    setPages(prev => {
      const page = prev[pageId];
      if (!page) return prev;
      
      const newBlock: Block = {
        id: 'block-' + Date.now(),
        type,
        content: '',
        ...(type === 'todo' && { checked: false })
      };
      
      const blocks = [...page.blocks];
      if (index !== undefined) {
        blocks.splice(index, 0, newBlock);
      } else {
        blocks.push(newBlock);
      }
      
      return {
        ...prev,
        [pageId]: { ...page, blocks, lastEdited: new Date() }
      };
    });
    
    setTimeout(() => setSaveStatus('saved'), 500);
  }, []);

  const updateBlock = useCallback((pageId: string, blockId: string, updates: Partial<Block>) => {
    setSaveStatus('saving');
    
    setPages(prev => {
      const page = prev[pageId];
      if (!page) return prev;
      
      return {
        ...prev,
        [pageId]: {
          ...page,
          blocks: page.blocks.map(block =>
            block.id === blockId ? { ...block, ...updates } : block
          ),
          lastEdited: new Date()
        }
      };
    });
    
    setTimeout(() => setSaveStatus('saved'), 500);
  }, []);

  const deleteBlock = useCallback((pageId: string, blockId: string) => {
    setSaveStatus('saving');
    
    setPages(prev => {
      const page = prev[pageId];
      if (!page) return prev;
      
      return {
        ...prev,
        [pageId]: {
          ...page,
          blocks: page.blocks.filter(block => block.id !== blockId),
          lastEdited: new Date()
        }
      };
    });
    
    setTimeout(() => setSaveStatus('saved'), 500);
  }, []);

  const toggleSidebar = useCallback(() => {
    setSidebarCollapsed(prev => !prev);
  }, []);

  return (
    <WorkspaceContext.Provider
      value={{
        user,
        pages,
        currentPageId,
        sidebarCollapsed,
        saveStatus,
        signIn,
        signUp,
        signOut,
        createPage,
        deletePage,
        archivePage,
        movePage,
        updatePageTitle,
        setCurrentPage,
        addBlock,
        updateBlock,
        deleteBlock,
        toggleSidebar,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext);
  if (!context) {
    throw new Error('useWorkspace must be used within WorkspaceProvider');
  }
  return context;
}
