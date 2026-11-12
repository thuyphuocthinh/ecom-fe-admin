import { api, toPagedList, type PagedList } from '@/libs/api';
import type {
  DatabaseBackup,
  BackupDownloadUrlResponse,
  BackupListParams,
  TriggerBackupDto,
  BackupStatus,
} from '../types/backup.types';

/**
 * Pure Backup API Service (ADR-0002):
 * Strictly encapsulates HTTP requests to backend admin backup endpoints.
 * Zero mock fallback data, zero localStorage.
 */
export const backupService = {
  /**
   * Lấy danh sách các bản sao lưu với phân trang và bộ lọc (trạng thái, hình thức)
   */
  async getBackups(params: BackupListParams = {}): Promise<PagedList<DatabaseBackup>> {
    const res = await api.get('/admin/backups', {
      query: {
        page: params.page,
        limit: params.limit,
        status: params.status || undefined,
        triggerType: params.triggerType || undefined,
      },
    });
    return toPagedList(res, params);
  },

  /**
   * Kích hoạt một phiên sao lưu CSDL thủ công mới
   */
  async triggerBackup(
    dto: TriggerBackupDto = {},
  ): Promise<{ backupId: string; filename: string; status: BackupStatus }> {
    const res = await api.post('/admin/backups', {
      body: {
        notes: dto.notes?.trim() || undefined,
      },
    });
    return res.data;
  },

  /**
   * Lấy URL tải xuống an toàn (Pre-signed URL Cloudflare R2 hoặc URL download nội bộ)
   */
  async getDownloadUrl(id: string): Promise<BackupDownloadUrlResponse> {
    const res = await api.get('/admin/backups/{id}/download-url', {
      params: { id },
    });
    return res.data;
  },

  /**
   * Xóa vĩnh viễn một bản sao lưu CSDL
   */
  async deleteBackup(id: string): Promise<void> {
    await api.delete('/admin/backups/{id}', {
      params: { id },
    });
  },
};
