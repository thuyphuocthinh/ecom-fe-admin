import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { BrowserRouter } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import * as UsePermissionModule from "@/hooks/usePermission";
import { OrdersPage } from "./OrdersPage";
import { orderService } from "@/features/orders";
import type { Order } from "@/features/orders/types/order.types";
import { pagedOf } from "@/test-utils/paged";

const MOCK_ORDERS: Order[] = [
  {
    id: "ord-1001",
    shortCode: "1001",
    userId: "usr-1",
    customerName: "Nguyễn Văn An",
    customerPhone: "0901 234 567",
    shippingAddress: "Số 12 ngõ 45 Cầu Giấy, Hà Nội",
    items: [
      { name: "Áo sơ mi Oxford", sku: "AO-OXF-M", price: 350000, quantity: 2 },
    ],
    totalAmount: 700000,
    paymentMethod: "COD",
    status: "CONFIRMED",
    createdAt: "2026-10-16T08:00:00.000Z",
  },
  {
    id: "ord-1002",
    shortCode: "1002",
    userId: "usr-2",
    customerName: "Trần Thị Mai",
    customerPhone: "0912 345 678",
    shippingAddress: "45 Lê Lợi, P. Bến Nghé, Quận 1, TP. HCM",
    items: [
      { name: "Đầm suông linen", sku: "DAM-LIN-S", price: 590000, quantity: 1 },
    ],
    totalAmount: 590000,
    paymentMethod: "ONLINE",
    status: "SHIPPING",
    createdAt: "2026-10-15T10:00:00.000Z",
  },
  {
    id: "ord-1003",
    shortCode: "1003",
    userId: "usr-3",
    customerName: "Lê Hoàng Long",
    customerPhone: "0988 776 655",
    shippingAddress: "Khu đô thị Sala, TP. Thủ Đức, TP. HCM",
    items: [
      { name: "Giày da Oxford Brogue", sku: "GIAY-OXF-41", price: 1450000, quantity: 1 },
    ],
    totalAmount: 1450000,
    paymentMethod: "ONLINE",
    status: "DELIVERED",
    createdAt: "2026-10-14T09:00:00.000Z",
  },
];

function renderWithProviders() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <OrdersPage />
      </BrowserRouter>
    </QueryClientProvider>
  );
}

