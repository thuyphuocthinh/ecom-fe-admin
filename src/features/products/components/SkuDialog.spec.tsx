import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { SkuDialog } from "./SkuDialog";
import type { Product } from "../types/product.types";

const MOCK_PRODUCT: Product = {
  id: "prod-1",
  name: "Áo sơ mi Oxford",
  categoryId: "cat-somi",
  status: "PUBLISHED",
  createdAt: "2026-10-10T08:30:00.000Z",
  skus: [
    {
      id: "sku-1",
      skuCode: "OXF-WHT-M",
      price: 350000,
      compareAtPrice: 450000,
      barcode: "8935001",
      totalStock: 20,
      reserved: 0,
    },
  ],
};

describe("SkuDialog Component", () => {
  it("renders SKU table for the specified product", () => {
    render(
      <SkuDialog
        isOpen={true}
        onClose={vi.fn()}
        product={MOCK_PRODUCT}
        onAddSku={vi.fn()}
        onUpdateSkuPrice={vi.fn()}
        onDeleteSku={vi.fn()}
      />
    );

    expect(screen.getByText("Biến thể · Áo sơ mi Oxford")).toBeInTheDocument();
    expect(screen.getByText("OXF-WHT-M")).toBeInTheDocument();
    expect(screen.getByText("8935001")).toBeInTheDocument();
  });

  it("submits a new SKU variant via bottom form", async () => {
    const handleAddSku = vi.fn();

    render(
      <SkuDialog
        isOpen={true}
        onClose={vi.fn()}
        product={MOCK_PRODUCT}
        onAddSku={handleAddSku}
        onUpdateSkuPrice={vi.fn()}
        onDeleteSku={vi.fn()}
      />
    );

    fireEvent.change(screen.getByLabelText(/Mã SKU/i), {
      target: { value: "OXF-WHT-XL" },
    });
    fireEvent.change(screen.getByLabelText(/Giá bán/i), {
      target: { value: "390000" },
    });
    fireEvent.change(screen.getByLabelText(/Mã vạch/i), {
      target: { value: "8935009" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Thêm biến thể" }));

    await waitFor(() => {
      expect(handleAddSku).toHaveBeenCalledWith("prod-1", {
        skuCode: "OXF-WHT-XL",
        price: 390000,
        barcode: "8935009",
      });
    });
  });

  it("validates required SKU code and price via Zod", async () => {
    const handleAddSku = vi.fn();

    render(
      <SkuDialog
        isOpen={true}
        onClose={vi.fn()}
        product={MOCK_PRODUCT}
        onAddSku={handleAddSku}
        onUpdateSkuPrice={vi.fn()}
        onDeleteSku={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "Thêm biến thể" }));

    await waitFor(() => {
      expect(screen.getByText("Mã SKU không được để trống.")).toBeInTheDocument();
      expect(handleAddSku).not.toHaveBeenCalled();
    });
  });

  it("enters inline price edit mode and saves new price", async () => {
    const handleUpdateSkuPrice = vi.fn();

    render(
      <SkuDialog
        isOpen={true}
        onClose={vi.fn()}
        product={MOCK_PRODUCT}
        onAddSku={vi.fn()}
        onUpdateSkuPrice={handleUpdateSkuPrice}
        onDeleteSku={vi.fn()}
      />
    );

    const editBtn = screen.getByRole("button", { name: "Sửa giá" });
    fireEvent.click(editBtn);

    const priceInput = screen.getByDisplayValue("350000");
    fireEvent.change(priceInput, { target: { value: "375000" } });

    const saveBtn = screen.getByRole("button", { name: "Lưu" });
    fireEvent.click(saveBtn);

    await waitFor(() => {
      expect(handleUpdateSkuPrice).toHaveBeenCalledWith("prod-1", "sku-1", 375000);
    });
  });

  it("validates inline price edit via Zod and rejects invalid price", async () => {
    const handleUpdateSkuPrice = vi.fn();

    render(
      <SkuDialog
        isOpen={true}
        onClose={vi.fn()}
        product={MOCK_PRODUCT}
        onAddSku={vi.fn()}
        onUpdateSkuPrice={handleUpdateSkuPrice}
        onDeleteSku={vi.fn()}
      />
    );

    const editBtn = screen.getByRole("button", { name: "Sửa giá" });
    fireEvent.click(editBtn);

    const priceInput = screen.getByDisplayValue("350000");
    fireEvent.change(priceInput, { target: { value: "-100" } });

    const saveBtn = screen.getByRole("button", { name: "Lưu" });
    fireEvent.click(saveBtn);

    await waitFor(() => {
      expect(screen.getByText("Giá bán phải lớn hơn 0.")).toBeInTheDocument();
      expect(handleUpdateSkuPrice).not.toHaveBeenCalled();
    });
  });

  it("opens ConfirmDialog and deletes a SKU variant", async () => {
    const handleDeleteSku = vi.fn();

    render(
      <SkuDialog
        isOpen={true}
        onClose={vi.fn()}
        product={MOCK_PRODUCT}
        onAddSku={vi.fn()}
        onUpdateSkuPrice={vi.fn()}
        onDeleteSku={handleDeleteSku}
      />
    );

    const deleteBtn = screen.getByLabelText(/Xóa biến thể OXF-WHT-M/i);
    fireEvent.click(deleteBtn);

    // Confirm dialog should appear
    expect(
      screen.getByRole("heading", { name: "Xác nhận xóa biến thể?" })
    ).toBeInTheDocument();

    const confirmDeleteBtn = screen.getByRole("button", { name: "Xác nhận xóa" });
    fireEvent.click(confirmDeleteBtn);

    await waitFor(() => {
      expect(handleDeleteSku).toHaveBeenCalledWith("prod-1", "sku-1");
    });
  });
});
