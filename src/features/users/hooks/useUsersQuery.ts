import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/constants/queryKeys";
import { userService } from "../services/user.service";
import type { User, UserFilterParams } from "../types/user.types";

export function useUsersQuery(filters: UserFilterParams = {}) {
  return useQuery<User[]>({
    queryKey: queryKeys.users.list(filters),
    queryFn: () => userService.getUsers(filters),
  });
}

export function useUserCountsQuery() {
  return useQuery<User[], Error, Record<string, number>>({
    queryKey: queryKeys.users.counts(),
    queryFn: () => userService.getUsers(),
    select: (users) => ({
      "": users.length,
      ACTIVE: users.filter((u) => u.status === "ACTIVE").length,
      SUSPENDED: users.filter((u) => u.status === "SUSPENDED").length,
    }),
  });
}
