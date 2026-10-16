import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { OrderDrawer } from "./OrderDrawer";
import type { Order } from "../types/order.types";

const mockConfirmedOrder: Order = {
  id: "ord-1001",
  shortCode: "1001",
  userId: "usr-1",
  customerName: "Nguyễn Văn An",
  customerPhone: "0901 234 567",
  shippingAddress: "Số 12 ngõ 45 Cầu Giấy, Hà Nội",
  items: [
    { name: "Áo sơ mi Oxford", sku: "AO-OXF-M", price: 350000, quantity: 2 },
    { name: "Quần âu nam Slimfit", sku: "QA-SLIM-32", price: 420000, quantity: 1 },
  ],
  totalAmount: 1120000,
  paymentMethod: "COD",
  status: "CONFIRMED",
  createdAt: "2026-10-16T08:00:00.000Z",
};

const mockShippingOrder: Order = {
  ...mockConfirmedOrder,
  id: "ord-1002",
  shortCode: "1002",
  status: "SHIPPING",
};

const mockCancelledOrder: Order = {
  ...mockConfirmedOrder,
  id: "ord-1004",
  shortCode: "1004",
  status: "CANCELLED",
};

describe("OrderDrawer Component", () => {
  it("returns null when isOpen is false or order is null", () => {
    const { container, rerender } = render(
      <OrderDrawer
        isOpen={false}
        order={mockConfirmedOrder}
        onClose={vi.fn()}
        onShipOrder={vi.fn()}
        onDeliverOrder={vi.fn()}
      />
    );
    expect(container.firstChild).toBeNull();

    rerender(
      <OrderDrawer
        isOpen={true}
        order={null}
        onClose={vi.fn()}
        onShipOrder={vi.fn()}
        onDeliverOrder={vi.fn()}
      />
    );
    expect(container.firstChild).toBeNull();
  });

  it("renders order details, customer info, and items correctly", () => {
    render(
      <OrderDrawer
        isOpen={true}
        order={mockConfirmedOrder}
        onClose={vi.fn()}
        onShipOrder={vi.fn()}
        onDeliverOrder={vi.fn()}
      />
    );

    expect(screen.getByRole("heading", { name: /đơn #1001/i })).toBeInTheDocument();
    expect(screen.getByText("Nguyễn Văn An")).toBeInTheDocument();
    expect(screen.getByText("0901 234 567")).toBeInTheDocument();
    expect(screen.getByText("Số 12 ngõ 45 Cầu Giấy, Hà Nội")).toBeInTheDocument();
    expect(screen.getByText("Áo sơ mi Oxford")).toBeInTheDocument();
    expect(screen.getByText("Quần âu nam Slimfit")).toBeInTheDocument();
    expect(screen.getByText("Chờ giao")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /giao hàng/i })).toBeInTheDocument();
  });

  it("renders cancelled banner when order is CANCELLED", () => {
    render(
      <OrderDrawer
        isOpen={true}
        order={mockCancelledOrder}
        onClose={vi.fn()}
        onShipOrder={vi.fn()}
        onDeliverOrder={vi.fn()}
      />
    );

    expect(screen.getByText("Đơn này đã bị hủy.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /giao hàng/i })).not.toBeInTheDocument();
  });

  it("triggers onShipOrder callback when clicking Giao hàng button", async () => {
    const user = userEvent.setup();
    const handleShip = vi.fn();

    render(
      <OrderDrawer
        isOpen={true}
        order={mockConfirmedOrder}
        onClose={vi.fn()}
        onShipOrder={handleShip}
        onDeliverOrder={vi.fn()}
      />
    );

    const shipButton = screen.getByRole("button", { name: /giao hàng/i });
    await user.click(shipButton);

    expect(handleShip).toHaveBeenCalledTimes(1);
    expect(handleShip).toHaveBeenCalledWith(mockConfirmedOrder);
  });

  it("triggers onDeliverOrder callback when clicking Xác nhận đã giao button for SHIPPING orders", async () => {
    const user = userEvent.setup();
    const handleDeliver = vi.fn();

    render(
      <OrderDrawer
        isOpen={true}
        order={mockShippingOrder}
        onClose={vi.fn()}
        onShipOrder={vi.fn()}
        onDeliverOrder={handleDeliver}
      />
    );

    const deliverButton = screen.getByRole("button", { name: /xác nhận đã giao/i });
    await user.click(deliverButton);

    expect(handleDeliver).toHaveBeenCalledTimes(1);
    expect(handleDeliver).toHaveBeenCalledWith(mockShippingOrder);
  });

  it("closes drawer when clicking close button or pressing Escape", async () => {
    const user = userEvent.setup();
    const handleClose = vi.fn();

    render(
      <OrderDrawer
        isOpen={true}
        order={mockConfirmedOrder}
        onClose={handleClose}
        onShipOrder={vi.fn()}
        onDeliverOrder={vi.fn()}
      />
    );

    // Close via close icon button
    const [closeIconBtn] = screen.getAllByRole("button", { name: "Đóng" });
    await user.click(closeIconBtn);
    expect(handleClose).toHaveBeenCalledTimes(1);

    // Close via Escape key
    fireEvent.keyDown(window, { key: "Escape" });
    expect(handleClose).toHaveBeenCalledTimes(2);
  });
});
