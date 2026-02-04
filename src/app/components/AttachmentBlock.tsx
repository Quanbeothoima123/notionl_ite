import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Upload, 
  Image as ImageIcon, 
  File, 
  FileText, 
  FileCode, 
  FileArchive,
  X,
  AlertCircle,
  RefreshCw,
  Download,
  Check
} from 'lucide-react';
import { Block } from './EditorBlock';

type AttachmentState = 'idle' | 'uploading' | 'uploaded' | 'failed';

interface AttachmentData {
  id: string;
  name: string;
  size: number;
  type: string;
  url?: string;
  progress?: number;
  error?: string;
}

interface AttachmentBlockProps {
  block: Block;
  onUpdate: (id: string, content: string) => void;
  onFocus: (id: string) => void;
  onBlur: () => void;
  isFocused: boolean;
  onKeyDown: (e: React.KeyboardEvent, blockId: string) => void;
}

export function AttachmentBlock({ 
  block,
  onUpdate,
  onFocus,
  onBlur,
  isFocused,
  onKeyDown,
}: AttachmentBlockProps) {
  const [state, setState] = useState<AttachmentState>(block.content ? 'uploaded' : 'idle');
  const [uploadData, setUploadData] = useState<AttachmentData | null>(block.content ? JSON.parse(block.content) : null);
  const [progress, setProgress] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (file: File) => {
    // Simulate upload
    setState('uploading');
    setUploadData({
      id: Math.random().toString(36).substr(2, 9),
      name: file.name,
      size: file.size,
      type: file.type,
      progress: 0,
    });

    // Simulate upload progress
    let currentProgress = 0;
    const interval = setInterval(() => {
      currentProgress += Math.random() * 15 + 5;
      
      if (currentProgress >= 100) {
        currentProgress = 100;
        setProgress(100);
        clearInterval(interval);
        
        // Simulate success or failure (90% success rate)
        setTimeout(() => {
          if (Math.random() > 0.1) {
            // Success
            setUploadData(prev => prev ? {
              ...prev,
              url: URL.createObjectURL(file),
              progress: 100,
            } : null);
            setState('uploaded');
          } else {
            // Failure
            setUploadData(prev => prev ? {
              ...prev,
              error: 'Upload failed. Please try again.',
            } : null);
            setState('failed');
          }
        }, 300);
      } else {
        setProgress(currentProgress);
        setUploadData(prev => prev ? { ...prev, progress: currentProgress } : null);
      }
    }, 200);
  };

  const handleButtonClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleRetry = () => {
    if (uploadData && fileInputRef.current?.files?.[0]) {
      setProgress(0);
      handleFileSelect(fileInputRef.current.files[0]);
    } else {
      setState('idle');
      setUploadData(null);
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const getFileIcon = (type: string) => {
    if (type.startsWith('image/')) return <ImageIcon className="w-5 h-5" />;
    if (type.includes('pdf')) return <FileText className="w-5 h-5" />;
    if (type.includes('zip') || type.includes('rar')) return <FileArchive className="w-5 h-5" />;
    if (type.includes('javascript') || type.includes('json') || type.includes('html')) {
      return <FileCode className="w-5 h-5" />;
    }
    return <File className="w-5 h-5" />;
  };

  const isImage = uploadData?.type.startsWith('image/');

  return (
    <div 
      className={`
        my-2 rounded-lg transition-all duration-120
        ${isFocused ? 'ring-2 ring-[var(--workspace-accent)] ring-offset-2' : ''}
      `}
      onClick={() => onFocus(block.id)}
      onBlur={onBlur}
      onKeyDown={(e) => onKeyDown(e, block.id)}
    >
      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        onChange={handleFileInputChange}
        accept="image/*,.pdf,.doc,.docx,.txt,.zip,.rar"
      />

      <AnimatePresence mode="wait">
        {/* IDLE STATE */}
        {state === 'idle' && (
          <motion.div
            key="idle"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16 }}
            className={`
              border-2 border-dashed rounded-lg p-8
              transition-all duration-120
              ${isDragging 
                ? 'border-[var(--workspace-accent)] bg-[var(--workspace-accent)]/5' 
                : 'border-gray-300 hover:border-gray-400 hover:bg-gray-50'
              }
            `}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
          >
            <div className="flex flex-col items-center justify-center gap-3">
              <div className={`
                w-12 h-12 rounded-full flex items-center justify-center
                transition-colors duration-120
                ${isDragging ? 'bg-[var(--workspace-accent)]/10' : 'bg-gray-100'}
              `}>
                <Upload className={`
                  w-6 h-6 transition-colors duration-120
                  ${isDragging ? 'text-[var(--workspace-accent)]' : 'text-gray-400'}
                `} />
              </div>
              
              <div className="text-center">
                <p className="text-sm font-medium text-gray-700 mb-1">
                  {isDragging ? 'Drop file to upload' : 'Upload file or image'}
                </p>
                <p className="text-xs text-gray-500">
                  Drag and drop or click to browse
                </p>
              </div>

              <button
                onClick={handleButtonClick}
                className="px-4 py-2 bg-white border border-gray-300 rounded-lg
                  text-sm font-medium text-gray-700
                  hover:bg-gray-50 hover:border-gray-400
                  transition-all duration-120 shadow-sm"
              >
                Choose file
              </button>
            </div>
          </motion.div>
        )}

        {/* UPLOADING STATE */}
        {state === 'uploading' && uploadData && (
          <motion.div
            key="uploading"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16 }}
            className="border border-gray-200 rounded-lg p-4 bg-white"
          >
            <div className="flex items-start gap-3">
              {/* File icon with loading */}
              <div className="w-10 h-10 rounded-lg bg-[var(--workspace-accent)]/10 
                flex items-center justify-center flex-shrink-0 relative">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                >
                  {getFileIcon(uploadData.type)}
                </motion.div>
              </div>

              {/* File info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-medium text-gray-900 truncate pr-2">
                    {uploadData.name}
                  </p>
                  <span className="text-sm font-medium text-[var(--workspace-accent)] flex-shrink-0">
                    {Math.round(progress)}%
                  </span>
                </div>

                {/* Progress bar */}
                <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-[var(--workspace-accent)] rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.2, ease: 'easeOut' }}
                  />
                </div>

                <p className="text-xs text-gray-500 mt-2">
                  {formatFileSize(uploadData.size)} • Uploading...
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {/* UPLOADED STATE */}
        {state === 'uploaded' && uploadData && (
          <motion.div
            key="uploaded"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="border border-gray-200 rounded-lg overflow-hidden bg-white
              hover:border-gray-300 transition-all duration-120 group"
          >
            {isImage && uploadData.url ? (
              // Image preview
              <div className="relative">
                <img
                  src={uploadData.url}
                  alt={uploadData.name}
                  className="w-full h-auto max-h-96 object-contain bg-gray-50"
                />
                
                {/* Image overlay with actions */}
                <motion.div
                  initial={{ opacity: 0 }}
                  whileHover={{ opacity: 1 }}
                  transition={{ duration: 0.12 }}
                  className="absolute inset-0 bg-black/60 flex items-center justify-center gap-2"
                >
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      window.open(uploadData.url, '_blank');
                    }}
                    className="px-3 py-2 bg-white/90 hover:bg-white rounded-lg
                      text-sm font-medium text-gray-900 flex items-center gap-2
                      transition-all duration-120 shadow-lg"
                  >
                    <Download className="w-4 h-4" />
                    Download
                  </button>
                </motion.div>

                {/* Success badge */}
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.2, duration: 0.2, type: 'spring' }}
                  className="absolute top-3 right-3 w-8 h-8 bg-green-500 rounded-full
                    flex items-center justify-center shadow-lg"
                >
                  <Check className="w-5 h-5 text-white" />
                </motion.div>

                {/* Image info footer */}
                <div className="px-4 py-3 border-t border-gray-200 bg-gray-50">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-gray-900 truncate pr-2">
                      {uploadData.name}
                    </p>
                    <span className="text-xs text-gray-500 flex-shrink-0">
                      {formatFileSize(uploadData.size)}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              // File row (non-image)
              <div className="p-4">
                <div className="flex items-center gap-3">
                  {/* File icon */}
                  <div className="w-10 h-10 rounded-lg bg-[var(--workspace-accent)]/10 
                    flex items-center justify-center flex-shrink-0 text-[var(--workspace-accent)]">
                    {getFileIcon(uploadData.type)}
                  </div>

                  {/* File info */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {uploadData.name}
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {formatFileSize(uploadData.size)} • Uploaded
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 
                    transition-opacity duration-120">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (uploadData.url) window.open(uploadData.url, '_blank');
                      }}
                      className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-120"
                      title="Download"
                    >
                      <Download className="w-4 h-4 text-gray-600" />
                    </button>
                  </div>

                  {/* Success badge */}
                  <motion.div
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.2, duration: 0.2, type: 'spring' }}
                    className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0"
                  >
                    <Check className="w-3.5 h-3.5 text-white" />
                  </motion.div>
                </div>
              </div>
            )}
          </motion.div>
        )}

        {/* FAILED STATE */}
        {state === 'failed' && uploadData && (
          <motion.div
            key="failed"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16 }}
            className="border-2 border-red-200 rounded-lg p-4 bg-red-50"
          >
            <div className="flex items-start gap-3">
              {/* Error icon */}
              <div className="w-10 h-10 rounded-lg bg-red-100 
                flex items-center justify-center flex-shrink-0">
                <AlertCircle className="w-5 h-5 text-red-600" />
              </div>

              {/* Error info */}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 mb-1">
                  Upload failed
                </p>
                <p className="text-sm text-red-600 mb-3">
                  {uploadData.error || 'An error occurred while uploading the file.'}
                </p>
                
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleRetry}
                    className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white
                      rounded-lg text-sm font-medium flex items-center gap-2
                      transition-all duration-120 shadow-sm"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Retry
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}