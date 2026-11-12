import { api, session, toPagedList, type PagedList } from '@/libs/api';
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
   * Kích hoạt tải xuống an toàn:
   * 1. Lấy thông tin URL tải xuống từ getDownloadUrl(id).
   * 2. Tải binary blob qua fetch ngầm với Header Authorization: Bearer <token>.
   * 3. Tạo Blob Object URL nội bộ trong trình duyệt để mở trực tiếp popup window Save As của hệ điều hành,
   *    hoàn toàn không mở tab mới hay điều hướng trang.
   */
  async downloadBackup(id: string): Promise<BackupDownloadUrlResponse> {
    const res = await this.getDownloadUrl(id);
    const token = session.getAccessToken();

    const headers: Record<string, string> = {};
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(res.downloadUrl, {
      method: 'GET',
      headers,
    });

    if (!response.ok) {
      let errorMessage = 'Tải file sao lưu thất bại';
      try {
        const errorJson = await response.json();
        errorMessage = errorJson.detail || errorJson.message || errorMessage;
      } catch {
        // Fallback to status text
        if (response.status === 401) {
          errorMessage = 'Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại';
        }
      }
      throw new Error(errorMessage);
    }

    const blob = await response.blob();
    if (typeof window !== 'undefined' && typeof document !== 'undefined') {
      const blobUrl = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = res.filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(blobUrl);
    }

    return res;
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
