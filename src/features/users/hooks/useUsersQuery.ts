import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { PagedList } from "@/libs/api";
import { queryKeys } from "@/constants/queryKeys";
import { userService } from "../services/user.service";
import type { User, UserFilterParams } from "../types/user.types";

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
