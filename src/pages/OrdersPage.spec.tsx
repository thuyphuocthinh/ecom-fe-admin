import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { BrowserRouter } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { OrdersPage } from "./OrdersPage";
import { orderService } from "@/features/orders";
import type { Order } from "@/features/orders/types/order.types";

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
    paymentMethod: "BANKING",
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
    paymentMethod: "MOMO",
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
    vi.restoreAllMocks();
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
      return filtered;
    });

    vi.spyOn(orderService, "shipOrder").mockImplementation(async (id) => {
      const order = MOCK_ORDERS.find((o) => o.id === id);
      if (!order) throw new Error("Order not found");
      return { ...order, status: "SHIPPING" };
    });

    vi.spyOn(orderService, "deliverOrder").mockImplementation(async (id) => {
      const order = MOCK_ORDERS.find((o) => o.id === id);
      if (!order) throw new Error("Order not found");
      return { ...order, status: "DELIVERED" };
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
      expect(screen.getByText("Số 12 ngõ 45 Cầu Giấy, Hà Nội")).toBeInTheDocument();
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
});
