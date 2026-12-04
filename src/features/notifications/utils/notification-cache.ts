import type { InfiniteData, QueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/constants/queryKeys";
import type { PageMeta } from "@/libs/api";
import type {
  AdminNotificationFilterParams,
  AdminNotificationItem,
  NotificationCategory,
} from "../types/notification.types";

export interface AdminNotificationListPage {
  items: AdminNotificationItem[];
  meta?: PageMeta;
}

export type AdminNotificationsInfiniteData = InfiniteData<
  AdminNotificationListPage,
  string | undefined
>;

export type AdminNotificationListFilters = Pick<
  AdminNotificationFilterParams,
  "category" | "unreadOnly"
>;

function matchesFilters(
  notification: AdminNotificationItem,
  filters: AdminNotificationListFilters,
): boolean {
  if (filters.category && notification.category !== filters.category) {
    return false;
  }
  if (filters.unreadOnly && notification.readAt !== null) {
    return false;
  }
  return true;
}

export function prependNotificationToCache(
  queryClient: QueryClient,
  notification: AdminNotificationItem,
): boolean {
  const queries = queryClient.getQueriesData<AdminNotificationsInfiniteData>({
    queryKey: queryKeys.notifications.lists(),
  });

  const alreadyCached = queries.some(([, data]) =>
    data?.pages.some((p) => p.items.some((i) => i.id === notification.id)),
  );

  for (const [queryKey, data] of queries) {
    if (!data || data.pages.length === 0) continue;
    const filters = (queryKey[2] ?? {}) as AdminNotificationListFilters;
    const shouldPrepend =
      matchesFilters(notification, filters) &&
      !data.pages.some((p) => p.items.some((i) => i.id === notification.id));

    if (!shouldPrepend) {
      continue;
    }

    queryClient.setQueryData<AdminNotificationsInfiniteData>(queryKey, {
      ...data,
      pages: data.pages.map((page, idx) => ({
        ...page,
        items:
          idx === 0 ? [notification, ...page.items] : page.items,
      })),
    });
  }

  if (notification.readAt === null && !alreadyCached) {
    queryClient.setQueryData<number>(
      queryKeys.notifications.unreadCount(),
      (prev = 0) => prev + 1,
    );
  }

  return !alreadyCached;
}

export function applyNotificationReadToCache(
  queryClient: QueryClient,
  params: { notificationId: string; readAt: string; unreadCount: number },
): void {
  queryClient.setQueriesData<AdminNotificationsInfiniteData>(
    { queryKey: queryKeys.notifications.lists() },
    (prev) =>
      prev && {
        ...prev,
        pages: prev.pages.map((page) => ({
          ...page,
          items: page.items.map((item) =>
            item.id === params.notificationId && item.readAt === null
              ? { ...item, readAt: params.readAt }
              : item,
          ),
        })),
      },
  );
  queryClient.setQueryData<number>(
    queryKeys.notifications.unreadCount(),
    params.unreadCount,
  );
}

export function applyNotificationReadAllToCache(
  queryClient: QueryClient,
  params: {
    category?: NotificationCategory | null;
    readAt: string;
    unreadCount: number;
  },
): void {
  const targetCategory = params.category ?? null;
  queryClient.setQueriesData<AdminNotificationsInfiniteData>(
    { queryKey: queryKeys.notifications.lists() },
    (prev) =>
      prev && {
        ...prev,
        pages: prev.pages.map((page) => ({
          ...page,
          items: page.items.map((item) =>
            (targetCategory === null || item.category === targetCategory) &&
            item.readAt === null
              ? { ...item, readAt: params.readAt }
              : item,
          ),
        })),
      },
  );
  queryClient.setQueryData<number>(
    queryKeys.notifications.unreadCount(),
    params.unreadCount,
  );
}

const DOMAIN_INVALIDATORS: Record<
  string,
  (queryClient: QueryClient, notification: AdminNotificationItem) => void
> = {
  ORDER: (qc, n) => {
    void qc.invalidateQueries({ queryKey: queryKeys.orders.all });
    void qc.invalidateQueries({ queryKey: queryKeys.orders.counts() });
    if (n.targetId) {
      void qc.invalidateQueries({
        queryKey: queryKeys.orders.detail(n.targetId),
      });
    }
  },
  SUPPORT: (qc, n) => {
    void qc.invalidateQueries({ queryKey: queryKeys.support.lists() });
    void qc.invalidateQueries({ queryKey: queryKeys.support.counts() });
    if (n.targetId) {
      void qc.invalidateQueries({
        queryKey: queryKeys.support.detail(n.targetId),
      });
    }
  },
};

export function invalidateAdminNotificationDomain(
  queryClient: QueryClient,
  notification: AdminNotificationItem,
): void {
  DOMAIN_INVALIDATORS[notification.category]?.(queryClient, notification);
}
