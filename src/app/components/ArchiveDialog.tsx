import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertTriangle, Archive } from 'lucide-react';

interface ArchiveDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  pageTitle: string;
}

export function ArchiveDialog({ isOpen, onClose, onConfirm, pageTitle }: ArchiveDialogProps) {
  const handleArchive = () => {
    onConfirm();
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.12 }}
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Dialog */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="relative bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Icon Header */}
            <div className="px-6 pt-6 pb-4">
              <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center mb-4">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>

              {/* Title */}
              <h2 className="text-xl font-semibold text-gray-900 mb-2">
                Archive this page?
              </h2>

              {/* Body */}
              <p className="text-sm text-gray-600 leading-relaxed">
                You can restore archived pages later. <span className="font-medium">"{pageTitle}"</span> will be moved to the archive.
              </p>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 px-6 py-4 bg-gray-50 border-t border-gray-200">
              <button
                onClick={onClose}
                className="px-4 py-2 rounded-lg text-sm font-medium text-gray-700
                  hover:bg-gray-200 transition-all duration-120"
              >
                Cancel
              </button>
              <button
                onClick={handleArchive}
                className="px-4 py-2 rounded-lg text-sm font-medium
                  bg-red-600 text-white hover:bg-red-700 
                  transition-all duration-120 shadow-sm
                  flex items-center gap-2"
              >
                <Archive className="w-4 h-4" />
                Archive
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
