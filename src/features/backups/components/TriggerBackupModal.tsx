import { useState } from 'react';
import { Button, Input } from '@/components/ui';
import { Icon } from '@/components/common/Icon';

export interface TriggerBackupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (notes?: string) => void;
  isLoading?: boolean;
}

export function TriggerBackupModal({
  isOpen,
  onClose,
  onConfirm,
  isLoading = false,
}: TriggerBackupModalProps) {
  const [notes, setNotes] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirm(notes.trim() || undefined);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-[var(--surface)] border border-[var(--line)] rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--line)]">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-[var(--accent-soft)] text-[var(--accent)]">
              <Icon name="database" size={18} />
            </div>
            <h3 className="font-semibold text-base text-[var(--fg)]">Tạo bản sao lưu CSDL</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="p-1.5 rounded-lg text-[var(--muted)] hover:text-[var(--fg)] hover:bg-[var(--subtle)] transition-colors cursor-pointer"
          >
            <Icon name="x" size={16} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit}>
          <div className="p-6 space-y-4">
            <p className="text-sm text-[var(--muted)]">
              Hệ thống sẽ thực thi trích xuất toàn bộ dữ liệu PostgreSQL và tải lên kho lưu trữ an toàn. Bạn có thể thêm ghi chú để phân biệt phiên sao lưu này.
            </p>

            <div>
              <label htmlFor="backup-notes" className="block text-xs font-semibold text-[var(--fg)] mb-1.5">
                Ghi chú (Tùy chọn)
              </label>
              <Input
                id="backup-notes"
                placeholder="VD: Sao lưu trước khi nâng cấp hệ thống v1.2"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                disabled={isLoading}
              />
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-[var(--line)] bg-[var(--subtle)]/40">
            <Button
              type="button"
              variant="secondary"
              onClick={onClose}
              disabled={isLoading}
              className="cursor-pointer"
            >
              Hủy bỏ
            </Button>
            <Button
              type="submit"
              variant="primary"
              loading={isLoading}
              className="cursor-pointer"
            >
              Bắt đầu sao lưu
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