describe("OrdersPage Integration", () => {
  beforeEach(() => {
    window.history.pushState({}, "", "/");
    vi.restoreAllMocks();
    vi.spyOn(UsePermissionModule, "usePermission").mockReturnValue({
      hasPermission: vi.fn().mockReturnValue(true),
      hasAllPermissions: vi.fn().mockReturnValue(true),
      isSuperAdmin: true,
      roles: [{ id: "r1", name: "SUPER_ADMIN" }],
      permissions: [],
    });
    vi.spyOn(orderService, "getOrders").mockImplementation(async (params) => {
      let filtered = [...MOCK_ORDERS];
      if (params?.status) {
        filtered = filtered.filter((o) => o.status === params.status);
      }
      if (params?.query) {
        const q = params.query.toLowerCase();
        filtered = filtered.filter(
          (o) =>
            o.shortCode.toLowerCase().includes(q) ||
            o.customerName.toLowerCase().includes(q)
        );
      }
      return pagedOf(filtered);
    });

    vi.spyOn(orderService, "getOrderDetail").mockImplementation(async (id) => {
      const order = MOCK_ORDERS.find((o) => o.id === id);
      if (!order) throw new Error("Order not found");
      return {
        ...order,
        userId: order.userId || "usr-1",
        customer: {
          id: order.userId || "usr-1",
          fullName: order.customerName,
          email: "test@example.com",
          phone: order.customerPhone,
        },
        subtotal: order.totalAmount,
        discountAmount: 0,
        voucherCode: null,
        total: order.totalAmount,
        shippingAddress: {
          recipientName: order.customerName,
          phone: order.customerPhone,
          street: order.shippingAddress,
          wardName: "Dịch Vọng",
          provinceName: "Hà Nội",
        },
        timeline: {
          createdAt: order.createdAt,
        },
        updatedAt: order.createdAt,
      };
    });

    vi.spyOn(orderService, "shipOrder").mockImplementation(async (id) => {
      const order = MOCK_ORDERS.find((o) => o.id === id);
      if (!order) throw new Error("Order not found");
      return {
        ...order,
        userId: order.userId || "usr-1",
        customer: {
          id: order.userId || "usr-1",
          fullName: order.customerName,
          email: "test@example.com",
          phone: order.customerPhone,
        },
        subtotal: order.totalAmount,
        discountAmount: 0,
        voucherCode: null,
        total: order.totalAmount,
        shippingAddress: {
          recipientName: order.customerName,
          phone: order.customerPhone,
          street: order.shippingAddress,
          wardName: "Phường 1",
          provinceName: "TP. Hồ Chí Minh",
        },
        timeline: {
          createdAt: order.createdAt,
          shippedAt: "2026-10-16T09:00:00.000Z",
        },
        updatedAt: order.createdAt,
        status: "SHIPPING",
      };
    });

    vi.spyOn(orderService, "deliverOrder").mockImplementation(async (id) => {
      const order = MOCK_ORDERS.find((o) => o.id === id);
      if (!order) throw new Error("Order not found");
      return {
        ...order,
        userId: order.userId || "usr-1",
        customer: {
          id: order.userId || "usr-1",
          fullName: order.customerName,
          email: "test@example.com",
          phone: order.customerPhone,
        },
        subtotal: order.totalAmount,
        discountAmount: 0,
        voucherCode: null,
        total: order.totalAmount,
        shippingAddress: {
          recipientName: order.customerName,
          phone: order.customerPhone,
          street: order.shippingAddress,
          wardName: "Phường 1",
          provinceName: "TP. Hồ Chí Minh",
        },
        timeline: {
          createdAt: order.createdAt,
          deliveredAt: "2026-10-16T11:00:00.000Z",
        },
        updatedAt: order.createdAt,
        status: "DELIVERED",
      };
    });

    vi.spyOn(orderService, "getOrderCounts").mockImplementation(async () => ({
      "": MOCK_ORDERS.length,
      CONFIRMED: MOCK_ORDERS.filter((o) => o.status === "CONFIRMED").length,
      SHIPPING: MOCK_ORDERS.filter((o) => o.status === "SHIPPING").length,
      DELIVERED: MOCK_ORDERS.filter((o) => o.status === "DELIVERED").length,
      CANCELLED: MOCK_ORDERS.filter((o) => o.status === "CANCELLED").length,
    }));
  });

  it("renders page header, status tabs, and orders list", async () => {
    renderWithProviders();

    expect(screen.getByRole("heading", { name: "Quản lý Đơn hàng", level: 1 })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Tất cả/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Chờ giao/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Đang giao/i })).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText("#1001")).toBeInTheDocument();
      expect(screen.getByText("Nguyễn Văn An")).toBeInTheDocument();
      expect(screen.getByText("#1002")).toBeInTheDocument();
      expect(screen.getByText("Trần Thị Mai")).toBeInTheDocument();
    });
  });

  it("filters orders by search input", async () => {
    renderWithProviders();

    await waitFor(() => {
      expect(screen.getByText("#1001")).toBeInTheDocument();
    });

    const searchInput = screen.getByLabelText("Tìm kiếm đơn hàng");
    fireEvent.change(searchInput, { target: { value: "Trần Thị Mai" } });

    await waitFor(() => {
      expect(screen.getByText("Trần Thị Mai")).toBeInTheDocument();
      expect(screen.queryByText("Nguyễn Văn An")).not.toBeInTheDocument();
    });
  });

  it("opens OrderDrawer when clicking order code or row", async () => {
    renderWithProviders();

    await waitFor(() => {
      expect(screen.getByText("#1001")).toBeInTheDocument();
    });

    const orderLink = screen.getByText("#1001");
    fireEvent.click(orderLink);

    await waitFor(() => {
      expect(screen.getByRole("dialog")).toBeInTheDocument();
      expect(screen.getByRole("heading", { name: "Đơn #1001" })).toBeInTheDocument();
      expect(screen.getByText(/Số 12 ngõ 45 Cầu Giấy/i)).toBeInTheDocument();
    });
  });

  it("handles shipping action directly from the table action button", async () => {
    renderWithProviders();

    await waitFor(() => {
      expect(screen.getByText("#1001")).toBeInTheDocument();
    });

    // #1001 is CONFIRMED, so it has a direct "Giao hàng" button in the table row
    const shipBtn = screen.getByRole("button", { name: "Giao hàng" });
    fireEvent.click(shipBtn);

    await waitFor(() => {
      expect(orderService.shipOrder).toHaveBeenCalledWith("ord-1001");
    });
  });

  it("hides shipping button when user lacks orders:update_status permission (e.g. CUSTOMER_SUPPORT)", async () => {
    vi.spyOn(UsePermissionModule, "usePermission").mockReturnValue({
      hasPermission: vi.fn((perm) => perm === "orders:read"),
      hasAllPermissions: vi.fn().mockReturnValue(false),
      isSuperAdmin: false,
      roles: [{ id: "r-cs", name: "CUSTOMER_SUPPORT" }],
      permissions: ["orders:read"],
    });

    renderWithProviders();

    await waitFor(() => {
      expect(screen.getByText("#1001")).toBeInTheDocument();
    });

    expect(screen.queryByRole("button", { name: "Giao hàng" })).not.toBeInTheDocument();
  });

  it("shows the real total from the server and asks the server for the page the user picks", async () => {
    const getOrders = vi
      .spyOn(orderService, "getOrders")
      .mockImplementation(async (params) => ({
        items: MOCK_ORDERS,
        page: params?.page ?? 1,
        limit: params?.limit ?? 10,
        total: 25,
        totalPages: 3,
      }));
    renderWithProviders();

    await waitFor(() => {
      expect(screen.getByText("#1001")).toBeInTheDocument();
    });
    // 25 orders match in all, though this page holds only three rows
    expect(screen.getByText(/trong tổng số/).textContent).toContain("25");

    fireEvent.click(screen.getByRole("button", { name: "2" }));

    await waitFor(() => {
      expect(getOrders).toHaveBeenLastCalledWith(
        expect.objectContaining({ page: 2, limit: 10 }),
      );
    });
  });

  it("starts from the customer name the users page sends in ?query=", async () => {
    window.history.pushState({}, "", "/orders?query=Mai");
    renderWithProviders();

    await waitFor(() => {
      expect(orderService.getOrders).toHaveBeenCalledWith(
        expect.objectContaining({ query: "Mai" }),
      );
    });
    window.history.pushState({}, "", "/");
  });

  it("has a tab for every status the backend knows, so no order is hidden", async () => {
    renderWithProviders();
    await waitFor(() => {
      expect(screen.getByText("#1001")).toBeInTheDocument();
    });

    for (const label of [
      "Chờ xử lý",
      "Đang thanh toán",
      "Chờ giao",
      "Đang giao",
      "Đã giao",
      "Đã hủy",
      "Hết hạn",
    ]) {
      expect(screen.getByRole("tab", { name: new RegExp(label, "i") })).toBeInTheDocument();
    }
  });

  it("filters by the payment methods the backend has (COD, ONLINE), nothing else", async () => {
    const getOrders = vi.spyOn(orderService, "getOrders");
    renderWithProviders();
    await waitFor(() => {
      expect(screen.getByText("#1001")).toBeInTheDocument();
    });

    const select = screen.getByLabelText("Lọc theo phương thức thanh toán");
    const values = Array.from(select.querySelectorAll("option")).map((o) => o.getAttribute("value"));
    expect(values).toEqual(["", "COD", "ONLINE"]);

    fireEvent.change(select, { target: { value: "ONLINE" } });

    await waitFor(() => {
      expect(getOrders).toHaveBeenLastCalledWith(
        expect.objectContaining({ paymentMethod: "ONLINE", page: 1 }),
      );
    });
  });

  it("auto-opens OrderDrawer from ?orderId= deep-link and clears query param on close", async () => {
    window.history.pushState({}, "", "/orders?orderId=ord-1002");
    renderWithProviders();

    expect(await screen.findByText("Đơn #1002")).toBeInTheDocument();
    expect(orderService.getOrderDetail).toHaveBeenCalledWith("ord-1002");

    fireEvent.click(screen.getByRole("button", { name: "Đóng ngăn kéo" }));

    await waitFor(() => {
      expect(window.location.search).toBe("");
    });
    window.history.pushState({}, "", "/");
  });
});
