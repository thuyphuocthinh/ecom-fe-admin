import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/constants/queryKeys";
import { roleService } from "../services/role.service";
import type { RoleItem } from "../types/role.types";

export function useRolesQuery() {
  return useQuery<RoleItem[]>({
    queryKey: queryKeys.roles.list(),
    queryFn: () => roleService.listRoles(),
    staleTime: 5 * 60 * 1000,
  });
}
