import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronRight } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { EditorBlock, Block } from './EditorBlock';
import { SlashMenu } from './SlashMenu';

interface PageEditorProps {
  onOpenSlashMenu?: () => void;
}

export function PageEditor({ onOpenSlashMenu }: PageEditorProps) {
  const { pages, currentPageId, updatePageTitle, user } = useWorkspace();
  const currentPage = currentPageId ? pages[currentPageId] : null;

  const [focusedBlockId, setFocusedBlockId] = useState<string | null>(null);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving'>('saved');
  const [showSlashMenu, setShowSlashMenu] = useState(false);
  const [slashMenuBlockId, setSlashMenuBlockId] = useState<string | null>(null);
  const [blocks, setBlocks] = useState<Block[]>([
    { id: '1', type: 'paragraph', content: 'Welcome to your workspace! This is a paragraph block where you can write your thoughts.' },
    { id: '2', type: 'heading2', content: 'Getting Started' },
    { id: '3', type: 'paragraph', content: 'Here are some of the block types you can use:' },
    { id: '4', type: 'bulletList', content: 'Bulleted lists for quick points', level: 1 },
    { id: '5', type: 'bulletList', content: 'Perfect for brainstorming ideas', level: 2 },
    { id: '6', type: 'numberedList', content: 'Numbered lists for ordered steps', level: 1 },
    { id: '7', type: 'numberedList', content: 'Great for tutorials and guides', level: 2 },
    { id: '8', type: 'todo', content: 'Check off tasks as you complete them', checked: true },
    { id: '9', type: 'todo', content: 'Create a comprehensive workspace app', checked: false },
    { id: '10', type: 'quote', content: 'Quotes help emphasize important insights and ideas.' },
    { id: '11', type: 'code', content: 'const greeting = "Hello World";\nconsole.log(greeting);' },
    { id: '12', type: 'divider' },
    { id: '13', type: 'attachment', content: '' },
    { id: '14', type: 'paragraph', content: 'Press "/" to open the command menu and add more blocks!' },
  ]);

  // Simulate saving
  useEffect(() => {
    const timer = setTimeout(() => {
      setSaveStatus('saved');
    }, 1500);

    return () => clearTimeout(timer);
  }, [blocks, currentPage?.title]);

  const handleUpdateBlock = (id: string, content: string) => {
    setSaveStatus('saving');
    setBlocks(prev => prev.map(block => 
      block.id === id ? { ...block, content } : block
    ));
  };

  const handleToggleTodo = (id: string) => {
    setSaveStatus('saving');
    setBlocks(prev => prev.map(block =>
      block.id === id ? { ...block, checked: !block.checked } : block
    ));
  };

  const handleAddBlock = (afterId: string) => {
    setSaveStatus('saving');
    const afterIndex = blocks.findIndex(b => b.id === afterId);
    const newBlock: Block = {
      id: `${Date.now()}`,
      type: 'paragraph',
      content: '',
    };
    
    const newBlocks = [...blocks];
    newBlocks.splice(afterIndex + 1, 0, newBlock);
    setBlocks(newBlocks);
    
    // Focus the new block
    setTimeout(() => setFocusedBlockId(newBlock.id), 50);
  };

  const handleKeyDown = (e: React.KeyboardEvent, blockId: string) => {
    // Check for slash command
    if (e.key === '/' && (e.target as HTMLTextAreaElement | HTMLInputElement).value === '') {
      e.preventDefault();
      setShowSlashMenu(true);
      setSlashMenuBlockId(blockId);
      return;
    }

    // Enter key - create new block
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleAddBlock(blockId);
    }

    // Backspace on empty block - delete block (except if it's the only one)
    if (e.key === 'Backspace') {
      const target = e.target as HTMLTextAreaElement | HTMLInputElement;
      if (target.value === '' && blocks.length > 1) {
        e.preventDefault();
        const blockIndex = blocks.findIndex(b => b.id === blockId);
        const newBlocks = blocks.filter(b => b.id !== blockId);
        setBlocks(newBlocks);
        
        // Focus previous block
        if (blockIndex > 0) {
          setFocusedBlockId(newBlocks[blockIndex - 1].id);
        }
      }
    }
  };

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (currentPageId) {
      setSaveStatus('saving');
      updatePageTitle(currentPageId, e.target.value);
    }
  };

  if (!currentPage) {
    return (
      <div className="flex-1 bg-[var(--workspace-canvas-bg)] flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-400 text-lg">No page selected</p>
          <p className="text-gray-400 text-sm mt-2">Select a page from the sidebar or create a new one</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-[var(--workspace-canvas-bg)] overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.16 }}
        className="max-w-3xl mx-auto px-24 py-12"
      >
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
          <span className="hover:text-gray-700 cursor-pointer transition-colors duration-120">
            {user?.name ? `${user.name}'s Workspace` : 'My Workspace'}
          </span>
          <ChevronRight className="w-4 h-4" />
          <span className="text-gray-400">
            {currentPage.parentId ? pages[currentPage.parentId]?.title || 'Parent' : 'Home'}
          </span>
        </div>

        {/* Page title and save status */}
        <div className="mb-8">
          <div className="flex items-start justify-between gap-4 mb-2">
            <input
              type="text"
              value={currentPage.title}
              onChange={handleTitleChange}
              placeholder="Untitled"
              className="flex-1 text-5xl font-bold bg-transparent border-none outline-none 
                placeholder:text-gray-300"
            />
            
            {/* Save status */}
            <div className="flex items-center gap-2 text-sm text-gray-400 pt-3">
              <AnimatePresence mode="wait">
                {saveStatus === 'saving' ? (
                  <motion.div
                    key="saving"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{ duration: 0.12 }}
                    className="flex items-center gap-2"
                  >
                    <motion.div
                      animate={{ 
                        scale: [1, 1.2, 1],
                        opacity: [0.5, 1, 0.5]
                      }}
                      transition={{ 
                        duration: 1.5,
                        repeat: Infinity,
                        ease: "easeInOut"
                      }}
                      className="w-2 h-2 bg-[var(--workspace-accent)] rounded-full"
                    />
                    <span>Saving...</span>
                  </motion.div>
                ) : (
                  <motion.div
                    key="saved"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{ duration: 0.12 }}
                    className="flex items-center gap-2"
                  >
                    <div className="w-2 h-2 bg-green-500 rounded-full" />
                    <span>Saved</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Editor blocks */}
        <div className="space-y-1 ml-12">
          {blocks.map((block, index) => (
            <EditorBlock
              key={block.id}
              block={block}
              index={index}
              isFirst={index === 0}
              onUpdate={handleUpdateBlock}
              onToggleTodo={handleToggleTodo}
              onFocus={setFocusedBlockId}
              onBlur={() => setFocusedBlockId(null)}
              isFocused={focusedBlockId === block.id}
              onKeyDown={handleKeyDown}
              onAddBlock={handleAddBlock}
            />
          ))}
        </div>

        {/* Helper text at bottom */}
        <div className="ml-12 mt-8 text-sm text-gray-400">
          <p>
            Press <kbd className="px-2 py-1 bg-gray-100 rounded border border-gray-300 text-gray-600">/</kbd> for commands
            {' • '}
            <kbd className="px-2 py-1 bg-gray-100 rounded border border-gray-300 text-gray-600">⌘K</kbd> to search
          </p>
        </div>
      </motion.div>

      {/* Slash Menu */}
      <SlashMenu
        isOpen={showSlashMenu}
        onClose={() => {
          setShowSlashMenu(false);
          setSlashMenuBlockId(null);
        }}
        onSelect={(type) => {
          if (slashMenuBlockId) {
            setSaveStatus('saving');
            setBlocks(prev => prev.map(block =>
              block.id === slashMenuBlockId 
                ? { ...block, type, content: '' }
                : block
            ));
            // Refocus the block after changing type
            setTimeout(() => setFocusedBlockId(slashMenuBlockId), 100);
          }
        }}
      />
    </div>
  );
}