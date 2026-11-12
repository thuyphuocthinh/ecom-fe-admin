import { toast } from 'sonner';
import { Table } from '@/components/ui/table';
import { Button, Tooltip, Pagination } from '@/components/ui';
import { Icon } from '@/components/common/Icon';
import { formatBytes, formatDateTime } from '@/utils/format';
import type { DatabaseBackup, BackupTriggerType } from '../types/backup.types';
import { BACKUP_TRIGGER_LABELS } from '../types/backup.types';
import { BackupStatusBadge } from './BackupStatusBadge';

export interface BackupsTableProps {
  items: DatabaseBackup[];
  page: number;
  limit: number;
  total: number;
  isLoading?: boolean;
  onPageChange: (newPage: number) => void;
  onDownload: (id: string) => void;
  onDelete: (backup: DatabaseBackup) => void;
  downloadingId?: string | null;
}

export function BackupsTable({
  items,
  page,
  limit,
  total,
  isLoading = false,
  onPageChange,
  onDownload,
  onDelete,
  downloadingId,
}: BackupsTableProps) {
  const handleCopyChecksum = (checksum: string) => {
    navigator.clipboard.writeText(checksum);
    toast.success('Đã sao chép SHA-256 vào bộ nhớ tạm');
  };

  const renderTriggerBadge = (type: BackupTriggerType) => {
    const isManual = type === 'MANUAL';
    return (
      <span
        className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
          isManual
            ? 'bg-blue-500/10 text-blue-500 border border-blue-500/20'
            : 'bg-purple-500/10 text-purple-500 border border-purple-500/20'
        }`}
      >
        {BACKUP_TRIGGER_LABELS[type] || type}
      </span>
    );
  };

  return (
    <div className="space-y-3">
      <Table items={items}>
        <Table.Container>
          <Table.Header>
            <Table.Head>Tên file (.dump)</Table.Head>
            <Table.Head>Dung lượng</Table.Head>
            <Table.Head>Mã băm SHA-256</Table.Head>
            <Table.Head>Hình thức</Table.Head>
            <Table.Head>Trạng thái</Table.Head>
            <Table.Head>Thời gian tạo</Table.Head>
            <Table.Head className="text-right">Thao tác</Table.Head>
          </Table.Header>

          <Table.Body
            colSpan={7}
            isLoading={isLoading && items.length === 0}
            loadingMessage="Đang tải danh sách bản sao lưu…"
            emptyMessage="Chưa có bản sao lưu nào. Hãy bấm 'Tạo bản sao lưu' để bắt đầu."
          >
            {(item: DatabaseBackup) => {
              const isDownloadingThis = downloadingId === item.id;
              const canDownload = item.status === 'COMPLETED';
              const canDelete = item.status !== 'IN_PROGRESS';

              return (
                <Table.Row key={item.id} id={item.id}>
                  <Table.Cell className="font-mono font-medium text-xs">
                    {item.notes ? (
                      <Tooltip content={`Ghi chú: ${item.notes}`}>
                        <span className="cursor-help underline decoration-dotted decoration-[var(--line-strong)]">
                          {item.filename}
                        </span>
                      </Tooltip>
                    ) : (
                      item.filename
                    )}
                  </Table.Cell>

                  <Table.Cell className="text-xs whitespace-nowrap">
                    {item.status === 'IN_PROGRESS' ? (
                      <span className="text-[var(--muted)] italic">Đang ghi...</span>
                    ) : (
                      formatBytes(item.fileSizeBytes)
                    )}
                  </Table.Cell>

                  <Table.Cell className="text-xs font-mono">
                    {item.checksum ? (
                      <div className="flex items-center gap-1.5">
                        <Tooltip content={item.checksum}>
                          <span className="text-[var(--muted)] cursor-help">
                            {item.checksum.slice(0, 10)}...
                          </span>
                        </Tooltip>
                        <button
                          type="button"
                          onClick={() => handleCopyChecksum(item.checksum!)}
                          className="p-1 text-[var(--muted)] hover:text-[var(--fg)] hover:bg-[var(--subtle)] rounded transition-colors cursor-pointer"
                          title="Sao chép toàn bộ mã băm"
                        >
                          <Icon name="check" size={12} className="opacity-70" />
                        </button>
                      </div>
                    ) : (
                      <span className="text-[var(--muted)]">-</span>
                    )}
                  </Table.Cell>

                  <Table.Cell className="whitespace-nowrap">
                    {renderTriggerBadge(item.triggerType)}
                  </Table.Cell>

                  <Table.Cell className="whitespace-nowrap">
                    <BackupStatusBadge status={item.status} errorMessage={item.errorMessage} />
                  </Table.Cell>

                  <Table.Cell className="text-xs text-[var(--muted)] whitespace-nowrap">
                    {formatDateTime(item.createdAt)}
                  </Table.Cell>

                  <Table.Cell className="text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1.5">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onDownload(item.id)}
                        disabled={!canDownload || isDownloadingThis}
                        loading={isDownloadingThis}
                        className="h-8 px-2.5 text-xs text-[var(--accent)] hover:bg-[var(--accent-soft)] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                        title={canDownload ? 'Tải xuống file .dump' : 'Chỉ có thể tải xuống khi hoàn tất'}
                      >
                        <Icon name="download" size={14} className="mr-1" />
                        Tải về
                      </Button>

                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onDelete(item)}
                        disabled={!canDelete}
                        className="h-8 w-8 p-0 text-[var(--bad)] hover:bg-rose-500/10 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                        title={canDelete ? 'Xóa bản sao lưu' : 'Không thể xóa khi đang sao lưu'}
                      >
                        <Icon name="trash" size={14} />
                      </Button>
                    </div>
                  </Table.Cell>
                </Table.Row>
              );
            }}
          </Table.Body>
        </Table.Container>
      </Table>

      {total > 0 && (
        <div className="p-4 rounded-xl border border-[var(--line)] bg-[var(--surface)]">
          <Pagination
            page={page}
            limit={limit}
            total={total}
            onPageChange={onPageChange}
          />
        </div>
      )}
    </div>
  );
}
