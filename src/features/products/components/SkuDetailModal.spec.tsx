import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SkuDetailModal } from "./SkuDetailModal";
import type { Sku } from "../types/product.types";

const mockSku: Sku = {
  id: "sku-01",
  skuCode: "AO-THUN-DEN-XL",
  price: 200000,
  compareAtPrice: 250000,
  barcode: "8939999888877",
  attributes: {
    "Màu sắc": "Đen",
    "Kích cỡ": "XL",
  },
};

describe("SkuDetailModal Component", () => {
  it("renders null when isOpen is false or sku is null", () => {
    const { container, rerender } = render(
      <SkuDetailModal isOpen={false} onClose={vi.fn()} sku={mockSku} />
    );
    expect(container.firstChild).toBeNull();

    rerender(<SkuDetailModal isOpen={true} onClose={vi.fn()} sku={null} />);
    expect(container.firstChild).toBeNull();
  });

  it("renders SKU details including code, barcode, attributes, price and discount", () => {
    render(
      <SkuDetailModal
        isOpen={true}
        onClose={vi.fn()}
        sku={mockSku}
        productName="Áo Thun Unisex Cotton"
      />
    );

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText("Chi tiết biến thể SKU")).toBeInTheDocument();
    expect(screen.getByText("Áo Thun Unisex Cotton")).toBeInTheDocument();
    expect(screen.getAllByText("AO-THUN-DEN-XL").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("8939999888877")).toBeInTheDocument();
    expect(screen.getByText("Màu sắc")).toBeInTheDocument();
    expect(screen.getByText("Đen")).toBeInTheDocument();
    expect(screen.getByText("Kích cỡ")).toBeInTheDocument();
    expect(screen.getByText("XL")).toBeInTheDocument();
    expect(screen.getByText("Tiết kiệm 20%")).toBeInTheDocument();
  });

  it("calls onClose when clicking close button or pressing Escape", async () => {
    const user = userEvent.setup();
    const handleClose = vi.fn();

    render(
      <SkuDetailModal isOpen={true} onClose={handleClose} sku={mockSku} />
    );

    const closeBtn = screen.getByRole("button", { name: "Đóng" });
    await user.click(closeBtn);
    expect(handleClose).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(window, { key: "Escape" });
    expect(handleClose).toHaveBeenCalledTimes(2);
  });

  it("renders SKU image when provided", () => {
    const skuWithImage: Sku = {
      ...mockSku,
      imageUrl: "https://example.com/sku-thumb.jpg",
    };

    render(
      <SkuDetailModal isOpen={true} onClose={vi.fn()} sku={skuWithImage} />
    );

    const img = screen.getByRole("img", { name: "AO-THUN-DEN-XL" });
    expect(img).toBeInTheDocument();
    expect(img).toHaveAttribute("src", "https://example.com/sku-thumb.jpg");
  });
});
