import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { CancelOrderDialog } from "./CancelOrderDialog";

describe("CancelOrderDialog Component", () => {
  it("không hiển thị khi isOpen = false", () => {
    const { container } = render(
      <CancelOrderDialog
        isOpen={false}
        onClose={vi.fn()}
        orderId="ord_123"
        onConfirm={vi.fn()}
      />
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("hiển thị form nhập lý do hủy đơn đúng shortCode", () => {
    render(
      <CancelOrderDialog
        isOpen={true}
        onClose={vi.fn()}
        orderId="ord_123"
        shortCode="123456"
        onConfirm={vi.fn()}
      />
    );

    expect(
      screen.getByText("Xác nhận hủy đơn hàng #123456")
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/Lý do hủy đơn/)).toBeInTheDocument();
    expect(screen.getByText("Xác nhận hủy đơn")).toBeInTheDocument();
  });

  it("báo lỗi validate khi lý do dưới 3 ký tự và không gọi onConfirm", async () => {
    const handleConfirm = vi.fn();
    render(
      <CancelOrderDialog
        isOpen={true}
        onClose={vi.fn()}
        orderId="ord_123"
        onConfirm={handleConfirm}
      />
    );

    const textarea = screen.getByLabelText(/Lý do hủy đơn/);
    fireEvent.change(textarea, { target: { value: "ab" } });

    const submitBtn = screen.getByText("Xác nhận hủy đơn");
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(
        screen.getByText("Lý do hủy đơn phải có ít nhất 3 ký tự")
      ).toBeInTheDocument();
    });
    expect(handleConfirm).not.toHaveBeenCalled();
  });

  it("gọi onConfirm và onClose khi form hợp lệ", async () => {
    const handleConfirm = vi.fn().mockResolvedValue(undefined);
    const handleClose = vi.fn();

    render(
      <CancelOrderDialog
        isOpen={true}
        onClose={handleClose}
        orderId="ord_123"
        onConfirm={handleConfirm}
      />
    );

    const textarea = screen.getByLabelText(/Lý do hủy đơn/);
    fireEvent.change(textarea, {
      target: { value: "Khách đổi ý muốn mua sản phẩm khác" },
    });

    const submitBtn = screen.getByText("Xác nhận hủy đơn");
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(handleConfirm).toHaveBeenCalledWith(
        "Khách đổi ý muốn mua sản phẩm khác"
      );
      expect(handleClose).toHaveBeenCalled();
    });
  });
});
