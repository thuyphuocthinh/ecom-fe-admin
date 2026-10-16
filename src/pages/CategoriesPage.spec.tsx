import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, beforeEach } from "vitest";
import { BrowserRouter } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { CategoriesPage } from "./CategoriesPage";
import { categoryService } from "@/features/categories";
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
        <CategoriesPage />
      </BrowserRouter>
    </QueryClientProvider>
  );
}

describe("CategoriesPage Integration", () => {
  beforeEach(() => {
    categoryService.resetStore();
    productService.resetStore();
  });

  it("renders page header and categories tree list", async () => {
    renderWithProviders();

    expect(screen.getByRole("heading", { name: "Danh mục", level: 1 })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Thêm danh mục/i })).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText("Thời trang nam")).toBeInTheDocument();
      expect(screen.getByText("Áo sơ mi")).toBeInTheDocument();
      expect(screen.getByText("Thời trang nữ")).toBeInTheDocument();
    });
  });

  it("opens CategoryDialog when clicking Thêm danh mục", async () => {
    renderWithProviders();

    const addBtn = screen.getByRole("button", { name: /Thêm danh mục/i });
    fireEvent.click(addBtn);

    await waitFor(() => {
      expect(screen.getByRole("dialog", { name: "Thêm danh mục" })).toBeInTheDocument();
    });
  });

  it("prevents deleting a category if it still has products or subcategories", async () => {
    renderWithProviders();

    await waitFor(() => {
      expect(screen.getByText("Thời trang nam")).toBeInTheDocument();
    });

    // Open row menu for "Thời trang nam"
    const menuBtn = screen.getByLabelText("Thao tác cho Thời trang nam");
    fireEvent.click(menuBtn);

    const deleteBtn = screen.getByRole("button", { name: "Xóa" });
    fireEvent.click(deleteBtn);

    // "Thời trang nam" has subcategories, so it must not be deleted
    await waitFor(() => {
      expect(screen.getByText("Thời trang nam")).toBeInTheDocument();
    });
  });
});
