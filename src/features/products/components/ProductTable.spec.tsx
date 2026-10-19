import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { ProductTable } from "./ProductTable";
import type { Product } from "../types/product.types";

const MOCK_PRODUCTS: Product[] = [
  {
    id: "prod-1",
    name: "Áo sơ mi Oxford Classic Fit",
    categoryId: "cat-somi",
    categoryName: "Áo sơ mi",
    status: "PUBLISHED",
    createdAt: "2026-10-10T08:30:00.000Z",
    skus: [
      {
        id: "sku-1",
        skuCode: "OXF-WHT-M",
        price: 350000,
        compareAtPrice: 450000,
        attributes: {},
      },
      {
        id: "sku-2",
        skuCode: "OXF-WHT-L",
        price: 380000,
        attributes: {},
      },
    ],
  },
  {
    id: "prod-2",
    name: "Quần Jeans Slim Selvedge",
    categoryId: "cat-jeans",
    categoryName: "Quần Jeans",
    status: "DRAFT",
    createdAt: "2026-10-11T10:00:00.000Z",
    skus: [
      {
        id: "sku-3",
        skuCode: "JNS-30",
        price: 650000,
        attributes: {},
      },
    ],
  },
];

describe("ProductTable Component", () => {
  it("renders product rows with name, status badge and price range", () => {
    render(
      <ProductTable
        products={MOCK_PRODUCTS}
        onEditProduct={vi.fn()}
        onOpenSkuDialog={vi.fn()}
        onBulkStatusChange={vi.fn()}
        hasMore={false}
        onLoadMore={vi.fn()}
      />
    );

    expect(screen.getByText("Áo sơ mi Oxford Classic Fit")).toBeInTheDocument();
    expect(screen.getByText("Quần Jeans Slim Selvedge")).toBeInTheDocument();

    // Badges
    expect(screen.getByText("Đang bán")).toBeInTheDocument();
    expect(screen.getByText("Bản nháp")).toBeInTheDocument();

    // The backend sends no stock with a product, so the table has no stock column (the Kho hàng page has it)
    expect(screen.queryByText("Tồn kho khả dụng")).toBeNull();

    // 2 biến thể
    expect(screen.getByText("2 biến thể")).toBeInTheDocument();
  });

  it("handles multi-row selection and displays bulk action bar", () => {
    const handleBulkStatusChange = vi.fn();

    render(
      <ProductTable
        products={MOCK_PRODUCTS}
        onEditProduct={vi.fn()}
        onOpenSkuDialog={vi.fn()}
        onBulkStatusChange={handleBulkStatusChange}
        hasMore={false}
        onLoadMore={vi.fn()}
      />
    );

    // Select all checkbox
    const selectAllCheckbox = screen.getByLabelText("Chọn tất cả sản phẩm");
    expect(selectAllCheckbox).not.toBeChecked();

    fireEvent.click(selectAllCheckbox);
    expect(selectAllCheckbox).toBeChecked();

    // Bulk bar appears
    expect(screen.getByText("Đã chọn 2 sản phẩm")).toBeInTheDocument();

    // Click "Đăng bán" on bulk bar
    const publishButton = screen.getByRole("button", { name: "Đăng bán" });
    fireEvent.click(publishButton);

    expect(handleBulkStatusChange).toHaveBeenCalledWith(
      ["prod-1", "prod-2"],
      "PUBLISHED"
    );
  });

  it("triggers onEditProduct when clicking product title or edit button", () => {
    const handleEditProduct = vi.fn();

    render(
      <ProductTable
        products={MOCK_PRODUCTS}
        onEditProduct={handleEditProduct}
        onOpenSkuDialog={vi.fn()}
        onBulkStatusChange={vi.fn()}
        hasMore={false}
        onLoadMore={vi.fn()}
      />
    );

    const titleBtn = screen.getByText("Áo sơ mi Oxford Classic Fit");
    fireEvent.click(titleBtn);

    expect(handleEditProduct).toHaveBeenCalledWith(MOCK_PRODUCTS[0]);
  });

  it("triggers onOpenSkuDialog when clicking variant count button", () => {
    const handleOpenSkuDialog = vi.fn();

    render(
      <ProductTable
        products={MOCK_PRODUCTS}
        onEditProduct={vi.fn()}
        onOpenSkuDialog={handleOpenSkuDialog}
        onBulkStatusChange={vi.fn()}
        hasMore={false}
        onLoadMore={vi.fn()}
      />
    );

    const variantBtn = screen.getByText("2 biến thể");
    fireEvent.click(variantBtn);

    expect(handleOpenSkuDialog).toHaveBeenCalledWith(MOCK_PRODUCTS[0]);
  });

  it("offers to load more when the backend has another page, and says how many are shown", () => {
    const handleLoadMore = vi.fn();

    render(
      <ProductTable
        products={MOCK_PRODUCTS}
        total={120}
        hasMore
        onLoadMore={handleLoadMore}
        onEditProduct={vi.fn()}
        onOpenSkuDialog={vi.fn()}
        onBulkStatusChange={vi.fn()}
      />
    );

    expect(screen.getByText(/trong tổng số/).textContent).toContain("120");
    fireEvent.click(screen.getByRole("button", { name: "Tải thêm" }));

    expect(handleLoadMore).toHaveBeenCalledTimes(1);
  });

  it("shows no load-more button when everything is loaded", () => {
    render(
      <ProductTable
        products={MOCK_PRODUCTS}
        hasMore={false}
        onLoadMore={vi.fn()}
        onEditProduct={vi.fn()}
        onOpenSkuDialog={vi.fn()}
        onBulkStatusChange={vi.fn()}
      />
    );

    expect(screen.queryByRole("button", { name: "Tải thêm" })).toBeNull();
  });
});
