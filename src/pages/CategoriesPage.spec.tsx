import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { BrowserRouter } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { CategoriesPage } from "./CategoriesPage";
import { categoryService } from "@/features/categories";
import type { Category } from "@/features/categories/types/category.types";

const MOCK_CATEGORIES: Category[] = [
  { id: "cat-nam", name: "Thời trang nam", parentId: null },
  { id: "cat-somi", name: "Áo sơ mi", parentId: "cat-nam" },
  { id: "cat-nu", name: "Thời trang nữ", parentId: null },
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
        <CategoriesPage />
      </BrowserRouter>
    </QueryClientProvider>
  );
}

describe("CategoriesPage Integration", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(categoryService, "getCategories").mockResolvedValue(MOCK_CATEGORIES);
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

  it("opens ConfirmDialog and deletes an empty leaf category", async () => {
    vi.spyOn(categoryService, "deleteCategory").mockResolvedValue(undefined as any);
    renderWithProviders();

    await waitFor(() => {
      expect(screen.getByText("Thời trang nữ")).toBeInTheDocument();
    });

    const menuBtn = screen.getByLabelText("Thao tác cho Thời trang nữ");
    fireEvent.click(menuBtn);

    const deleteBtn = screen.getByRole("button", { name: "Xóa" });
    fireEvent.click(deleteBtn);

    // Confirm dialog should be open
    expect(
      screen.getByRole("heading", { name: "Xác nhận xóa danh mục?" })
    ).toBeInTheDocument();

    const confirmDeleteBtn = screen.getByRole("button", { name: "Xác nhận xóa" });
    fireEvent.click(confirmDeleteBtn);

    await waitFor(() => {
      expect(categoryService.deleteCategory).toHaveBeenCalledWith("cat-nu");
    });
  });
});
