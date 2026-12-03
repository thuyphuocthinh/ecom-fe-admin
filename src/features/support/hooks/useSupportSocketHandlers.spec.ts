import { renderHook } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createElement, type ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { queryKeys } from "@/constants/queryKeys";
import { SOCKET_EVENT } from "@/constants/socket";
import { SocketContext } from "@/providers/socket-context";
import type { AdminSupportTicketDetail } from "../types/support.types";
import { useSupportSocketHandlers } from "./useSupportSocketHandlers";

function createMockSocket() {
  const handlers = new Map<string, (...args: unknown[]) => void>();
  const ioHandlers = new Map<string, (...args: unknown[]) => void>();
  return {
    on: vi.fn((event: string, cb: (...args: unknown[]) => void) => {
      handlers.set(event, cb);
    }),
    off: vi.fn((event: string) => {
      handlers.delete(event);
    }),
    io: {
      on: vi.fn((event: string, cb: (...args: unknown[]) => void) => {
        ioHandlers.set(event, cb);
      }),
      off: vi.fn((event: string) => {
        ioHandlers.delete(event);
      }),
    },
    trigger: (event: string, payload?: unknown) =>
      handlers.get(event)?.(payload),
    triggerIo: (event: string) => ioHandlers.get(event)?.(),
  };
}

describe("useSupportSocketHandlers (Admin)", () => {
  it("invalidates counts/lists on ticket created and appends internal/public message to detail cache", () => {
    const queryClient = new QueryClient();
    const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");
    const mockSocket = createMockSocket();

    queryClient.setQueryData<AdminSupportTicketDetail>(
      queryKeys.support.detail("tkt_1"),
      {
        id: "tkt_1",
        ticketCode: "TK-001",
        orderId: null,
        aiSessionId: null,
        subject: "Test",
        category: "ORDER_ISSUE",
        priority: "NORMAL",
        status: "IN_PROGRESS",
        version: 1,
        aiHandoverSummary: null,
        customer: { id: "u1", displayName: "A", email: "a@test.com" },
        assignedTo: null,
        messageCount: 1,
        lastRepliedAt: null,
        resolvedAt: null,
        createdAt: "2026-12-02T00:00:00Z",
        updatedAt: "2026-12-02T00:00:00Z",
        messages: [],
      },
    );

    const wrapper = ({ children }: { children: ReactNode }) =>
      createElement(
        QueryClientProvider,
        { client: queryClient },
        createElement(
          SocketContext.Provider,
          {
            value: {
              socket: mockSocket as never,
              status: "connected",
              isReady: true,
            },
          },
          children,
        ),
      );

    renderHook(() => useSupportSocketHandlers(), { wrapper });

    mockSocket.trigger(SOCKET_EVENT.SUPPORT_TICKET_CREATED, {
      event: SOCKET_EVENT.SUPPORT_TICKET_CREATED,
      data: { ticketId: "tkt_2", ticketCode: "TK-002" },
    });
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: queryKeys.support.lists(),
    });
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: queryKeys.support.counts(),
    });

    mockSocket.trigger(SOCKET_EVENT.SUPPORT_MESSAGE_NEW, {
      event: SOCKET_EVENT.SUPPORT_MESSAGE_NEW,
      data: {
        ticketId: "tkt_1",
        version: 2,
        status: "IN_PROGRESS",
        message: {
          id: "m_internal",
          senderType: "STAFF",
          senderId: "s1",
          senderName: "Supervisor",
          body: "Ghi chú nội bộ",
          isInternal: true,
          attachments: [],
          createdAt: "2026-12-02T00:02:00Z",
        },
      },
    });

    const detail = queryClient.getQueryData<AdminSupportTicketDetail>(
      queryKeys.support.detail("tkt_1"),
    );
    expect(detail?.messages).toHaveLength(1);
    expect(detail?.messages[0].isInternal).toBe(true);
  });
});
