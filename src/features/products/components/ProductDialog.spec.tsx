import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { ProductDialog } from "./ProductDialog";
import type { CategoryOption, Product } from "../types/product.types";

const MOCK_CATEGORIES: CategoryOption[] = [
  { id: "cat-ao", name: "Áo thời trang", parentId: null },
  { id: "cat-somi", name: "Áo sơ mi", parentId: "cat-ao" },
];

const MOCK_PRODUCT: Product = {
  id: "prod-1",
  name: "Áo sơ mi Oxford",
  categoryId: "cat-somi",
  categoryName: "Áo sơ mi",
  status: "PUBLISHED",
  createdAt: "2026-10-10T08:30:00.000Z",
  thumbnail: "https://example.com/thumb.jpg",
  description: "Mô tả áo sơ mi",
  skus: [],
};

describe("ProductDialog Component", () => {
  it("renders create form with first SKU fieldset when no product is provided", () => {
    render(
      <ProductDialog
        isOpen={true}
        onClose={vi.fn()}
        categories={MOCK_CATEGORIES}
        onSubmit={vi.fn()}
      />
    );

    expect(screen.getByText("Thêm sản phẩm")).toBeInTheDocument();
    expect(screen.getByLabelText(/Tên sản phẩm/i)).toBeInTheDocument();
    expect(screen.getByText("Biến thể đầu tiên")).toBeInTheDocument();
    expect(screen.getByLabelText(/Mã SKU/i)).toBeInTheDocument();
  });

  it("submits valid product data with first SKU", async () => {
    const handleSubmit = vi.fn();

    render(
      <ProductDialog
        isOpen={true}
        onClose={vi.fn()}
        categories={MOCK_CATEGORIES}
        onSubmit={handleSubmit}
      />
    );

    fireEvent.change(screen.getByLabelText(/Tên sản phẩm/i), {
      target: { value: "Áo polo mới" },
    });
    fireEvent.change(screen.getByLabelText(/Mã SKU/i), {
      target: { value: "POLO-01" },
    });
    fireEvent.change(screen.getByLabelText(/Giá bán/i), {
      target: { value: "280000" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Lưu sản phẩm" }));

    await waitFor(() => {
      expect(handleSubmit).toHaveBeenCalledWith({
        name: "Áo polo mới",
        categoryId: "cat-ao",
        thumbnail: undefined,
        description: undefined,
        skuCode: "POLO-01",
        price: 280000,
        compareAtPrice: undefined,
        attributes: [],
        totalStock: 0,
      });
    });
  });

  it("sends the first SKU's attributes and the initial stock to be set in the inventory", async () => {
    const handleSubmit = vi.fn();
    render(
      <ProductDialog
        isOpen={true}
        onClose={vi.fn()}
        categories={MOCK_CATEGORIES}
        onSubmit={handleSubmit}
      />
    );

    fireEvent.change(screen.getByLabelText(/Tên sản phẩm/i), { target: { value: "Áo polo" } });
    fireEvent.change(screen.getByLabelText(/Mã SKU/i), { target: { value: "POLO-RED-M" } });
    fireEvent.change(screen.getByLabelText(/Giá bán/i), { target: { value: "280000" } });
    fireEvent.change(screen.getByLabelText(/Tồn kho ban đầu/i), { target: { value: "25" } });
    fireEvent.click(screen.getByRole("button", { name: /Thêm thuộc tính/ }));
    fireEvent.change(screen.getByLabelText("Tên thuộc tính 1"), { target: { value: "Màu sắc" } });
    fireEvent.change(screen.getByLabelText("Giá trị thuộc tính 1"), { target: { value: "Đỏ" } });

    fireEvent.click(screen.getByRole("button", { name: "Lưu sản phẩm" }));

    await waitFor(() => {
      expect(handleSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          skuCode: "POLO-RED-M",
          attributes: [{ name: "Màu sắc", value: "Đỏ" }],
          totalStock: 25,
        })
      );
    });
  });

  it("rejects a crossed-out price that is not above the selling price", async () => {
    const handleSubmit = vi.fn();
    render(
      <ProductDialog
        isOpen={true}
        onClose={vi.fn()}
        categories={MOCK_CATEGORIES}
        onSubmit={handleSubmit}
      />
    );

    fireEvent.change(screen.getByLabelText(/Tên sản phẩm/i), { target: { value: "Áo polo" } });
    fireEvent.change(screen.getByLabelText(/Mã SKU/i), { target: { value: "POLO-1" } });
    fireEvent.change(screen.getByLabelText(/Giá bán/i), { target: { value: "280000" } });
    fireEvent.change(screen.getByLabelText(/Giá gốc/i), { target: { value: "200000" } });

    fireEvent.click(screen.getByRole("button", { name: "Lưu sản phẩm" }));

    expect(
      await screen.findByText("Giá gốc phải lớn hơn giá bán (để trống nếu không giảm giá).")
    ).toBeInTheDocument();
    expect(handleSubmit).not.toHaveBeenCalled();
  });

  it("validates required name field via Zod and displays error on input", async () => {
    const handleSubmit = vi.fn();

    render(
      <ProductDialog
        isOpen={true}
        onClose={vi.fn()}
        categories={MOCK_CATEGORIES}
        onSubmit={handleSubmit}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "Lưu sản phẩm" }));

    await waitFor(() => {
      expect(screen.getByText("Tên sản phẩm không được để trống.")).toBeInTheDocument();
      expect(handleSubmit).not.toHaveBeenCalled();
    });
  });

  it("validates cross-field SKU requirements (SKU code requires price)", async () => {
    const handleSubmit = vi.fn();

    render(
      <ProductDialog
        isOpen={true}
        onClose={vi.fn()}
        categories={MOCK_CATEGORIES}
        onSubmit={handleSubmit}
      />
    );

    fireEvent.change(screen.getByLabelText(/Tên sản phẩm/i), {
      target: { value: "Áo khoác gió" },
    });
    fireEvent.change(screen.getByLabelText(/Mã SKU/i), {
      target: { value: "KHOAC-01" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Lưu sản phẩm" }));

    await waitFor(() => {
      expect(screen.getByText("Vui lòng nhập giá bán khi đã nhập mã SKU.")).toBeInTheDocument();
      expect(handleSubmit).not.toHaveBeenCalled();
    });
  });

  it("renders in edit mode and hides first SKU fieldset", () => {
    render(
      <ProductDialog
        isOpen={true}
        onClose={vi.fn()}
        product={MOCK_PRODUCT}
        categories={MOCK_CATEGORIES}
        onSubmit={vi.fn()}
      />
    );

    expect(screen.getByText("Sửa sản phẩm")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Áo sơ mi Oxford")).toBeInTheDocument();
    expect(screen.queryByText("Biến thể đầu tiên")).not.toBeInTheDocument();
  });

  it("renders ImageUpload primitives for thumbnail, gallery, and first SKU", () => {
    render(
      <ProductDialog
        isOpen={true}
        onClose={vi.fn()}
        categories={MOCK_CATEGORIES}
        onSubmit={vi.fn()}
      />
    );

    expect(screen.getByText("Ảnh đại diện (Thumbnail)")).toBeInTheDocument();
    expect(screen.getByText(/Thư viện ảnh sản phẩm/i)).toBeInTheDocument();
    expect(screen.getByText("Ảnh biến thể (tùy chọn)")).toBeInTheDocument();
  });
});
