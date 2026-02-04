import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { GripVertical, Plus, Check, Image as ImageIcon } from 'lucide-react';
import { AttachmentBlock } from './AttachmentBlock';

export type BlockType = 
  | 'paragraph' 
  | 'heading1' 
  | 'heading2' 
  | 'heading3'
  | 'bulletList'
  | 'numberedList'
  | 'todo'
  | 'quote'
  | 'code'
  | 'divider'
  | 'image'
  | 'attachment';

export interface Block {
  id: string;
  type: BlockType;
  content: string;
  checked?: boolean;
  level?: number;
}

interface EditorBlockProps {
  block: Block;
  index: number;
  isFirst?: boolean;
  onUpdate: (id: string, content: string) => void;
  onToggleTodo: (id: string) => void;
  onFocus: (id: string) => void;
  onBlur: () => void;
  isFocused: boolean;
  onKeyDown: (e: React.KeyboardEvent, blockId: string) => void;
  onAddBlock: (afterId: string) => void;
}

export function EditorBlock({
  block,
  index,
  isFirst,
  onUpdate,
  onToggleTodo,
  onFocus,
  onBlur,
  isFocused,
  onKeyDown,
  onAddBlock,
}: EditorBlockProps) {
  const [isHovered, setIsHovered] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement | HTMLInputElement | null>(null);

  useEffect(() => {
    if (isFocused && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isFocused]);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement | HTMLInputElement>) => {
    onUpdate(block.id, e.target.value);
  };

  const getPlaceholder = () => {
    if (block.content) return '';
    if (isFirst) return "Untitled";
    return "Type / for commands...";
  };

  const renderBlockContent = () => {
    switch (block.type) {
      case 'heading1':
        return (
          <input
            ref={inputRef as React.RefObject<HTMLInputElement>}
            type="text"
            value={block.content}
            onChange={handleChange}
            onFocus={() => onFocus(block.id)}
            onBlur={onBlur}
            onKeyDown={(e) => onKeyDown(e, block.id)}
            placeholder={getPlaceholder()}
            className="w-full bg-transparent border-none outline-none text-4xl font-bold resize-none"
          />
        );

      case 'heading2':
        return (
          <input
            ref={inputRef as React.RefObject<HTMLInputElement>}
            type="text"
            value={block.content}
            onChange={handleChange}
            onFocus={() => onFocus(block.id)}
            onBlur={onBlur}
            onKeyDown={(e) => onKeyDown(e, block.id)}
            placeholder={getPlaceholder()}
            className="w-full bg-transparent border-none outline-none text-2xl font-semibold resize-none"
          />
        );

      case 'heading3':
        return (
          <input
            ref={inputRef as React.RefObject<HTMLInputElement>}
            type="text"
            value={block.content}
            onChange={handleChange}
            onFocus={() => onFocus(block.id)}
            onBlur={onBlur}
            onKeyDown={(e) => onKeyDown(e, block.id)}
            placeholder={getPlaceholder()}
            className="w-full bg-transparent border-none outline-none text-xl font-semibold resize-none"
          />
        );

      case 'bulletList':
        return (
          <div className="flex items-start gap-2">
            <span className="text-gray-400 mt-1.5 select-none">•</span>
            <textarea
              ref={inputRef as React.RefObject<HTMLTextAreaElement>}
              value={block.content}
              onChange={handleChange}
              onFocus={() => onFocus(block.id)}
              onBlur={onBlur}
              onKeyDown={(e) => onKeyDown(e, block.id)}
              placeholder={getPlaceholder()}
              rows={1}
              className="flex-1 bg-transparent border-none outline-none resize-none"
              style={{ minHeight: '28px' }}
            />
          </div>
        );

      case 'numberedList':
        return (
          <div className="flex items-start gap-2">
            <span className="text-gray-400 mt-0.5 select-none">{(block.level || 1)}.</span>
            <textarea
              ref={inputRef as React.RefObject<HTMLTextAreaElement>}
              value={block.content}
              onChange={handleChange}
              onFocus={() => onFocus(block.id)}
              onBlur={onBlur}
              onKeyDown={(e) => onKeyDown(e, block.id)}
              placeholder={getPlaceholder()}
              rows={1}
              className="flex-1 bg-transparent border-none outline-none resize-none"
              style={{ minHeight: '28px' }}
            />
          </div>
        );

      case 'todo':
        return (
          <div className="flex items-start gap-2">
            <motion.button
              onClick={() => onToggleTodo(block.id)}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              transition={{ duration: 0.12 }}
              className={`
                w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 mt-0.5
                transition-all duration-120
                ${block.checked 
                  ? 'bg-[var(--workspace-accent)] border-[var(--workspace-accent)]' 
                  : 'border-gray-300 hover:border-[var(--workspace-accent)]'
                }
              `}
            >
              <AnimatePresence>
                {block.checked && (
                  <motion.div
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0, opacity: 0 }}
                    transition={{ duration: 0.12 }}
                  >
                    <Check className="w-3 h-3 text-white" />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>
            <textarea
              ref={inputRef as React.RefObject<HTMLTextAreaElement>}
              value={block.content}
              onChange={handleChange}
              onFocus={() => onFocus(block.id)}
              onBlur={onBlur}
              onKeyDown={(e) => onKeyDown(e, block.id)}
              placeholder={getPlaceholder()}
              rows={1}
              className={`
                flex-1 bg-transparent border-none outline-none resize-none
                ${block.checked ? 'line-through text-gray-400' : ''}
              `}
              style={{ minHeight: '28px' }}
            />
          </div>
        );

      case 'quote':
        return (
          <div className="border-l-4 border-gray-300 pl-4">
            <textarea
              ref={inputRef as React.RefObject<HTMLTextAreaElement>}
              value={block.content}
              onChange={handleChange}
              onFocus={() => onFocus(block.id)}
              onBlur={onBlur}
              onKeyDown={(e) => onKeyDown(e, block.id)}
              placeholder={getPlaceholder()}
              rows={1}
              className="w-full bg-transparent border-none outline-none italic text-gray-600 resize-none"
              style={{ minHeight: '28px' }}
            />
          </div>
        );

      case 'code':
        return (
          <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
            <textarea
              ref={inputRef as React.RefObject<HTMLTextAreaElement>}
              value={block.content}
              onChange={handleChange}
              onFocus={() => onFocus(block.id)}
              onBlur={onBlur}
              onKeyDown={(e) => onKeyDown(e, block.id)}
              placeholder={getPlaceholder()}
              rows={3}
              className="w-full bg-transparent border-none outline-none font-mono text-sm resize-none"
              style={{ minHeight: '60px' }}
            />
          </div>
        );

      case 'divider':
        return (
          <div className="py-2">
            <div className="border-t-2 border-gray-200" />
          </div>
        );

      case 'image':
        return (
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-[var(--workspace-accent)] transition-colors duration-120 cursor-pointer">
            <ImageIcon className="w-12 h-12 text-gray-400 mx-auto mb-2" />
            <p className="text-sm text-gray-500 mb-1">Click to upload image</p>
            <p className="text-xs text-gray-400">or drag and drop</p>
          </div>
        );

      case 'attachment':
        return (
          <AttachmentBlock
            block={block}
            onUpdate={onUpdate}
            onFocus={onFocus}
            onBlur={onBlur}
            isFocused={isFocused}
            onKeyDown={onKeyDown}
          />
        );

      default: // paragraph
        return (
          <textarea
            ref={inputRef as React.RefObject<HTMLTextAreaElement>}
            value={block.content}
            onChange={handleChange}
            onFocus={() => onFocus(block.id)}
            onBlur={onBlur}
            onKeyDown={(e) => onKeyDown(e, block.id)}
            placeholder={getPlaceholder()}
            rows={1}
            className="w-full bg-transparent border-none outline-none resize-none"
            style={{ minHeight: '28px' }}
          />
        );
    }
  };

  if (block.type === 'divider') {
    return (
      <div
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className="relative group"
      >
        {renderBlockContent()}
      </div>
    );
  }

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`
        relative group py-1 px-2 -mx-2 rounded-md
        transition-all duration-120
        ${isFocused ? 'bg-blue-50/50' : ''}
      `}
    >
      {/* Left gutter - appears on hover */}
      <AnimatePresence>
        {(isHovered || isFocused) && block.type !== 'divider' && (
          <motion.div
            initial={{ opacity: 0, x: -4 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -4 }}
            transition={{ duration: 0.12 }}
            className="absolute left-[-44px] top-1 flex items-center gap-1"
          >
            {/* Plus button */}
            <motion.button
              whileHover={{ 
                backgroundColor: 'rgba(0,0,0,0.05)',
                scale: 1.1 
              }}
              whileTap={{ scale: 0.95 }}
              transition={{ duration: 0.12 }}
              onClick={() => onAddBlock(block.id)}
              className="w-6 h-6 rounded flex items-center justify-center text-gray-400 hover:text-gray-600"
            >
              <Plus className="w-4 h-4" />
            </motion.button>

            {/* Drag handle */}
            <motion.button
              whileHover={{ 
                backgroundColor: 'rgba(0,0,0,0.05)',
                cursor: 'grab'
              }}
              whileTap={{ cursor: 'grabbing' }}
              transition={{ duration: 0.12 }}
              className="w-6 h-6 rounded flex items-center justify-center text-gray-400 hover:text-gray-600"
            >
              <GripVertical className="w-4 h-4" />
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Block content */}
      <div className="relative">
        {renderBlockContent()}
      </div>
    </div>
  );
}