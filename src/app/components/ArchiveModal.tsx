import React from 'react';
import { toast } from 'sonner';
import { Modal } from './Modal';
import { Button } from './Button';
import { useWorkspace } from '../context/WorkspaceContext';

interface ArchiveModalProps {
  isOpen: boolean;
  onClose: () => void;
  pageId: string | null;
}

export function ArchiveModal({ isOpen, onClose, pageId }: ArchiveModalProps) {
  const { pages, archivePage } = useWorkspace();

  const page = pageId ? pages[pageId] : null;

  const handleArchive = () => {
    if (pageId) {
      archivePage(pageId);
      toast.success('Page archived', {
        duration: 3000,
      });
      onClose();
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Archive page">
      <div className="space-y-4">
        <p className="text-gray-600">
          Are you sure you want to archive "{page?.title || 'Untitled'}"?
        </p>
        <p className="text-sm text-gray-500">
          This page will be removed from your workspace.
        </p>

        <div className="flex gap-3 justify-end">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={handleArchive}>
            Archive
          </Button>
        </div>
      </div>
    </Modal>
  );
}
