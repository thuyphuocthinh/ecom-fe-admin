export type BackupStatus = 'IN_PROGRESS' | 'COMPLETED' | 'FAILED';
export type BackupTriggerType = 'MANUAL' | 'SCHEDULED';

export interface DatabaseBackup {
  id: string;
  filename: string;
  fileSizeBytes: string;
  checksum: string | null;
  status: BackupStatus;
  triggerType: BackupTriggerType;
  storageDriver: string;
  errorMessage: string | null;
  createdById: string | null;
  notes: string | null;
  createdAt: string;
  completedAt: string | null;
}

export interface BackupDownloadUrlResponse {
  downloadUrl: string;
  filename: string;
  fileSizeBytes: string;
  expiresInSeconds: number;
}

export interface BackupListParams {
  page?: number;
  limit?: number;
  status?: BackupStatus;
  triggerType?: BackupTriggerType;
}

export interface TriggerBackupDto {
  notes?: string;
}

export const BACKUP_STATUS_LABELS: Record<BackupStatus, string> = {
  IN_PROGRESS: 'Đang sao lưu',
  COMPLETED: 'Hoàn tất',
  FAILED: 'Thất bại',
};

export const BACKUP_TRIGGER_LABELS: Record<BackupTriggerType, string> = {
  MANUAL: 'Thủ công',
  SCHEDULED: 'Tự động',
};
