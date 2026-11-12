import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import type { DatabaseBackup } from '../types/backup.types';

export interface ConfirmDeleteModalProps {
  isOpen: boolean;
  backup: DatabaseBackup | null;
  onClose: () => void;
  onConfirm: () => void;
  isLoading?: boolean;
}

export function ConfirmDeleteModal({
  isOpen,
  backup,
  onClose,
  onConfirm,
  isLoading = false,
}: ConfirmDeleteModalProps) {
  if (!backup) return null;

  return (
    <ConfirmDialog
      isOpen={isOpen}
      onClose={onClose}
      onConfirm={onConfirm}
      variant="delete"
      title="Xóa bản sao lưu cơ sở dữ liệu"
      description={
        <span>
          Bạn có chắc chắn muốn xóa bản sao lưu{' '}
          <strong className="text-[var(--fg)]">{backup.filename}</strong>? Hành động này sẽ xóa file vĩnh viễn khỏi hệ thống lưu trữ và không thể khôi phục.
        </span>
      }
      confirmText="Xóa vĩnh viễn"
      cancelText="Hủy bỏ"
      isLoading={isLoading}
    />
  );
}
