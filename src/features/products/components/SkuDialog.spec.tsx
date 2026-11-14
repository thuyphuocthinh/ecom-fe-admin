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
      attributes: { "Màu sắc": "Trắng", "Kích cỡ": "M" },
    },
  ],
};

function renderDialog(props: Partial<React.ComponentProps<typeof SkuDialog>> = {}) {
  return render(
    <SkuDialog
      isOpen={true}
      onClose={vi.fn()}
      product={MOCK_PRODUCT}
      onAddSku={vi.fn()}
      onUpdateSkuPrice={vi.fn()}
      onDeleteSku={vi.fn()}
      {...props}
    />
  );
}

/** Fills the "Thêm biến thể" form with a valid SKU, without attributes */
function fillNewSku(code = "OXF-WHT-XL", price = "390000") {
  fireEvent.change(screen.getByLabelText(/Mã SKU/i), { target: { value: code } });
  fireEvent.change(screen.getByLabelText(/Giá bán \(₫\)/i), { target: { value: price } });
}

describe("SkuDialog Component", () => {
  it("renders the SKU table with the attributes that tell the SKUs apart", () => {
    renderDialog();

    expect(screen.getByText("Biến thể · Áo sơ mi Oxford")).toBeInTheDocument();
    expect(screen.getByText("OXF-WHT-M")).toBeInTheDocument();
    expect(screen.getByText("Màu sắc: Trắng · Kích cỡ: M")).toBeInTheDocument();
  });

  it("adds a SKU with its attributes, so a second SKU is not the same as the first", async () => {
    const handleAddSku = vi.fn().mockResolvedValue(true);
    renderDialog({ onAddSku: handleAddSku });

    fillNewSku();
    fireEvent.change(screen.getByLabelText(/Mã vạch/i), { target: { value: "8935009" } });
    fireEvent.click(screen.getByRole("button", { name: /Thêm thuộc tính/ }));
    fireEvent.change(screen.getByLabelText("Tên thuộc tính 1"), { target: { value: "Kích cỡ" } });
    fireEvent.change(screen.getByLabelText("Giá trị thuộc tính 1"), { target: { value: "XL" } });

    fireEvent.click(screen.getByRole("button", { name: "Thêm biến thể" }));

    await waitFor(() => {
      expect(handleAddSku).toHaveBeenCalledWith("prod-1", {
        skuCode: "OXF-WHT-XL",
        price: 390000,
        compareAtPrice: undefined,
        barcode: "8935009",
        attributes: [{ name: "Kích cỡ", value: "XL" }],
      });
    });
  });

  it("clears the form after a SKU is added, and keeps what was typed when the add is refused", async () => {
    const handleAddSku = vi.fn().mockResolvedValueOnce(false).mockResolvedValueOnce(true);
    renderDialog({ onAddSku: handleAddSku });

    fillNewSku("OXF-DUP", "390000");
    fireEvent.click(screen.getByRole("button", { name: "Thêm biến thể" }));
    await waitFor(() => expect(handleAddSku).toHaveBeenCalledTimes(1));
    // Refused (say, the same attributes as another SKU): the admin can fix it, not retype it
    expect(screen.getByLabelText(/Mã SKU/i)).toHaveValue("OXF-DUP");

    fireEvent.click(screen.getByRole("button", { name: "Thêm biến thể" }));
    await waitFor(() => expect(handleAddSku).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(screen.getByLabelText(/Mã SKU/i)).toHaveValue(""));
  });

  it("validates required SKU code and price via Zod", async () => {
    const handleAddSku = vi.fn();
    renderDialog({ onAddSku: handleAddSku });

    fireEvent.click(screen.getByRole("button", { name: "Thêm biến thể" }));

    await waitFor(() => {
      expect(screen.getByText("Mã SKU không được để trống.")).toBeInTheDocument();
      expect(handleAddSku).not.toHaveBeenCalled();
    });
  });

  it("points at a half-filled attribute row and at a repeated attribute name", async () => {
    const handleAddSku = vi.fn();
    renderDialog({ onAddSku: handleAddSku });
    fillNewSku();

    fireEvent.click(screen.getByRole("button", { name: /Thêm thuộc tính/ }));
    fireEvent.change(screen.getByLabelText("Tên thuộc tính 1"), { target: { value: "Màu sắc" } });
    fireEvent.click(screen.getByRole("button", { name: /Thêm thuộc tính/ }));
    fireEvent.change(screen.getByLabelText("Tên thuộc tính 2"), { target: { value: "màu sắc" } });
    fireEvent.change(screen.getByLabelText("Giá trị thuộc tính 2"), { target: { value: "Đỏ" } });
    fireEvent.click(screen.getByRole("button", { name: "Thêm biến thể" }));

    expect(await screen.findByText("Nhập giá trị (ví dụ: Đỏ).")).toBeInTheDocument();
    expect(screen.getByText("Tên thuộc tính này đã có ở dòng trên.")).toBeInTheDocument();
    expect(handleAddSku).not.toHaveBeenCalled();
  });

  it("rejects a crossed-out price that is not above the selling price", async () => {
    const handleAddSku = vi.fn();
    renderDialog({ onAddSku: handleAddSku });
    fillNewSku("OXF-X", "390000");

    fireEvent.change(screen.getByLabelText(/Giá gốc \(₫\)/i), { target: { value: "390000" } });
    fireEvent.click(screen.getByRole("button", { name: "Thêm biến thể" }));

    expect(
      await screen.findByText("Giá gốc phải lớn hơn giá bán (để trống nếu không giảm giá).")
    ).toBeInTheDocument();
    expect(handleAddSku).not.toHaveBeenCalled();
  });

  it("edits the price and the crossed-out price of a SKU in its row", async () => {
    const handleUpdateSkuPrice = vi.fn().mockResolvedValue(true);
    renderDialog({ onUpdateSkuPrice: handleUpdateSkuPrice });

    fireEvent.click(screen.getByRole("button", { name: "Sửa giá" }));
    fireEvent.change(screen.getByLabelText("Giá bán của OXF-WHT-M"), { target: { value: "375000" } });
    fireEvent.change(screen.getByLabelText("Giá gốc của OXF-WHT-M"), { target: { value: "500000" } });
    fireEvent.click(screen.getByRole("button", { name: "Lưu" }));

    await waitFor(() => {
      expect(handleUpdateSkuPrice).toHaveBeenCalledWith("prod-1", "sku-1", {
        price: 375000,
        compareAtPrice: 500000,
      });
    });
    // Saved: the editor closes
    await waitFor(() => expect(screen.getByRole("button", { name: "Sửa giá" })).toBeInTheDocument());
  });

  it("removes the crossed-out price (null) when its field is emptied", async () => {
    const handleUpdateSkuPrice = vi.fn().mockResolvedValue(true);
    renderDialog({ onUpdateSkuPrice: handleUpdateSkuPrice });

    fireEvent.click(screen.getByRole("button", { name: "Sửa giá" }));
    fireEvent.change(screen.getByLabelText("Giá gốc của OXF-WHT-M"), { target: { value: "" } });
    fireEvent.click(screen.getByRole("button", { name: "Lưu" }));

    await waitFor(() => {
      expect(handleUpdateSkuPrice).toHaveBeenCalledWith("prod-1", "sku-1", {
        price: 350000,
        compareAtPrice: null,
      });
    });
  });

  it("keeps the price editor open when the backend refuses the new price", async () => {
    const handleUpdateSkuPrice = vi.fn().mockResolvedValue(false);
    renderDialog({ onUpdateSkuPrice: handleUpdateSkuPrice });

    fireEvent.click(screen.getByRole("button", { name: "Sửa giá" }));
    fireEvent.click(screen.getByRole("button", { name: "Lưu" }));

    await waitFor(() => expect(handleUpdateSkuPrice).toHaveBeenCalled());
    expect(screen.getByLabelText("Giá bán của OXF-WHT-M")).toBeInTheDocument();
  });

  it("validates the price being edited and rejects an invalid one", async () => {
    const handleUpdateSkuPrice = vi.fn();
    renderDialog({ onUpdateSkuPrice: handleUpdateSkuPrice });

    fireEvent.click(screen.getByRole("button", { name: "Sửa giá" }));
    fireEvent.change(screen.getByLabelText("Giá bán của OXF-WHT-M"), { target: { value: "-100" } });
    fireEvent.click(screen.getByRole("button", { name: "Lưu" }));

    await waitFor(() => {
      expect(screen.getByText("Giá bán phải lớn hơn 0.")).toBeInTheDocument();
      expect(handleUpdateSkuPrice).not.toHaveBeenCalled();
    });
  });

  it("opens ConfirmDialog and deletes a SKU variant", async () => {
    const handleDeleteSku = vi.fn();
    renderDialog({ onDeleteSku: handleDeleteSku });

    fireEvent.click(screen.getByLabelText(/Xóa biến thể OXF-WHT-M/i));

    expect(
      screen.getByRole("heading", { name: "Xác nhận xóa biến thể?" })
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Xác nhận xóa" }));

    await waitFor(() => {
      expect(handleDeleteSku).toHaveBeenCalledWith("prod-1", "sku-1");
    });
  });

  it("renders the SKU table with 'Ảnh' column and ImageUpload for new SKU", () => {
    renderDialog();

    expect(screen.getByRole("columnheader", { name: "Ảnh" })).toBeInTheDocument();
    expect(screen.getByText("Ảnh biến thể")).toBeInTheDocument();
  });
});
