import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { PagedList } from "@/libs/api";
import { queryKeys } from "@/constants/queryKeys";
import { backupService } from "../services/backup.service";
import type { DatabaseBackup, BackupListParams } from "../types/backup.types";

/**
 * Hook truy vấn danh sách bản sao lưu có phân trang, bộ lọc và Smart Polling mỗi 4 giây.
 * Khi danh sách có ít nhất một bản ghi ở trạng thái IN_PROGRESS, refetchInterval được kích hoạt (4000ms).
 * Tự động dừng polling khi tất cả bản ghi đều đã hoàn thành (COMPLETED) hoặc thất bại (FAILED).
 */
export function useBackupsQuery(params: BackupListParams = {}) {
  return useQuery<PagedList<DatabaseBackup>>({
    queryKey: queryKeys.backups.list(params),
    queryFn: () => backupService.getBackups(params),
    placeholderData: keepPreviousData,
    refetchInterval: (query) => {
      const data = query.state.data;
      if (!data?.items) return false;
      const hasInProgress = data.items.some((item) => item.status === "IN_PROGRESS");
      return hasInProgress ? 4000 : false;
    },
  });
}
