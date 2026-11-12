import { useState } from 'react';
import { Button } from '@/components/ui';
import { Icon } from '@/components/common/Icon';
import {
  useBackupsQuery,
  useBackupMutations,
  BackupsFilterBar,
  BackupsTable,
  TriggerBackupModal,
  ConfirmDeleteModal,
  type DatabaseBackup,
  type BackupStatus,
  type BackupTriggerType,
} from '@/features/backups';

export function BackupsPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<BackupStatus | undefined>(undefined);
  const [triggerType, setTriggerType] = useState<BackupTriggerType | undefined>(undefined);

  const [isTriggerModalOpen, setIsTriggerModalOpen] = useState(false);
  const [deletingBackup, setDeletingBackup] = useState<DatabaseBackup | null>(null);

  const { data, isLoading } = useBackupsQuery({
    page,
    limit: 10,
    status,
    triggerType,
  });

  const { triggerBackup, downloadBackup, deleteBackup } = useBackupMutations();

  const handleFilterChange = (filters: {
    status?: BackupStatus;
    triggerType?: BackupTriggerType;
  }) => {
    setStatus(filters.status);
    setTriggerType(filters.triggerType);
    setPage(1);
  };

  const handleConfirmTrigger = (notes?: string) => {
    triggerBackup.mutate(
      { notes },
      {
        onSuccess: () => {
          setIsTriggerModalOpen(false);
        },
      }
    );
  };

  const handleConfirmDelete = () => {
    if (!deletingBackup) return;
    deleteBackup.mutate(deletingBackup.id, {
      onSuccess: () => {
        setDeletingBackup(null);
      },
    });
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-[var(--fg)] tracking-tight">
            Sao lưu Cơ sở Dữ liệu
          </h1>
          <p className="text-xs text-[var(--muted)] mt-1">
            Quản trị lịch sử sao lưu PostgreSQL, kích hoạt sao lưu tức thời và tải xuống file an toàn.
          </p>
        </div>

        <Button
          variant="primary"
          onClick={() => setIsTriggerModalOpen(true)}
          className="flex items-center gap-1.5 cursor-pointer shadow-sm"
        >
          <Icon name="plus" size={16} />
          <span>Tạo bản sao lưu</span>
        </Button>
      </div>

      {/* Filter Bar */}
      <BackupsFilterBar
        status={status}
        triggerType={triggerType}
        onChange={handleFilterChange}
      />

      {/* Backups Table */}
      <BackupsTable
        items={data?.items || []}
        page={data?.page || 1}
        limit={data?.limit || 10}
        total={data?.total || 0}
        isLoading={isLoading}
        onPageChange={setPage}
        onDownload={(id) => downloadBackup.mutate(id)}
        onDelete={(backup) => setDeletingBackup(backup)}
        downloadingId={downloadBackup.isPending ? (downloadBackup.variables as string) : null}
      />

      {/* Modals */}
      <TriggerBackupModal
        isOpen={isTriggerModalOpen}
        onClose={() => setIsTriggerModalOpen(false)}
        onConfirm={handleConfirmTrigger}
        isLoading={triggerBackup.isPending}
      />

      <ConfirmDeleteModal
        isOpen={!!deletingBackup}
        backup={deletingBackup}
        onClose={() => setDeletingBackup(null)}
        onConfirm={handleConfirmDelete}
        isLoading={deleteBackup.isPending}
      />
    </div>
  );
}
