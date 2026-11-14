import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { PagedList } from "@/libs/api";
import { queryKeys } from "@/constants/queryKeys";
import { userService } from "../services/user.service";
import type { User, UserFilterParams, AdminUserDetail } from "../types/user.types";

export function useUsersQuery(filters: UserFilterParams = {}) {
  return useQuery<PagedList<User>>({
    queryKey: queryKeys.users.list(filters),
    queryFn: () => userService.getUsers(filters),
    placeholderData: keepPreviousData,
  });
}

export function useUserCountsQuery() {
  return useQuery<Record<string, number>>({
    queryKey: queryKeys.users.counts(),
    queryFn: () => userService.getStatusCounts(),
  });
}

export function useUserDetailQuery(id: string | null | undefined) {
  return useQuery<AdminUserDetail>({
    queryKey: queryKeys.users.detail(id || ""),
    queryFn: () => userService.getUserDetail(id!),
    enabled: Boolean(id),
  });
}
