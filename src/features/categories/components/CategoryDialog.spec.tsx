import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { CategoryDialog } from "./CategoryDialog";
import type { Category, CategoryNode } from "../types/category.types";

const MOCK_CATEGORIES: Category[] = [
  { id: "cat-nam", name: "Thời trang nam", parentId: null },
  { id: "cat-somi", name: "Áo sơ mi", parentId: "cat-nam" },
];

const MOCK_NODE: CategoryNode = {
  id: "cat-nam",
  name: "Thời trang nam",
  parentId: null,
  depth: 0,
  childrenCount: 1,
  directProductCount: 0,
  totalProductCount: 3,
  hasChildren: true,
};

describe("CategoryDialog Component", () => {
  it("renders in create mode with parent category selector", () => {
    render(
      <CategoryDialog
        isOpen={true}
        onClose={vi.fn()}
        categories={MOCK_CATEGORIES}
        onSubmit={vi.fn()}
      />
    );

    expect(screen.getByText("Thêm danh mục")).toBeInTheDocument();
    expect(screen.getByLabelText(/Tên danh mục/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Danh mục cha/i)).toBeInTheDocument();
  });

  it("submits new category data", async () => {
    const handleSubmit = vi.fn();

    render(
      <CategoryDialog
        isOpen={true}
        onClose={vi.fn()}
        categories={MOCK_CATEGORIES}
        onSubmit={handleSubmit}
      />
    );

    fireEvent.change(screen.getByLabelText(/Tên danh mục/i), {
      target: { value: "Giày dép nam" },
    });
    fireEvent.change(screen.getByLabelText(/Danh mục cha/i), {
      target: { value: "cat-nam" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Lưu danh mục" }));

    await waitFor(() => {
      expect(handleSubmit).toHaveBeenCalledWith({
        id: undefined,
        name: "Giày dép nam",
        parentId: "cat-nam",
      });
    });
  });

  it("renders in edit mode and hides parent selector", () => {
    render(
      <CategoryDialog
        isOpen={true}
        onClose={vi.fn()}
        editingCategory={MOCK_NODE}
        categories={MOCK_CATEGORIES}
        onSubmit={vi.fn()}
      />
    );

    expect(screen.getByText("Đổi tên danh mục")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Thời trang nam")).toBeInTheDocument();
    expect(screen.queryByLabelText(/Danh mục cha/i)).not.toBeInTheDocument();
  });
});
