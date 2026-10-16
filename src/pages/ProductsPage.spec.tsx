import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, beforeEach } from "vitest";
import { BrowserRouter } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ProductsPage } from "./ProductsPage";
import { productService } from "@/features/products";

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
    productService.resetStore();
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
