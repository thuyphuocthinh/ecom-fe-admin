import { describe, expect, it, vi, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import {
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
import type { ReactNode } from "react";
import type { Socket } from "socket.io-client";
import { toast } from "sonner";
import { queryKeys } from "@/constants/queryKeys";
import { SOCKET_EVENT } from "@/constants/socket";
import { SocketContext } from "@/providers/socket-context";
import type { AdminNotificationItem } from "../types/notification.types";
import type { AdminNotificationsInfiniteData } from "../utils/notification-cache";
import { useNotificationSocketHandlers } from "./useNotificationSocketHandlers";

vi.mock("@/components/common/ToastHost", () => ({
  REALTIME_TOASTER_ID: "realtime-notifications",
}));

vi.mock("sonner", () => ({
  toast: {
    info: vi.fn(),
  },
}));

type Listener = (payload: unknown) => void;

function createMockSocket() {
  const listeners = new Map<string, Set<Listener>>();
  const ioListeners = new Map<string, Set<Listener>>();

  const add = (map: Map<string, Set<Listener>>, event: string, fn: Listener) => {
    if (!map.has(event)) map.set(event, new Set());
    map.get(event)!.add(fn);
  };
  const remove = (map: Map<string, Set<Listener>>, event: string, fn: Listener) => {
    map.get(event)?.delete(fn);
  };

  return {
    on: vi.fn((event: string, fn: Listener) => add(listeners, event, fn)),
    off: vi.fn((event: string, fn: Listener) => remove(listeners, event, fn)),
    io: {
      on: vi.fn((event: string, fn: Listener) => add(ioListeners, event, fn)),
      off: vi.fn((event: string, fn: Listener) => remove(ioListeners, event, fn)),
      emit: (event: string, payload?: unknown) => {
        ioListeners.get(event)?.forEach((fn) => fn(payload));
      },
    },
    emitServer: (event: string, payload: unknown) => {
      listeners.get(event)?.forEach((fn) => fn(payload));
    },
  };
}

function makeNotification(
  overrides: Partial<AdminNotificationItem> = {},
): AdminNotificationItem {
  return {
    id: "notif-1",
    scope: "ADMIN",
    category: "ORDER",
    type: "ORDER_CREATED",
    targetType: "ORDER",
    targetId: "ord-101",
    title: "Đơn mới",
    body: "Chi tiết",
    payload: { total: 300000, paymentMethod: "COD" },
    readAt: null,
    createdAt: "2026-12-03T07:00:00.000Z",
    ...overrides,
  };
}

describe("useNotificationSocketHandlers (Admin)", () => {
  let queryClient: QueryClient;
  let mockSocket: ReturnType<typeof createMockSocket>;

  beforeEach(() => {
    vi.clearAllMocks();
    queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    mockSocket = createMockSocket();
  });

  function renderSocketHook(options?: {
    getCurrentUrl?: () => string;
    onNavigate?: (route: string) => void;
  }) {
    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>
        <SocketContext.Provider
          value={{
            socket: mockSocket as unknown as Socket,
            status: "connected",
            isReady: true,
          }}
        >
          {children}
        </SocketContext.Provider>
      </QueryClientProvider>
    );

    return renderHook(() => useNotificationSocketHandlers(options), { wrapper });
  }

  it("ignores CUSTOMER scope notifications", () => {
    queryClient.setQueryData<number>(queryKeys.notifications.unreadCount(), 2);
    renderSocketHook();

    act(() => {
      mockSocket.emitServer(SOCKET_EVENT.NOTIFICATION_NEW, {
        data: {
          notification: makeNotification({ id: "cust-1", scope: "CUSTOMER" }),
          unreadCount: 99,
        },
      });
    });

    expect(queryClient.getQueryData(queryKeys.notifications.unreadCount())).toBe(2);
    expect(toast.info).not.toHaveBeenCalled();
  });

  it("prepends ADMIN notification, deduplicates by id, invalidates order queries, and navigates on toast action", () => {
    const onNavigate = vi.fn();
    const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");

    queryClient.setQueryData<number>(queryKeys.notifications.unreadCount(), 0);
    queryClient.setQueryData<AdminNotificationsInfiniteData>(
      queryKeys.notifications.list({}),
      {
        pages: [{ items: [], meta: { hasMore: false } }],
        pageParams: [undefined],
      },
    );

    renderSocketHook({
      getCurrentUrl: () => "/dashboard",
      onNavigate,
    });

    const notif = makeNotification({ id: "notif-10", targetId: "ord-10" });

    act(() => {
      mockSocket.emitServer(SOCKET_EVENT.NOTIFICATION_NEW, {
        data: { notification: notif, unreadCount: 1 },
      });
      mockSocket.emitServer(SOCKET_EVENT.NOTIFICATION_NEW, {
        data: { notification: notif, unreadCount: 1 },
      });
    });

    const listCache = queryClient.getQueryData<AdminNotificationsInfiniteData>(
      queryKeys.notifications.list({}),
    );

    expect(listCache?.pages[0].items).toHaveLength(1);
    expect(queryClient.getQueryData(queryKeys.notifications.unreadCount())).toBe(1);
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: queryKeys.orders.all,
    });
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: queryKeys.orders.counts(),
    });

    expect(toast.info).toHaveBeenCalledTimes(1);
    const toastOptions = vi.mocked(toast.info).mock.calls[0][1] as {
      toasterId?: string;
      action?: { label: string; onClick: () => void };
    };
    expect(toastOptions.toasterId).toBe("realtime-notifications");
    expect(toastOptions.action?.label).toBe("Xem");
    toastOptions.action?.onClick();
    expect(onNavigate).toHaveBeenCalledWith("/orders?orderId=ord-10");
  });

  it("suppresses toast when admin is already viewing the matching drawer", () => {
    queryClient.setQueryData<number>(queryKeys.notifications.unreadCount(), 0);

    renderSocketHook({
      getCurrentUrl: () => "/support?ticketId=tkt-55",
    });

    act(() => {
      mockSocket.emitServer(SOCKET_EVENT.NOTIFICATION_NEW, {
        data: {
          notification: makeNotification({
            id: "notif-tkt",
            category: "SUPPORT",
            type: "SUPPORT_CUSTOMER_REPLIED",
            targetType: "SUPPORT_TICKET",
            targetId: "tkt-55",
            payload: { ticketCode: "TK-55", preview: "Alo shop" },
          }),
          unreadCount: 1,
        },
      });
    });

    expect(queryClient.getQueryData(queryKeys.notifications.unreadCount())).toBe(1);
    expect(toast.info).not.toHaveBeenCalled();
  });

  it("syncs notification:read, notification:read_all, and socket reconnect", () => {
    const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");
    const n1 = makeNotification({ id: "n1", category: "ORDER", readAt: null });
    const n2 = makeNotification({
      id: "n2",
      category: "SUPPORT",
      targetType: "SUPPORT_TICKET",
      readAt: null,
    });

    queryClient.setQueryData<number>(queryKeys.notifications.unreadCount(), 2);
    queryClient.setQueryData<AdminNotificationsInfiniteData>(
      queryKeys.notifications.list({}),
      {
        pages: [{ items: [n1, n2], meta: { hasMore: false } }],
        pageParams: [undefined],
      },
    );

    renderSocketHook();

    act(() => {
      mockSocket.emitServer(SOCKET_EVENT.NOTIFICATION_READ, {
        data: {
          scope: "ADMIN",
          notificationId: "n1",
          readAt: "2026-12-03T07:05:00.000Z",
          unreadCount: 1,
        },
      });
    });

    expect(queryClient.getQueryData(queryKeys.notifications.unreadCount())).toBe(1);
    let cached = queryClient.getQueryData<AdminNotificationsInfiniteData>(
      queryKeys.notifications.list({}),
    );
    expect(cached?.pages[0].items[0].readAt).toBe("2026-12-03T07:05:00.000Z");
    expect(cached?.pages[0].items[1].readAt).toBeNull();

    act(() => {
      mockSocket.emitServer(SOCKET_EVENT.NOTIFICATION_READ_ALL, {
        data: {
          scope: "ADMIN",
          category: null,
          readAt: "2026-12-03T07:10:00.000Z",
          unreadCount: 0,
        },
      });
    });

    expect(queryClient.getQueryData(queryKeys.notifications.unreadCount())).toBe(0);
    cached = queryClient.getQueryData<AdminNotificationsInfiniteData>(
      queryKeys.notifications.list({}),
    );
    expect(cached?.pages[0].items[1].readAt).toBe("2026-12-03T07:10:00.000Z");

    act(() => {
      mockSocket.io.emit("reconnect");
    });
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: queryKeys.notifications.all,
    });
  });
});
