import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Type,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  CheckSquare,
  Quote,
  Code,
  Minus,
  Image as ImageIcon,
  Search,
  File as FileIcon,
} from 'lucide-react';

export interface BlockTypeOption {
  id: string;
  type: 'paragraph' | 'heading1' | 'heading2' | 'heading3' | 'bulletList' | 'numberedList' | 'todo' | 'quote' | 'code' | 'divider' | 'image' | 'attachment';
  label: string;
  description: string;
  icon: React.ReactNode;
  keywords: string[];
}

const blockTypes: BlockTypeOption[] = [
  {
    id: 'text',
    type: 'paragraph',
    label: 'Text',
    description: 'Start writing with plain text',
    icon: <Type className="w-5 h-5" />,
    keywords: ['text', 'paragraph', 'p'],
  },
  {
    id: 'heading1',
    type: 'heading1',
    label: 'Heading 1',
    description: 'Large section heading',
    icon: <Heading1 className="w-5 h-5" />,
    keywords: ['heading', 'h1', 'title', 'large'],
  },
  {
    id: 'heading2',
    type: 'heading2',
    label: 'Heading 2',
    description: 'Medium section heading',
    icon: <Heading2 className="w-5 h-5" />,
    keywords: ['heading', 'h2', 'subtitle', 'medium'],
  },
  {
    id: 'heading3',
    type: 'heading3',
    label: 'Heading 3',
    description: 'Small section heading',
    icon: <Heading3 className="w-5 h-5" />,
    keywords: ['heading', 'h3', 'small'],
  },
  {
    id: 'bullet',
    type: 'bulletList',
    label: 'Bulleted list',
    description: 'Create a simple bulleted list',
    icon: <List className="w-5 h-5" />,
    keywords: ['bullet', 'list', 'ul', 'unordered'],
  },
  {
    id: 'numbered',
    type: 'numberedList',
    label: 'Numbered list',
    description: 'Create a list with numbering',
    icon: <ListOrdered className="w-5 h-5" />,
    keywords: ['number', 'numbered', 'list', 'ol', 'ordered'],
  },
  {
    id: 'todo',
    type: 'todo',
    label: 'To-do list',
    description: 'Track tasks with a checkbox',
    icon: <CheckSquare className="w-5 h-5" />,
    keywords: ['todo', 'task', 'checkbox', 'check'],
  },
  {
    id: 'quote',
    type: 'quote',
    label: 'Quote',
    description: 'Capture a quote or callout',
    icon: <Quote className="w-5 h-5" />,
    keywords: ['quote', 'blockquote', 'callout'],
  },
  {
    id: 'code',
    type: 'code',
    label: 'Code',
    description: 'Display code with syntax',
    icon: <Code className="w-5 h-5" />,
    keywords: ['code', 'syntax', 'programming'],
  },
  {
    id: 'divider',
    type: 'divider',
    label: 'Divider',
    description: 'Visually divide blocks',
    icon: <Minus className="w-5 h-5" />,
    keywords: ['divider', 'separator', 'line', 'hr'],
  },
  {
    id: 'image',
    type: 'image',
    label: 'Image',
    description: 'Upload or embed an image',
    icon: <ImageIcon className="w-5 h-5" />,
    keywords: ['image', 'picture', 'photo', 'file', 'upload'],
  },
  {
    id: 'attachment',
    type: 'attachment',
    label: 'File',
    description: 'Upload any file or attachment',
    icon: <FileIcon className="w-5 h-5" />,
    keywords: ['file', 'attachment', 'upload', 'document', 'pdf'],
  },
];

interface SlashMenuProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (type: BlockTypeOption['type']) => void;
  position?: { x: number; y: number };
}

