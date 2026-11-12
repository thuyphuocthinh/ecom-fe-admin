import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { queryKeys } from "@/constants/queryKeys";
import { backupService } from "../services/backup.service";
import type { TriggerBackupDto, BackupDownloadUrlResponse } from "../types/backup.types";

export function useBackupMutations() {
  const queryClient = useQueryClient();

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.backups.all });
  };

  /**
   * Kích hoạt phiên sao lưu thủ công (POST /api/v1/admin/backups)
   */
  const triggerBackup = useMutation({
    mutationFn: (dto: TriggerBackupDto = {}) => backupService.triggerBackup(dto),
    onSuccess: (res) => {
      toast.success("Đã tiếp nhận yêu cầu sao lưu, tiến trình đang chạy ngầm", {
        description: `Mã phiên: ${res.backupId}`,
      });
    },
    onSettled: () => {
      invalidate();
    },
  });

  /**
   * Kích hoạt tải xuống an toàn trực tiếp (GET /api/v1/admin/backups/:id/download-url)
   */
  const downloadBackup = useMutation({
    mutationFn: (id: string) => backupService.downloadBackup(id),
    onSuccess: (res: BackupDownloadUrlResponse) => {
      toast.success("Bắt đầu tải file sao lưu", {
        description: res.filename,
      });
    },
    onError: (error: Error) => {
      toast.error("Không thể tải file sao lưu", {
        description: error.message,
      });
    },
  });

  /**
   * Xóa vĩnh viễn bản sao lưu (DELETE /api/v1/admin/backups/:id)
   */
  const deleteBackup = useMutation({
    mutationFn: (id: string) => backupService.deleteBackup(id),
    onSuccess: () => {
      toast.success("Đã xóa bản sao lưu thành công");
    },
    onSettled: () => {
      invalidate();
    },
  });

  return {
    triggerBackup,
    downloadBackup,
    deleteBackup,
  };
}
