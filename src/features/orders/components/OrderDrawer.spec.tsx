import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { OrderDrawer } from "./OrderDrawer";
import type { AdminOrderDetail } from "../types/order.types";
import * as ordersHooks from "../hooks/useOrdersQuery";

vi.mock("../hooks/useOrdersQuery", () => ({
  useOrderDetailQuery: vi.fn(),
}));

vi.mock("@/hooks/usePermission", () => ({
  usePermission: () => ({
    hasPermission: () => true,
    hasAnyPermission: () => true,
    hasAllPermissions: () => true,
  }),
}));

const mockConfirmedOrder: AdminOrderDetail = {
  id: "ord-1001",
  shortCode: "1001",
  userId: "usr-1",
  customer: {
    id: "usr-1",
    fullName: "Nguyễn Văn An",
    email: "an@example.com",
    phone: "0901 234 567",
  },
  shippingAddress: {
    recipientName: "Nguyễn Văn An",
    phone: "0901 234 567",
    street: "Số 12 ngõ 45 Cầu Giấy",
    wardName: "Dịch Vọng",
    provinceName: "Hà Nội",
  },
  items: [
    { name: "Áo sơ mi Oxford", sku: "AO-OXF-M", price: 350000, quantity: 2, thumbnail: "https://example.com/ao.jpg" },
    { name: "Quần âu nam Slimfit", sku: "QA-SLIM-32", price: 420000, quantity: 1, thumbnail: "https://example.com/quan.jpg" },
  ],
  subtotal: 1120000,
  discountAmount: 0,
  voucherCode: null,
  total: 1120000,
  paymentMethod: "COD",
  status: "CONFIRMED",
  createdAt: "2026-10-16T08:00:00.000Z",
  updatedAt: "2026-10-16T08:30:00.000Z",
  timeline: {
    createdAt: "2026-10-16T08:00:00.000Z",
    confirmedAt: "2026-10-16T08:30:00.000Z",
  },
};

const mockShippingOrder: AdminOrderDetail = {
  ...mockConfirmedOrder,
  id: "ord-1002",
  shortCode: "1002",
  status: "SHIPPING",
};

const mockCancelledOrder: AdminOrderDetail = {
  ...mockConfirmedOrder,
  id: "ord-1004",
  shortCode: "1004",
  status: "CANCELLED",
  timeline: {
    createdAt: "2026-10-16T08:00:00.000Z",
    cancelledAt: "2026-10-16T09:00:00.000Z",
    cancellationReason: "Khách đổi ý",
  },
};

