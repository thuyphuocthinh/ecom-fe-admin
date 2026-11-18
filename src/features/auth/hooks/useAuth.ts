import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { session, ApiError } from "@/libs/api";
import { queryKeys } from "@/constants/queryKeys";
import { authService } from "../services/auth.service";
import type {
  AdminUser,
  AuthContextValue,
  LoginCredentials,
} from "../types/auth.types";

export function useAuth(): AuthContextValue {
  const queryClient = useQueryClient();

  // 1. Quản lý server state hồ sơ người dùng qua TanStack Query (Zero useEffect!)
  const { data: user = null, isLoading } = useQuery<AdminUser | null>({
    queryKey: queryKeys.auth.me(),
    queryFn: async () => {
      const token = session.getAccessToken();
      if (!token) return null;

      try {
        return await authService.getMe();
      } catch (error) {
        const status =
          error instanceof ApiError
            ? error.status
            : typeof error === "object" && error !== null && "status" in error
              ? (error as { status: number }).status
              : undefined;

        if (status === 401 || status === 403) {
          session.clear();
          return null;
        }
        throw error;
      }
    },
    staleTime: 10 * 60 * 1000,
    retry: false,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });

  // 2. Mutation Đăng nhập
  const loginMutation = useMutation({
    mutationFn: async (credentials: LoginCredentials) => {
      const tokens = await authService.login(credentials);
      session.set(tokens);
      const me = await authService.getMe();
      queryClient.setQueryData(queryKeys.auth.me(), me);
      return me;
    },
    onSuccess: (me) => {
      queryClient.setQueryData(queryKeys.auth.me(), me);
      toast.success("Đăng nhập thành công!");
    },
    onError: () => {
      session.clear();
      queryClient.setQueryData(queryKeys.auth.me(), null);
    },
  });

  // 3. Mutation Đăng xuất
  const logoutMutation = useMutation({
    mutationFn: async () => {
      await authService.logout();
    },
    onMutate: () => {
      session.clear();
      queryClient.setQueryData(queryKeys.auth.me(), null);
    },
    onSettled: () => {
      session.clear();
      queryClient.setQueryData(queryKeys.auth.me(), null);
      queryClient.removeQueries({
        predicate: (query) => {
          const key = query.queryKey;
          return !(key[0] === "admin" && key[1] === "auth" && key[2] === "me");
        },
      });
      toast.info("Đã đăng xuất khỏi hệ thống.");
    },
  });

  return {
    user,
    isAuthenticated: Boolean(user),
    isLoading,
    login: async (credentials: LoginCredentials) => {
      await loginMutation.mutateAsync(credentials);
    },
    logout: async () => {
      await logoutMutation.mutateAsync();
    },
    isLoggingIn: loginMutation.isPending,
    isLoggingOut: logoutMutation.isPending,
  };
}
