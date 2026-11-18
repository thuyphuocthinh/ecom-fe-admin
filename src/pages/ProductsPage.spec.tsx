import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { BrowserRouter } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import * as UsePermissionModule from "@/hooks/usePermission";
import { ProductsPage } from "./ProductsPage";
import { productService } from "@/features/products";
import { categoryService } from "@/features/categories";
import type { Product } from "@/features/products/types/product.types";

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
    ],
  },
  {
    id: "prod-2",
    name: "Quần denim slim selvedge",
    categoryId: "cat-jeans",
    categoryName: "Quần Jeans",
    status: "PUBLISHED",
    createdAt: "2026-10-11T10:15:00.000Z",
    skus: [
      {
        id: "sku-2",
        skuCode: "JNS-SLIM-30",
        price: 650000,
        compareAtPrice: 800000,
        attributes: {},
      },
    ],
  },
];

function renderWithProviders() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <ProductsPage />
      </BrowserRouter>
    </QueryClientProvider>
  );
}

describe("ProductsPage Integration", () => {
  beforeEach(() => {
    window.history.pushState({}, "", "/");
    vi.restoreAllMocks();
    vi.spyOn(UsePermissionModule, "usePermission").mockReturnValue({
      hasPermission: vi.fn().mockReturnValue(true),
      hasAllPermissions: vi.fn().mockReturnValue(true),
      isSuperAdmin: true,
      roles: [{ id: "r1", name: "SUPER_ADMIN" }],
      permissions: [],
    });
    vi.spyOn(productService, "getProductPage").mockImplementation(async (filters) => {
      const items = filters?.query
        ? MOCK_PRODUCTS.filter((p) =>
            p.name.toLowerCase().includes(filters.query!.toLowerCase())
          )
        : MOCK_PRODUCTS;
      return { items, nextCursor: null, hasMore: false };
    });
    vi.spyOn(productService, "getProductCounts").mockResolvedValue({
      "": MOCK_PRODUCTS.length,
      PUBLISHED: 0,
      DRAFT: 0,
      ARCHIVED: 0,
    });
    vi.spyOn(categoryService, "getCategories").mockResolvedValue([]);
  });

  it("renders page header and products table with initial mock data", async () => {
    renderWithProviders();

    expect(screen.getByRole("heading", { name: "Sản phẩm", level: 1 })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Thêm sản phẩm/i })).toBeInTheDocument();

    // Check table loaded products
    await waitFor(() => {
      expect(screen.getByText("Áo sơ mi Oxford Classic Fit")).toBeInTheDocument();
      expect(screen.getByText("Quần denim slim selvedge")).toBeInTheDocument();
    });
  });

  it("filters products by search input", async () => {
    renderWithProviders();

    await waitFor(() => {
      expect(screen.getByText("Áo sơ mi Oxford Classic Fit")).toBeInTheDocument();
    });

    const searchInput = screen.getByLabelText("Tìm kiếm sản phẩm");
    fireEvent.change(searchInput, { target: { value: "denim" } });

    await waitFor(() => {
      expect(screen.getByText("Quần denim slim selvedge")).toBeInTheDocument();
      expect(screen.queryByText("Áo sơ mi Oxford Classic Fit")).not.toBeInTheDocument();
    });
  });

  it("opens ProductDialog when clicking Thêm sản phẩm", async () => {
    renderWithProviders();

    const addBtn = screen.getByRole("button", { name: /Thêm sản phẩm/i });
    fireEvent.click(addBtn);

    await waitFor(() => {
      expect(screen.getByRole("dialog", { name: "Thêm sản phẩm" })).toBeInTheDocument();
    });
  });
});