describe("OrderDrawer Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns null when isOpen is false or orderId is null", () => {
    vi.spyOn(ordersHooks, "useOrderDetailQuery").mockReturnValue({
      data: mockConfirmedOrder,
      isLoading: false,
    } as any);

    const { container, rerender } = render(
      <OrderDrawer
        isOpen={false}
        orderId="ord-1001"
        onClose={vi.fn()}
        onShipOrder={vi.fn()}
        onDeliverOrder={vi.fn()}
      />
    );
    expect(container.firstChild).toBeNull();

    rerender(
      <OrderDrawer
        isOpen={true}
        orderId={null}
        onClose={vi.fn()}
        onShipOrder={vi.fn()}
        onDeliverOrder={vi.fn()}
      />
    );
    expect(container.firstChild).toBeNull();
  });

  it("renders order details, customer info, and items correctly", () => {
    vi.spyOn(ordersHooks, "useOrderDetailQuery").mockReturnValue({
      data: mockConfirmedOrder,
      isLoading: false,
    } as any);

    render(
      <OrderDrawer
        isOpen={true}
        orderId="ord-1001"
        onClose={vi.fn()}
        onShipOrder={vi.fn()}
        onDeliverOrder={vi.fn()}
      />
    );

    expect(screen.getByRole("heading", { name: /đơn #1001/i })).toBeInTheDocument();
    expect(screen.getByText("Nguyễn Văn An")).toBeInTheDocument();
    expect(screen.getByText("0901 234 567")).toBeInTheDocument();
    expect(screen.getByText(/Số 12 ngõ 45 Cầu Giấy, Dịch Vọng, Hà Nội/i)).toBeInTheDocument();
    expect(screen.getByText("Áo sơ mi Oxford")).toBeInTheDocument();
    expect(screen.getByText("Quần âu nam Slimfit")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /giao hàng/i })).toBeInTheDocument();
  });

  it("renders cancelled banner when order is CANCELLED", () => {
    vi.spyOn(ordersHooks, "useOrderDetailQuery").mockReturnValue({
      data: mockCancelledOrder,
      isLoading: false,
    } as any);

    render(
      <OrderDrawer
        isOpen={true}
        orderId="ord-1004"
        onClose={vi.fn()}
        onShipOrder={vi.fn()}
        onDeliverOrder={vi.fn()}
      />
    );

    expect(screen.getByText("Đơn hàng này đã bị hủy")).toBeInTheDocument();
    expect(screen.getByText(/Lý do: Khách đổi ý/i)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /giao hàng/i })).not.toBeInTheDocument();
  });

  it("mở ShipOrderDialog và gọi onShipOrder khi xác nhận đẩy đơn GHN", async () => {
    const user = userEvent.setup();
    const handleShip = vi.fn().mockResolvedValue(undefined);

    vi.spyOn(ordersHooks, "useOrderDetailQuery").mockReturnValue({
      data: mockConfirmedOrder,
      isLoading: false,
    } as any);

    render(
      <OrderDrawer
        isOpen={true}
        orderId="ord-1001"
        onClose={vi.fn()}
        onShipOrder={handleShip}
        onDeliverOrder={vi.fn()}
      />
    );

    const shipButton = screen.getByRole("button", { name: /giao hàng/i });
    await user.click(shipButton);

    expect(screen.getByText("Giao hàng qua GHN - Đơn #1001")).toBeInTheDocument();
    const confirmButton = screen.getByRole("button", { name: /đẩy đơn sang ghn/i });
    await user.click(confirmButton);

    expect(handleShip).toHaveBeenCalledTimes(1);
    expect(handleShip).toHaveBeenCalledWith(
      mockConfirmedOrder.id,
      expect.objectContaining({ weightInGrams: 500, requiredNote: "CHOXEMHANGKHONGTHU" }),
    );
  });

  it("hiển thị khối bưu kiện GHN với mã vận đơn và nút tra cứu, in tem A5 khi có shipment", async () => {
    const user = userEvent.setup();
    const openSpy = vi.spyOn(window, "open").mockImplementation(() => null);
    const orderWithShipment: AdminOrderDetail = {
      ...mockShippingOrder,
      shipment: {
        carrier: "GHN",
        trackingCode: "GHN987654VN",
        shippingFee: 32000,
        codAmount: 1120000,
        weightInGrams: 500,
        printToken: "token-a5-test",
      },
      shippingFee: 32000,
    };

    vi.spyOn(ordersHooks, "useOrderDetailQuery").mockReturnValue({
      data: orderWithShipment,
      isLoading: false,
    } as any);

    render(
      <OrderDrawer
        isOpen={true}
        orderId="ord-1002"
        onClose={vi.fn()}
        onShipOrder={vi.fn()}
        onDeliverOrder={vi.fn()}
      />
    );

    expect(screen.getByText("GHN987654VN")).toBeInTheDocument();
    expect(screen.getByText("Tra cứu")).toBeInTheDocument();
    expect(screen.getByText("In tem A5")).toBeInTheDocument();
    expect(screen.getByText("Phí vận chuyển (GHN)")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /tra cứu/i }));
    expect(openSpy).toHaveBeenCalledWith(
      "https://tracking.ghn.dev/?order_code=GHN987654VN",
      "_blank",
      "noopener,noreferrer",
    );

    await user.click(screen.getByRole("button", { name: /in tem a5/i }));
    expect(openSpy).toHaveBeenCalledWith(
      "https://dev-online-gateway.ghn.vn/a5/public-api/printA5?token=token-a5-test",
      "_blank",
      "noopener,noreferrer",
    );
    openSpy.mockRestore();
  });

  it("triggers onDeliverOrder callback when clicking Xác nhận đã giao button for SHIPPING orders", async () => {
    const user = userEvent.setup();
    const handleDeliver = vi.fn();

    vi.spyOn(ordersHooks, "useOrderDetailQuery").mockReturnValue({
      data: mockShippingOrder,
      isLoading: false,
    } as any);

    render(
      <OrderDrawer
        isOpen={true}
        orderId="ord-1002"
        onClose={vi.fn()}
        onShipOrder={vi.fn()}
        onDeliverOrder={handleDeliver}
      />
    );

    const deliverButton = screen.getByRole("button", { name: /xác nhận đã giao/i });
    await user.click(deliverButton);

    expect(handleDeliver).toHaveBeenCalledTimes(1);
    expect(handleDeliver).toHaveBeenCalledWith(mockShippingOrder.id);
  });

  it("closes drawer when clicking close button or pressing Escape", async () => {
    const user = userEvent.setup();
    const handleClose = vi.fn();

    vi.spyOn(ordersHooks, "useOrderDetailQuery").mockReturnValue({
      data: mockConfirmedOrder,
      isLoading: false,
    } as any);

    render(
      <OrderDrawer
        isOpen={true}
        orderId="ord-1001"
        onClose={handleClose}
        onShipOrder={vi.fn()}
        onDeliverOrder={vi.fn()}
      />
    );

    // Close via close icon button in Drawer header
    const closeIconBtn = screen.getByRole("button", { name: /đóng ngăn kéo/i });
    await user.click(closeIconBtn);
    expect(handleClose).toHaveBeenCalledTimes(1);

    // Close via Escape key
    fireEvent.keyDown(window, { key: "Escape" });
    expect(handleClose).toHaveBeenCalledTimes(2);
  });

  it("renders Hủy đơn button for CONFIRMED orders and opens cancel dialog", async () => {
    const user = userEvent.setup();
    const handleCancel = vi.fn();

    vi.spyOn(ordersHooks, "useOrderDetailQuery").mockReturnValue({
      data: mockConfirmedOrder,
      isLoading: false,
    } as any);

    render(
      <OrderDrawer
        isOpen={true}
        orderId="ord-1001"
        onClose={vi.fn()}
        onShipOrder={vi.fn()}
        onDeliverOrder={vi.fn()}
        onCancelOrder={handleCancel}
      />
    );

    const cancelBtn = screen.getByRole("button", { name: /hủy đơn/i });
    expect(cancelBtn).toBeInTheDocument();
    await user.click(cancelBtn);

    expect(
      screen.getByText("Xác nhận hủy đơn hàng #1001")
    ).toBeInTheDocument();
  });

  it("does not render Hủy đơn button for CANCELLED or SHIPPING orders", () => {
    vi.spyOn(ordersHooks, "useOrderDetailQuery").mockReturnValue({
      data: mockCancelledOrder,
      isLoading: false,
    } as any);

    const { rerender } = render(
      <OrderDrawer
        isOpen={true}
        orderId="ord-1004"
        onClose={vi.fn()}
        onCancelOrder={vi.fn()}
      />
    );

    expect(
      screen.queryByRole("button", { name: /hủy đơn/i })
    ).not.toBeInTheDocument();

    vi.spyOn(ordersHooks, "useOrderDetailQuery").mockReturnValue({
      data: mockShippingOrder,
      isLoading: false,
    } as any);

    rerender(
      <OrderDrawer
        isOpen={true}
        orderId="ord-1002"
        onClose={vi.fn()}
        onCancelOrder={vi.fn()}
      />
    );

    expect(
      screen.queryByRole("button", { name: /hủy đơn/i })
    ).not.toBeInTheDocument();
  });
});
