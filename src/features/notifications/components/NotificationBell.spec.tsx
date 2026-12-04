import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ApiResult, PageMeta } from "@/libs/api";
import { notificationService } from "../services/notification.service";
import type { AdminNotificationItem } from "../types/notification.types";
import { NotificationBell } from "./NotificationBell";

const SAMPLE_ITEMS: AdminNotificationItem[] = [
  {
    id: "n-order-1",
    scope: "ADMIN",
    category: "ORDER",
    type: "ORDER_CREATED",
    targetType: "ORDER",
    targetId: "ord-777",
    title: "Đơn mới",
    body: "Đơn #ORD777",
    payload: { total: 500000, paymentMethod: "ONLINE" },
    readAt: null,
    createdAt: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
  },
  {
    id: "n-support-1",
    scope: "ADMIN",
    category: "SUPPORT",
    type: "SUPPORT_TICKET_CREATED",
    targetType: "SUPPORT_TICKET",
    targetId: "tkt-888",
    title: "Ticket mới",
    body: "Body gốc",
    payload: { ticketCode: "TK-888", subject: "Cần hỗ trợ đổi trả" },
    readAt: "2026-12-03T06:00:00.000Z",
    createdAt: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
  },
];

const apiResult = <T,>(data: T, meta?: PageMeta): ApiResult<T> => ({
  data,
  meta,
  replayed: false,
});

function renderBell() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={["/dashboard"]}>
        <NotificationBell />
        <Routes>
          <Route path="/dashboard" element={<div>Dashboard View</div>} />
          <Route path="/orders" element={<div>Orders DeepLink Route</div>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe("NotificationBell (Admin)", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("caps unread badge at 99+ and renders loading -> empty states", async () => {
    const user = userEvent.setup();
    vi.spyOn(notificationService, "getUnreadCount").mockResolvedValue(
      apiResult({ unreadCount: 125 }),
    );

    let resolveList!: (value: ApiResult<AdminNotificationItem[]>) => void;
    vi.spyOn(notificationService, "listNotifications").mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveList = resolve;
        }),
    );

    renderBell();

    const trigger = await screen.findByRole("button", {
      name: "Thông báo (125 chưa đọc)",
    });
    expect(trigger).toHaveTextContent("99+");

    await user.click(trigger);
    expect(
      screen.getByRole("status", { name: "Đang tải thông báo" }),
    ).toBeInTheDocument();

    resolveList(apiResult([], { hasMore: false }));
    expect(
      await screen.findByText("Chưa có thông báo nào"),
    ).toBeInTheDocument();
  });

  it("renders error state with retry button and recovers when refetched", async () => {
    const user = userEvent.setup();
    vi.spyOn(notificationService, "getUnreadCount").mockResolvedValue(
      apiResult({ unreadCount: 1 }),
    );
    const listSpy = vi
      .spyOn(notificationService, "listNotifications")
      .mockRejectedValueOnce(new Error("Network error"))
      .mockResolvedValueOnce(
        apiResult([SAMPLE_ITEMS[0]], { hasMore: false }),
      );

    renderBell();

    await user.click(await screen.findByRole("button", { name: /Thông báo/i }));
    expect(
      await screen.findByText(/Không thể tải danh sách thông báo/i),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Thử lại" }));

    await waitFor(() => expect(listSpy).toHaveBeenCalledTimes(2));
    expect(
      await screen.findByText("Đơn hàng mới cần xử lý"),
    ).toBeInTheDocument();
  });

  it("supports category/unread filtering, load more, mark-all-read, and navigating on item click", async () => {
    const user = userEvent.setup();
    vi.spyOn(notificationService, "getUnreadCount").mockResolvedValue(
      apiResult({ unreadCount: 1 }),
    );
    const listSpy = vi
      .spyOn(notificationService, "listNotifications")
      .mockImplementation(async (params) => {
        if (params?.cursor === "cursor-2") {
          return apiResult([SAMPLE_ITEMS[1]], {
            hasMore: false,
            nextCursor: null,
          });
        }
        if (params?.category === "ORDER") {
          return apiResult([SAMPLE_ITEMS[0]], {
            hasMore: false,
            nextCursor: null,
          });
        }
        return apiResult([SAMPLE_ITEMS[0]], {
          hasMore: true,
          nextCursor: "cursor-2",
        });
      });

    const markReadSpy = vi
      .spyOn(notificationService, "markAsRead")
      .mockResolvedValue(
        apiResult({
          id: "n-order-1",
          readAt: "2026-12-03T07:10:00Z",
          unreadCount: 0,
        }),
      );

    const markAllSpy = vi
      .spyOn(notificationService, "markAllAsRead")
      .mockResolvedValue(
        apiResult({
          updatedCount: 1,
          readAt: "2026-12-03T07:11:00Z",
          unreadCount: 0,
        }),
      );

    renderBell();
    await user.click(await screen.findByRole("button", { name: /Thông báo/i }));

    expect(
      await screen.findByText("Đơn hàng mới cần xử lý"),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Tải thêm" }));
    expect(
      await screen.findByText("Phiếu hỗ trợ mới #TK-888"),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: "Đơn hàng" }));
    await waitFor(() =>
      expect(listSpy).toHaveBeenCalledWith(
        expect.objectContaining({ category: "ORDER" }),
      ),
    );

    await user.click(
      screen.getByRole("button", { name: "Đánh dấu tất cả đã đọc" }),
    );
    await waitFor(() => expect(markAllSpy).toHaveBeenCalledWith("ORDER"));

    await user.click(screen.getByRole("tab", { name: "Tất cả" }));
    await user.click(await screen.findByText("Đơn hàng mới cần xử lý"));

    await waitFor(() => expect(markReadSpy).toHaveBeenCalledWith("n-order-1"));
    expect(
      await screen.findByText("Orders DeepLink Route"),
    ).toBeInTheDocument();
  });

  it("clamps notification popover horizontally inside narrow tablet viewports", async () => {
    const user = userEvent.setup();
    vi.spyOn(notificationService, "getUnreadCount").mockResolvedValue(
      apiResult({ unreadCount: 3 }),
    );
    vi.spyOn(notificationService, "listNotifications").mockResolvedValue(
      apiResult([], { hasMore: false }),
    );

    const originalInnerWidth = window.innerWidth;
    const rectSpy = vi
      .spyOn(HTMLElement.prototype, "getBoundingClientRect")
      .mockReturnValue({
        left: 150,
        right: 182,
        top: 8,
        bottom: 40,
        width: 32,
        height: 32,
        x: 150,
        y: 8,
        toJSON: () => ({}),
      } as DOMRect);

    Object.defineProperty(window, "innerWidth", {
      configurable: true,
      writable: true,
      value: 640,
    });

    try {
      renderBell();
      await user.click(await screen.findByRole("button", { name: /3 chưa đọc/ }));

      const dialog = screen.getByRole("dialog", {
        name: "Hộp thông báo quản trị",
      });
      expect(dialog.style.width).toBe("380px");
      expect(dialog.style.left).toBe("-138px"); // 150 - 138 = 12px margin from left viewport edge
    } finally {
      rectSpy.mockRestore();
      Object.defineProperty(window, "innerWidth", {
        configurable: true,
        writable: true,
        value: originalInnerWidth,
      });
    }
  });
});
