import { Icon } from '@/components/common/Icon';
import { Tooltip } from '@/components/ui';
import type { BackupStatus } from '../types/backup.types';
import { BACKUP_STATUS_LABELS } from '../types/backup.types';

export interface BackupStatusBadgeProps {
  status: BackupStatus;
  errorMessage?: string | null;
}

export function BackupStatusBadge({ status, errorMessage }: BackupStatusBadgeProps) {
  if (status === 'IN_PROGRESS') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-500/10 text-amber-500 border border-amber-500/20">
        <span className="inline-block w-3 h-3 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
        <span>{BACKUP_STATUS_LABELS.IN_PROGRESS}</span>
      </span>
    );
  }

  if (status === 'COMPLETED') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
        <Icon name="check" size={13} />
        <span>{BACKUP_STATUS_LABELS.COMPLETED}</span>
      </span>
    );
  }

  const badge = (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-rose-500/10 text-rose-500 border border-rose-500/20 cursor-help">
      <Icon name="alert-circle" size={13} />
      <span>{BACKUP_STATUS_LABELS.FAILED}</span>
    </span>
  );

  if (errorMessage) {
    return <Tooltip content={errorMessage}>{badge}</Tooltip>;
  }

  return badge;
}
