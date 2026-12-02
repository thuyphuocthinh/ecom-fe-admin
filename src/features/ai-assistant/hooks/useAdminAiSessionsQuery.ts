import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/constants/queryKeys";
import { AI_SESSIONS_PAGE_SIZE } from "../constants/ai-assistant.constants";
import { adminAiService } from "../services/admin-ai.service";

export function useAdminAiSessionsQuery(enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.ai.sessions({ limit: AI_SESSIONS_PAGE_SIZE }),
    queryFn: () =>
      adminAiService.listSessions({
        page: 1,
        limit: AI_SESSIONS_PAGE_SIZE,
      }),
    enabled,
    staleTime: 0,
    refetchOnMount: "always",
  });
}

export function useArchiveAdminAiSessionMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (sessionId: string) => adminAiService.archiveSession(sessionId),
    onSettled: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.ai.all,
      });
    },
  });
}
