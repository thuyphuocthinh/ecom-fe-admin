import { useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { REALTIME_TOASTER_ID } from "@/components/common/ToastHost";
import { queryKeys } from "@/constants/queryKeys";
import {
  SOCKET_EVENT,
  type NotificationNewWsPayload,
  type NotificationReadAllWsPayload,
  type NotificationReadWsPayload,
  type WsEnvelope,
} from "@/constants/socket";
import { useSocket } from "@/providers/socket-context";
import { ADMIN_TARGET_VIEW_MATCHERS } from "../constants/notification.constants";
import { formatAdminNotificationCopy } from "../utils/formatAdminNotificationCopy";
import { resolveAdminNotificationRoute } from "../utils/resolveAdminNotificationRoute";
import {
  applyNotificationReadAllToCache,
  applyNotificationReadToCache,
  invalidateAdminNotificationDomain,
  prependNotificationToCache,
} from "../utils/notification-cache";

export interface AdminNotificationSocketOptions {
  getCurrentUrl?: () => string;
  onNavigate?: (route: string) => void;
}

export function useNotificationSocketHandlers(
  options: AdminNotificationSocketOptions = {},
): void {
  const { socket, isReady } = useSocket();
  const queryClient = useQueryClient();

  const getCurrentUrlRef = useRef(
    options.getCurrentUrl ??
      (() =>
        typeof window !== "undefined"
          ? window.location.pathname + window.location.search
          : ""),
  );
  const onNavigateRef = useRef(
    options.onNavigate ??
      ((route: string) => {
        if (typeof window !== "undefined") window.location.assign(route);
      }),
  );

  useEffect(() => {
    if (options.getCurrentUrl) getCurrentUrlRef.current = options.getCurrentUrl;
    if (options.onNavigate) onNavigateRef.current = options.onNavigate;
  }, [options.getCurrentUrl, options.onNavigate]);

  useEffect(() => {
    if (!socket || !isReady) return;

    const onNotificationNew = ({
      data,
    }: WsEnvelope<NotificationNewWsPayload>) => {
      const notification = data?.notification;
      if (!notification || notification.scope !== "ADMIN") return;

      const inserted = prependNotificationToCache(queryClient, notification);
      invalidateAdminNotificationDomain(queryClient, notification);

      const isViewing =
        ADMIN_TARGET_VIEW_MATCHERS[notification.targetType]?.(
          getCurrentUrlRef.current(),
          notification,
        ) ?? false;
      if (!inserted || isViewing) return;

      const copy = formatAdminNotificationCopy(notification);
      const route = resolveAdminNotificationRoute(notification);
      toast.info(copy.title, {
        toasterId: REALTIME_TOASTER_ID,
        description: copy.body,
        action: {
          label: "Xem",
          onClick: () => onNavigateRef.current(route),
        },
      });
    };

    const onNotificationRead = ({
      data,
    }: WsEnvelope<NotificationReadWsPayload>) => {
      if (data?.scope === "ADMIN") {
        applyNotificationReadToCache(queryClient, data);
      }
    };

    const onNotificationReadAll = ({
      data,
    }: WsEnvelope<NotificationReadAllWsPayload>) => {
      if (data?.scope !== "ADMIN") return;
      applyNotificationReadAllToCache(queryClient, data);
      void queryClient.invalidateQueries({
        queryKey: queryKeys.notifications.lists(),
      });
    };

    const onReconnect = () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.notifications.all,
      });
    };

    socket.on(SOCKET_EVENT.NOTIFICATION_NEW, onNotificationNew);
    socket.on(SOCKET_EVENT.NOTIFICATION_READ, onNotificationRead);
    socket.on(SOCKET_EVENT.NOTIFICATION_READ_ALL, onNotificationReadAll);
    socket.io.on("reconnect", onReconnect);

    return () => {
      socket.off(SOCKET_EVENT.NOTIFICATION_NEW, onNotificationNew);
      socket.off(SOCKET_EVENT.NOTIFICATION_READ, onNotificationRead);
      socket.off(SOCKET_EVENT.NOTIFICATION_READ_ALL, onNotificationReadAll);
      socket.io.off("reconnect", onReconnect);
    };
  }, [socket, isReady, queryClient]);
}
