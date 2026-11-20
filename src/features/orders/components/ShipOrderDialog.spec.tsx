import { describe, it, expect, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ShipOrderDialog } from "./ShipOrderDialog";
import type { AdminOrderDetail } from "../types/order.types";

const mockOrder: AdminOrderDetail = {
  id: "ord-test-1",
  shortCode: "TEST01",
  userId: "usr-1",
  customer: {
    id: "usr-1",
    fullName: "Lê Văn B",
    email: "b@example.com",
    phone: "0912 345 678",
  },
  shippingAddress: {
    recipientName: "Lê Văn B",
    phone: "0912 345 678",
    street: "789 Điện Biên Phủ",
    wardName: "Đa Kao",
    provinceName: "TP. Hồ Chí Minh",
  },
  items: [],
  subtotal: 500000,
  discountAmount: 0,
  voucherCode: null,
  total: 500000,
  paymentMethod: "COD",
  status: "CONFIRMED",
  createdAt: "2026-10-16T08:00:00.000Z",
  updatedAt: "2026-10-16T08:30:00.000Z",
  timeline: {
    createdAt: "2026-10-16T08:00:00.000Z",
    confirmedAt: "2026-10-16T08:30:00.000Z",
  },
};

describe("ShipOrderDialog Component", () => {
  it("hiển thị đúng thông tin đơn hàng và người nhận", () => {
    render(
      <ShipOrderDialog
        isOpen={true}
        onClose={vi.fn()}
        order={mockOrder}
        onConfirm={vi.fn()}
      />
    );

    expect(screen.getByText("Giao hàng qua GHN - Đơn #TEST01")).toBeInTheDocument();
    expect(screen.getByText(/Lê Văn B \(0912 345 678\)/)).toBeInTheDocument();
    expect(screen.getByText(/500\.000/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Khối lượng kiện hàng/i)).toHaveValue(500);
  });

  it("gọi onConfirm với thông tin kiện hàng khi submit", async () => {
    const user = userEvent.setup();
    const handleConfirm = vi.fn().mockResolvedValue(undefined);

    render(
      <ShipOrderDialog
        isOpen={true}
        onClose={vi.fn()}
        order={mockOrder}
        onConfirm={handleConfirm}
      />
    );

    const submitBtn = screen.getByRole("button", { name: /đẩy đơn sang ghn/i });
    await user.click(submitBtn);

    await waitFor(() => {
      expect(handleConfirm).toHaveBeenCalledWith(
        expect.objectContaining({
          weightInGrams: 500,
          requiredNote: "CHOXEMHANGKHONGTHU",
        }),
      );
    });
  });

  it("gọi onClose khi bấm nút Hủy", async () => {
    const user = userEvent.setup();
    const handleClose = vi.fn();

    render(
      <ShipOrderDialog
        isOpen={true}
        onClose={handleClose}
        order={mockOrder}
        onConfirm={vi.fn()}
      />
    );

    const cancelBtn = screen.getByRole("button", { name: /hủy/i });
    await user.click(cancelBtn);

    expect(handleClose).toHaveBeenCalledTimes(1);
  });
});
