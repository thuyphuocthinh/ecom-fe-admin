import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { MoveCategoryDialog } from "./MoveCategoryDialog";
import type { Category, CategoryNode } from "../types/category.types";

const MOCK_CATEGORIES: Category[] = [
  { id: "cat-nam", name: "Thời trang nam", parentId: null },
  { id: "cat-somi", name: "Áo sơ mi", parentId: "cat-nam" },
  { id: "cat-oxford", name: "Sơ mi Oxford", parentId: "cat-somi" },
  { id: "cat-nu", name: "Thời trang nữ", parentId: null },
];

const MOVING_NODE: CategoryNode = {
  id: "cat-somi",
  name: "Áo sơ mi",
  parentId: "cat-nam",
  depth: 1,
  childrenCount: 1,
  directProductCount: 0,
  totalProductCount: 0,
  hasChildren: true,
};

describe("MoveCategoryDialog Component", () => {
  it("renders move dialog and excludes current category and its descendants", () => {
    render(
      <MoveCategoryDialog
        isOpen={true}
        onClose={vi.fn()}
        category={MOVING_NODE}
        categories={MOCK_CATEGORIES}
        onSubmit={vi.fn()}
      />
    );

    expect(screen.getByText(/Di chuyển “Áo sơ mi”/i)).toBeInTheDocument();

    const parentSelect = screen.getByLabelText(/Danh mục cha mới/i);
    // Should contain Root option, "Thời trang nam", "Thời trang nữ"
    expect(parentSelect).toBeInTheDocument();

    const options = Array.from(parentSelect.querySelectorAll("option")).map((o) => o.value);
    expect(options).toContain(""); // Root
    expect(options).toContain("cat-nam");
    expect(options).toContain("cat-nu");

    // Must NOT contain cat-somi (self) or cat-oxford (descendant)
    expect(options).not.toContain("cat-somi");
    expect(options).not.toContain("cat-oxford");
  });

  it("submits the chosen new parent category", async () => {
    const handleSubmit = vi.fn();

    render(
      <MoveCategoryDialog
        isOpen={true}
        onClose={vi.fn()}
        category={MOVING_NODE}
        categories={MOCK_CATEGORIES}
        onSubmit={handleSubmit}
      />
    );

    fireEvent.change(screen.getByLabelText(/Danh mục cha mới/i), {
      target: { value: "cat-nu" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Di chuyển" }));

    await waitFor(() => {
      expect(handleSubmit).toHaveBeenCalledWith("cat-somi", "cat-nu");
    });
  });
});
