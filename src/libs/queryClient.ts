import { QueryClient, MutationCache, QueryCache } from "@tanstack/react-query";
import { toast } from "sonner";
import { ApiError } from "./api/errors";

export function handleMutationError(error: unknown) {
  // ApiError is already intercepted and displayed in Vietnamese by api.onError in ToastHost
  if (!(error instanceof ApiError)) {
    const message = error instanceof Error ? error.message : "Thao tác không thành công";
    toast.error(message || "Thao tác không thành công");
  }
}

export function handleQueryError(error: unknown) {
  // ApiError is already intercepted and displayed in Vietnamese by api.onError in ToastHost
  if (!(error instanceof ApiError)) {
    const message = error instanceof Error ? error.message : "Không thể tải dữ liệu";
    toast.error(message || "Không thể tải dữ liệu");
  }
}

export function createQueryClient(): QueryClient {
  return new QueryClient({
    queryCache: new QueryCache({
      onError: handleQueryError,
    }),
    mutationCache: new MutationCache({
      onError: handleMutationError,
    }),
    defaultOptions: {
      queries: {
        staleTime: 1000 * 60 * 1, // 1 minute default cache freshness
        gcTime: 1000 * 60 * 10, // 10 minutes garbage collection
        refetchOnWindowFocus: false,
        retry(failureCount, error) {
          if (
            error instanceof ApiError &&
            error.status >= 400 &&
            error.status < 500
          ) {
            return false;
          }
          return failureCount < 2;
        },
      },
      mutations: {
        retry: false,
      },
    },
  });
}

export const queryClient = createQueryClient();
