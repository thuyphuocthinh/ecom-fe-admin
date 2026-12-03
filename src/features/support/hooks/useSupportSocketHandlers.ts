import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/constants/queryKeys";
import {
  SOCKET_EVENT,
  type SupportMessageNewPayload,
  type SupportTicketUpdatedPayload,
  type WsEnvelope,
} from "@/constants/socket";
import { useSocket } from "@/providers/socket-context";
import type { AdminSupportTicketDetail } from "../types/support.types";

export function useSupportSocketHandlers(): void {
  const { socket, isReady } = useSocket();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!socket || !isReady) return;

    const onTicketCreated = () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.support.lists(),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.support.counts(),
      });
    };

    const onCountsChanged = () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.support.counts(),
      });
    };

    const onMessageNew = ({ data }: WsEnvelope<SupportMessageNewPayload>) => {
      queryClient.setQueryData<AdminSupportTicketDetail>(
        queryKeys.support.detail(data.ticketId),
        (prev) => {
          if (!prev || prev.messages.some((m) => m.id === data.message.id)) {
            return prev;
          }
          return {
            ...prev,
            version: data.version,
            status: data.status,
            messageCount: prev.messages.length + 1,
            messages: [...prev.messages, data.message],
          };
        },
      );
      void queryClient.invalidateQueries({
        queryKey: queryKeys.support.lists(),
      });
    };

    const onTicketUpdated = ({
      data,
    }: WsEnvelope<SupportTicketUpdatedPayload>) => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.support.detail(data.ticketId),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.support.lists(),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.support.counts(),
      });
    };

    const onReconnect = () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.support.all });
    };

    socket.on(SOCKET_EVENT.SUPPORT_TICKET_CREATED, onTicketCreated);
    socket.on(SOCKET_EVENT.SUPPORT_COUNTS_CHANGED, onCountsChanged);
    socket.on(SOCKET_EVENT.SUPPORT_MESSAGE_NEW, onMessageNew);
    socket.on(SOCKET_EVENT.SUPPORT_TICKET_UPDATED, onTicketUpdated);
    socket.io.on("reconnect", onReconnect);

    return () => {
      socket.off(SOCKET_EVENT.SUPPORT_TICKET_CREATED, onTicketCreated);
      socket.off(SOCKET_EVENT.SUPPORT_COUNTS_CHANGED, onCountsChanged);
      socket.off(SOCKET_EVENT.SUPPORT_MESSAGE_NEW, onMessageNew);
      socket.off(SOCKET_EVENT.SUPPORT_TICKET_UPDATED, onTicketUpdated);
      socket.io.off("reconnect", onReconnect);
    };
  }, [socket, isReady, queryClient]);
}
