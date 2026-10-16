import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import { AdjustStockDialog } from "./AdjustStockDialog";
import type { InventoryItem } from "../types/inventory.types";

const mockItem: InventoryItem = {
  id: "sku-001",
  skuCode: "OXF-M",
  productId: "prod-001",
  productName: "Áo sơ mi Oxford Classic Fit",
  totalStock: 35,
  reserved: 5,
  available: 30,
  price: 350000,
};

describe("AdjustStockDialog", () => {
  it("does not render when isOpen is false", () => {
    const { container } = render(
      <AdjustStockDialog
        isOpen={false}
        onClose={vi.fn()}
        item={mockItem}
        onConfirm={vi.fn()}
      />
    );
    expect(container.firstChild).toBeNull();
  });

  it("renders correctly with SKU and product details when open", () => {
    render(
      <AdjustStockDialog
        isOpen={true}
        onClose={vi.fn()}
        item={mockItem}
        onConfirm={vi.fn()}
      />
    );

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText("Điều chỉnh tồn kho OXF-M")).toBeInTheDocument();
    expect(screen.getByText("Áo sơ mi Oxford Classic Fit")).toBeInTheDocument();
    expect(screen.getByText("5")).toBeInTheDocument();
    expect(screen.getByLabelText("Tổng tồn kho")).toHaveValue(35);
  });

  it("shows error and does not call onConfirm when input is less than reserved", async () => {
    const user = userEvent.setup();
    const handleConfirm = vi.fn();

    render(
      <AdjustStockDialog
        isOpen={true}
        onClose={vi.fn()}
        item={mockItem}
        onConfirm={handleConfirm}
      />
    );

    const input = screen.getByLabelText("Tổng tồn kho");
    await user.clear(input);
    await user.type(input, "3"); // less than reserved (5)

    const saveBtn = screen.getByRole("button", { name: "Lưu tồn kho" });
    await user.click(saveBtn);

    await waitFor(() => {
      expect(
        screen.getByText("Tổng tồn kho không thể thấp hơn số lượng đang giữ chỗ (5).")
      ).toBeInTheDocument();
    });

    expect(handleConfirm).not.toHaveBeenCalled();
  });

  it("submits valid total stock and calls onConfirm and onClose", async () => {
    const user = userEvent.setup();
    const handleConfirm = vi.fn();
    const handleClose = vi.fn();

    render(
      <AdjustStockDialog
        isOpen={true}
        onClose={handleClose}
        item={mockItem}
        onConfirm={handleConfirm}
      />
    );

    const input = screen.getByLabelText("Tổng tồn kho");
    await user.clear(input);
    await user.type(input, "40");

    const saveBtn = screen.getByRole("button", { name: "Lưu tồn kho" });
    await user.click(saveBtn);

    await waitFor(() => {
      expect(handleConfirm).toHaveBeenCalledWith(40);
      expect(handleClose).toHaveBeenCalled();
    });
  });

  it("closes when clicking cancel button", async () => {
    const user = userEvent.setup();
    const handleClose = vi.fn();

    render(
      <AdjustStockDialog
        isOpen={true}
        onClose={handleClose}
        item={mockItem}
        onConfirm={vi.fn()}
      />
    );

    const cancelBtn = screen.getByRole("button", { name: "Hủy" });
    await user.click(cancelBtn);

    expect(handleClose).toHaveBeenCalledTimes(1);
  });
});
