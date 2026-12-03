import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { queryKeys } from "@/constants/queryKeys";
import { AI_SESSIONS_PAGE_SIZE } from "../constants/ai-assistant.constants";
import { adminAiService } from "../services/admin-ai.service";

export function useAdminAiSessionsQuery(params: {
  enabled: boolean;
  q?: string;
  domain?: string;
}) {
  const q = params.q?.trim() || undefined;
  const domain = params.domain && params.domain !== "all" ? params.domain : undefined;

  return useInfiniteQuery({
    queryKey: queryKeys.ai.sessions({
      limit: AI_SESSIONS_PAGE_SIZE,
      q,
      domain,
    }),
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      adminAiService.listSessions({
        page: pageParam,
        limit: AI_SESSIONS_PAGE_SIZE,
        q,
        domain,
      }),
    getNextPageParam: (lastPage) =>
      lastPage.meta?.hasMore ? (lastPage.meta.page ?? 1) + 1 : undefined,
    enabled: params.enabled,
    staleTime: 0,
    refetchOnMount: "always",
  });
}

export function useRenameAdminAiSessionMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ sessionId, title }: { sessionId: string; title: string }) =>
      adminAiService.renameSession(sessionId, title),
    onSettled: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.ai.sessionLists(),
      });
    },
  });
}

export function useArchiveAdminAiSessionMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (sessionId: string) => adminAiService.archiveSession(sessionId),
    onSettled: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.ai.sessionLists(),
      });
    },
  });
}
