import { Select } from '@/components/ui';
import type { BackupStatus, BackupTriggerType } from '../types/backup.types';

export interface BackupsFilterBarProps {
  status?: BackupStatus;
  triggerType?: BackupTriggerType;
  onChange: (filters: { status?: BackupStatus; triggerType?: BackupTriggerType }) => void;
}

export function BackupsFilterBar({ status, triggerType, onChange }: BackupsFilterBarProps) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="w-48">
        <Select
          value={status || ''}
          onChange={(e) => {
            const val = e.target.value as BackupStatus | '';
            onChange({
              status: val || undefined,
              triggerType,
            });
          }}
          options={[
            { value: '', label: 'Tất cả trạng thái' },
            { value: 'IN_PROGRESS', label: 'Đang sao lưu' },
            { value: 'COMPLETED', label: 'Hoàn tất' },
            { value: 'FAILED', label: 'Thất bại' },
          ]}
        />
      </div>

      <div className="w-44">
        <Select
          value={triggerType || ''}
          onChange={(e) => {
            const val = e.target.value as BackupTriggerType | '';
            onChange({
              status,
              triggerType: val || undefined,
            });
          }}
          options={[
            { value: '', label: 'Tất cả hình thức' },
            { value: 'MANUAL', label: 'Thủ công' },
            { value: 'SCHEDULED', label: 'Tự động' },
          ]}
        />
      </div>
    </div>
  );
}
