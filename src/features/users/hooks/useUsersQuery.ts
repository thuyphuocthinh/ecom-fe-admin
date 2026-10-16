import { useQuery } from "@tanstack/react-query";
import { userService } from "../services/user.service";
import type { User, UserFilterParams } from "../types/user.types";

export const USERS_QUERY_KEY = ["admin", "users"] as const;

export function useUsersQuery(filters: UserFilterParams = {}) {
  return useQuery<User[]>({
    queryKey: [...USERS_QUERY_KEY, filters],
    queryFn: () => userService.getUsers(filters),
  });
}

export function useUserCountsQuery() {
  return useQuery<User[], Error, Record<string, number>>({
    queryKey: USERS_QUERY_KEY,
    queryFn: () => userService.getUsers(),
    select: (users) => {
      return {
        "": users.length,
        ACTIVE: users.filter((u) => u.status === "ACTIVE").length,
        SUSPENDED: users.filter((u) => u.status === "SUSPENDED").length,
      };
    },
  });
}
