import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/constants/queryKeys";
import { roleService } from "../services/role.service";
import type { PermissionItem } from "../types/role.types";

export function usePermissionsQuery() {
  return useQuery<Record<string, PermissionItem[]>>({
    queryKey: queryKeys.permissions.list(),
    queryFn: () => roleService.listPermissions(),
    staleTime: 30 * 60 * 1000, // Danh mục quyền rất hiếm khi thay đổi
  });
}
