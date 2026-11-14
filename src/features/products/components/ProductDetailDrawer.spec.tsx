import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ProductDetailDrawer } from "./ProductDetailDrawer";
import type { Product } from "../types/product.types";
import * as productsHooks from "../hooks/useProductsQuery";

vi.mock("../hooks/useProductsQuery", () => ({
  useProductDetailQuery: vi.fn(),
}));

const mockProduct: Product = {
  id: "prod-101",
  name: "Áo Polo Nam Classic",
  categoryId: "cat-1",
  categoryName: "Thời trang nam",
  thumbnail: "https://example.com/polo.jpg",
  description: "Chất liệu cotton co giãn 4 chiều, thoáng mát.",
  status: "PUBLISHED",
  createdAt: "2026-05-10T10:00:00.000Z",
  skus: [
    {
      id: "sku-1",
      skuCode: "POLO-BLK-M",
      price: 250000,
      compareAtPrice: 350000,
      barcode: "8931234567890",
      attributes: { "Màu sắc": "Đen", "Kích cỡ": "M" },
    },
    {
      id: "sku-2",
      skuCode: "POLO-WHT-L",
      price: 280000,
      compareAtPrice: null,
      barcode: null,
      attributes: { "Màu sắc": "Trắng", "Kích cỡ": "L" },
    },
  ],
};

describe("ProductDetailDrawer Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns null when isOpen is false or productId is null", () => {
    vi.spyOn(productsHooks, "useProductDetailQuery").mockReturnValue({
      data: mockProduct,
      isLoading: false,
    } as any);

    const { container, rerender } = render(
      <ProductDetailDrawer
        isOpen={false}
        productId="prod-101"
        onClose={vi.fn()}
      />
    );
    expect(container.firstChild).toBeNull();

    rerender(
      <ProductDetailDrawer
        isOpen={true}
        productId={null}
        onClose={vi.fn()}
      />
    );
    expect(container.firstChild).toBeNull();
  });

  it("renders product name, category, description, and SKU table", () => {
    vi.spyOn(productsHooks, "useProductDetailQuery").mockReturnValue({
      data: mockProduct,
      isLoading: false,
    } as any);

    render(
      <ProductDetailDrawer
        isOpen={true}
        productId="prod-101"
        onClose={vi.fn()}
      />
    );

    expect(screen.getByRole("heading", { name: "Chi tiết sản phẩm" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Áo Polo Nam Classic" })).toBeInTheDocument();
    expect(screen.getByText("Thời trang nam")).toBeInTheDocument();
    expect(screen.getByText("Chất liệu cotton co giãn 4 chiều, thoáng mát.")).toBeInTheDocument();
    expect(screen.getByText("POLO-BLK-M")).toBeInTheDocument();
    expect(screen.getByText("POLO-WHT-L")).toBeInTheDocument();
    expect(screen.getByText("Đang bán")).toBeInTheDocument();
  });

  it("triggers onEditProduct when clicking Sửa sản phẩm button", async () => {
    const user = userEvent.setup();
    const handleEdit = vi.fn();

    vi.spyOn(productsHooks, "useProductDetailQuery").mockReturnValue({
      data: mockProduct,
      isLoading: false,
    } as any);

    render(
      <ProductDetailDrawer
        isOpen={true}
        productId="prod-101"
        onClose={vi.fn()}
        onEditProduct={handleEdit}
      />
    );

    const editBtn = screen.getByRole("button", { name: /sửa sản phẩm/i });
    await user.click(editBtn);
    expect(handleEdit).toHaveBeenCalledWith(mockProduct);
  });

  it("opens SkuDetailModal when clicking Xem on a SKU row", async () => {
    const user = userEvent.setup();

    vi.spyOn(productsHooks, "useProductDetailQuery").mockReturnValue({
      data: mockProduct,
      isLoading: false,
    } as any);

    render(
      <ProductDetailDrawer
        isOpen={true}
        productId="prod-101"
        onClose={vi.fn()}
      />
    );

    const viewButtons = screen.getAllByRole("button", { name: "Xem" });
    await user.click(viewButtons[0]);

    // SkuDetailModal is opened
    expect(screen.getByRole("heading", { name: "Chi tiết biến thể SKU" })).toBeInTheDocument();
    expect(screen.getByText("8931234567890")).toBeInTheDocument();
  });

  it("closes drawer on close button click or Escape key", async () => {
    const user = userEvent.setup();
    const handleClose = vi.fn();

    vi.spyOn(productsHooks, "useProductDetailQuery").mockReturnValue({
      data: mockProduct,
      isLoading: false,
    } as any);

    render(
      <ProductDetailDrawer
        isOpen={true}
        productId="prod-101"
        onClose={handleClose}
      />
    );

    const closeBtn = screen.getByRole("button", { name: "Đóng" });
    await user.click(closeBtn);
    expect(handleClose).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(window, { key: "Escape" });
    expect(handleClose).toHaveBeenCalledTimes(2);
  });

  it("renders gallery images and SKU image column", () => {
    vi.spyOn(productsHooks, "useProductDetailQuery").mockReturnValue({
      data: {
        ...mockProduct,
        images: ["https://example.com/img1.jpg", "https://example.com/img2.jpg"],
      },
      isLoading: false,
    } as any);

    render(
      <ProductDetailDrawer
        isOpen={true}
        productId="prod-101"
        onClose={vi.fn()}
      />
    );

    expect(screen.getByText("Thư viện ảnh sản phẩm (2)")).toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: "Ảnh" })).toBeInTheDocument();
  });
});
