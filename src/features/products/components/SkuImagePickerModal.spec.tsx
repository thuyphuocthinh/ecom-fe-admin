import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { SkuImagePickerModal } from "./SkuImagePickerModal";
import type { Product, Sku } from "../types/product.types";

const MOCK_PRODUCT: Product = {
  id: "prod-1",
  name: "Áo sơ mi Oxford",
  categoryId: "cat-somi",
  status: "PUBLISHED",
  createdAt: "2026-10-10T08:30:00.000Z",
  thumbnail: "https://example.com/thumb.jpg",
  images: [
    "https://example.com/gallery1.jpg",
    "https://example.com/gallery2.jpg",
  ],
  skus: [],
};

const MOCK_SKU: Sku = {
  id: "sku-1",
  skuCode: "OXF-WHT-M",
  price: 350000,
  imageUrl: "https://example.com/gallery1.jpg",
  attributes: { "Màu sắc": "Trắng" },
};

describe("SkuImagePickerModal Component", () => {
  it("renders gallery images from product and allows selecting one", async () => {
    const handleSelect = vi.fn();
    const handleClose = vi.fn();

    render(
      <SkuImagePickerModal
        isOpen={true}
        onClose={handleClose}
        product={MOCK_PRODUCT}
        sku={MOCK_SKU}
        onSelectImage={handleSelect}
      />
    );

    expect(screen.getByText(/Chọn ảnh biến thể ·/i)).toBeInTheDocument();
    expect(screen.getByText("OXF-WHT-M")).toBeInTheDocument();
    expect(screen.getByText(/Thư viện sản phẩm \(3\)/i)).toBeInTheDocument();

    // Click the first gallery image
    fireEvent.click(screen.getByLabelText("Chọn ảnh 1"));

    await waitFor(() => {
      expect(handleSelect).toHaveBeenCalledWith("https://example.com/thumb.jpg");
      expect(handleClose).toHaveBeenCalled();
    });
  });

  it("allows removing the variant image", async () => {
    const handleSelect = vi.fn();

    render(
      <SkuImagePickerModal
        isOpen={true}
        onClose={vi.fn()}
        product={MOCK_PRODUCT}
        sku={MOCK_SKU}
        onSelectImage={handleSelect}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: /Gỡ ảnh biến thể/i }));

    await waitFor(() => {
      expect(handleSelect).toHaveBeenCalledWith(null);
    });
  });

  it("switches to upload tab", () => {
    render(
      <SkuImagePickerModal
        isOpen={true}
        onClose={vi.fn()}
        product={MOCK_PRODUCT}
        sku={MOCK_SKU}
        onSelectImage={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "Tải ảnh mới từ máy tính" }));
    expect(
      screen.getByText("Kéo thả hoặc tải lên ảnh đại diện riêng cho biến thể này:")
    ).toBeInTheDocument();
  });
});