export function SlashMenu({ isOpen, onClose, onSelect, position }: SlashMenuProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Filter block types based on search query
  const filteredBlocks = blockTypes.filter(block => {
    const query = searchQuery.toLowerCase();
    return (
      block.label.toLowerCase().includes(query) ||
      block.description.toLowerCase().includes(query) ||
      block.keywords.some(keyword => keyword.includes(query))
    );
  });

  // Reset state when menu opens
  useEffect(() => {
    if (isOpen) {
      setSearchQuery('');
      setSelectedIndex(0);
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
    }
  }, [isOpen]);

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev => 
          prev < filteredBlocks.length - 1 ? prev + 1 : prev
        );
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => prev > 0 ? prev - 1 : prev);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filteredBlocks[selectedIndex]) {
          handleSelect(filteredBlocks[selectedIndex].type);
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, selectedIndex, filteredBlocks, onClose]);

  // Reset selected index when search results change
  useEffect(() => {
    setSelectedIndex(0);
  }, [searchQuery]);

  // Scroll selected item into view
  useEffect(() => {
    if (menuRef.current) {
      const selectedElement = menuRef.current.querySelector(`[data-index="${selectedIndex}"]`);
      if (selectedElement) {
        selectedElement.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    }
  }, [selectedIndex]);

  const handleSelect = (type: BlockTypeOption['type']) => {
    onSelect(type);
    onClose();
  };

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
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40"
            onClick={onClose}
          />

          {/* Menu Panel */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -8 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="fixed z-50"
            style={{
              left: position?.x || '50%',
              top: position?.y || '50%',
              transform: position ? 'none' : 'translate(-50%, -50%)',
            }}
          >
            <div
              ref={menuRef}
              className="bg-white rounded-xl shadow-2xl border border-gray-200 overflow-hidden"
              style={{ width: '380px' }}
            >
              {/* Search Input */}
              <div className="p-3 border-b border-gray-100">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search blocks..."
                    className="w-full pl-9 pr-3 py-2 text-sm bg-gray-50 border border-gray-200 
                      rounded-lg outline-none focus:border-[var(--workspace-accent)] 
                      focus:ring-2 focus:ring-[var(--workspace-accent)]/20
                      transition-all duration-120"
                  />
                </div>
              </div>

              {/* Block List */}
              <div className="max-h-[420px] overflow-y-auto py-1">
                {filteredBlocks.length > 0 ? (
                  filteredBlocks.map((block, index) => (
                    <SlashMenuItem
                      key={block.id}
                      block={block}
                      isSelected={index === selectedIndex}
                      onClick={() => handleSelect(block.type)}
                      dataIndex={index}
                    />
                  ))
                ) : (
                  <div className="px-4 py-8 text-center text-gray-400 text-sm">
                    No blocks found
                  </div>
                )}
              </div>

              {/* Footer hint */}
              <div className="px-4 py-2 border-t border-gray-100 bg-gray-50">
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1">
                      <kbd className="px-1.5 py-0.5 bg-white rounded border border-gray-300">↑↓</kbd>
                      Navigate
                    </span>
                    <span className="flex items-center gap-1">
                      <kbd className="px-1.5 py-0.5 bg-white rounded border border-gray-300">↵</kbd>
                      Select
                    </span>
                  </div>
                  <span className="flex items-center gap-1">
                    <kbd className="px-1.5 py-0.5 bg-white rounded border border-gray-300">Esc</kbd>
                    Close
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

interface SlashMenuItemProps {
  block: BlockTypeOption;
  isSelected: boolean;
  onClick: () => void;
  dataIndex: number;
}

function SlashMenuItem({ block, isSelected, onClick, dataIndex }: SlashMenuItemProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.button
      data-index={dataIndex}
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      whileHover={{ backgroundColor: 'rgba(0,0,0,0.03)' }}
      className={`
        w-full px-4 py-3 flex items-center gap-3 text-left
        transition-all duration-120 ease-out
        ${isSelected ? 'bg-[var(--workspace-accent)]/10 border-l-2 border-[var(--workspace-accent)]' : 'border-l-2 border-transparent'}
      `}
    >
      {/* Icon */}
      <motion.div
        animate={{ 
          x: isHovered || isSelected ? 2 : 0,
          scale: isHovered || isSelected ? 1.05 : 1,
        }}
        transition={{ duration: 0.12 }}
        className={`
          w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0
          ${isSelected 
            ? 'bg-[var(--workspace-accent)] text-white' 
            : 'bg-gray-100 text-gray-600'
          }
          transition-colors duration-120
        `}
      >
        {block.icon}
      </motion.div>

      {/* Text */}
      <div className="flex-1 min-w-0">
        <div className={`
          text-sm font-medium mb-0.5
          ${isSelected ? 'text-[var(--workspace-accent)]' : 'text-gray-900'}
        `}>
          {block.label}
        </div>
        <div className="text-xs text-gray-500 truncate">
          {block.description}
        </div>
      </div>

      {/* Selection indicator */}
      <AnimatePresence>
        {isSelected && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.12 }}
            className="w-1.5 h-1.5 bg-[var(--workspace-accent)] rounded-full"
          />
        )}
      </AnimatePresence>
    </motion.button>
  );
}