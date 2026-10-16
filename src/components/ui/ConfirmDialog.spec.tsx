import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { ConfirmDialog } from "./ConfirmDialog";

describe("ConfirmDialog Component", () => {
  it("does not render when isOpen is false", () => {
    render(
      <ConfirmDialog
        isOpen={false}
        onClose={vi.fn()}
        onConfirm={vi.fn()}
        title="Xác nhận xóa mục này?"
      />
    );

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("renders title, description and calls onConfirm when clicked", () => {
    const handleConfirm = vi.fn();
    const handleClose = vi.fn();

    render(
      <ConfirmDialog
        isOpen={true}
        onClose={handleClose}
        onConfirm={handleConfirm}
        title="Xác nhận xóa tài nguyên?"
        description="Dữ liệu này sẽ mất vĩnh viễn."
        confirmText="Đồng ý xóa"
        cancelText="Bỏ qua"
      />
    );

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText("Xác nhận xóa tài nguyên?")).toBeInTheDocument();
    expect(screen.getByText("Dữ liệu này sẽ mất vĩnh viễn.")).toBeInTheDocument();

    const confirmBtn = screen.getByRole("button", { name: "Đồng ý xóa" });
    fireEvent.click(confirmBtn);
    expect(handleConfirm).toHaveBeenCalledTimes(1);

    const cancelBtn = screen.getByRole("button", { name: "Bỏ qua" });
    fireEvent.click(cancelBtn);
    expect(handleClose).toHaveBeenCalledTimes(1);
  });

  it("closes dialog when pressing Escape key", () => {
    const handleClose = vi.fn();

    render(
      <ConfirmDialog
        isOpen={true}
        onClose={handleClose}
        onConfirm={vi.fn()}
        title="Hủy thao tác"
      />
    );

    fireEvent.keyDown(window, { key: "Escape" });
    expect(handleClose).toHaveBeenCalledTimes(1);
  });

  it("does not close on Escape or backdrop click when isLoading is true", () => {
    const handleClose = vi.fn();

    const { container } = render(
      <ConfirmDialog
        isOpen={true}
        onClose={handleClose}
        onConfirm={vi.fn()}
        title="Đang xử lý…"
        isLoading={true}
      />
    );

    // Escape should not trigger close
    fireEvent.keyDown(window, { key: "Escape" });
    expect(handleClose).not.toHaveBeenCalled();

    // Click backdrop should not trigger close
    const backdrop = container.firstChild as HTMLElement;
    fireEvent.click(backdrop);
    expect(handleClose).not.toHaveBeenCalled();
  });

  it("supports warning and info variants", () => {
    const { rerender } = render(
      <ConfirmDialog
        isOpen={true}
        onClose={vi.fn()}
        onConfirm={vi.fn()}
        variant="warning"
        title="Cảnh báo quan trọng"
      />
    );

    expect(screen.getByText("Cảnh báo quan trọng")).toBeInTheDocument();

    rerender(
      <ConfirmDialog
        isOpen={true}
        onClose={vi.fn()}
        onConfirm={vi.fn()}
        variant="info"
        title="Thông tin hệ thống"
      />
    );

    expect(screen.getByText("Thông tin hệ thống")).toBeInTheDocument();
  });
});
