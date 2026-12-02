import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/constants/queryKeys";
import { supportService } from "../services/support.service";
import type { ListAdminSupportTicketsParams } from "../types/support.types";

export function useSupportTicketsQuery(
  params: ListAdminSupportTicketsParams = {},
) {
  return useQuery({
    queryKey: queryKeys.support.list(params),
    queryFn: () => supportService.listTickets(params),
  });
}

export function useSupportCountsQuery(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: queryKeys.support.counts(),
    queryFn: () => supportService.getCounts(),
    enabled: options?.enabled ?? true,
    refetchInterval: 30_000,
    refetchIntervalInBackground: false,
  });
}

export function useSupportTicketDetailQuery(ticketId: string | null) {
  return useQuery({
    queryKey: queryKeys.support.detail(ticketId ?? ""),
    queryFn: () => supportService.getDetail(ticketId!),
    enabled: Boolean(ticketId),
  });
}
