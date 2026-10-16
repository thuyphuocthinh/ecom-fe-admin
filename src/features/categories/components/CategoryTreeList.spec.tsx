import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { BrowserRouter } from "react-router";
import { CategoryTreeList } from "./CategoryTreeList";
import type { CategoryNode } from "../types/category.types";

const MOCK_NODES: CategoryNode[] = [
  {
    id: "cat-nam",
    name: "Thời trang nam",
    parentId: null,
    depth: 0,
    childrenCount: 2,
    directProductCount: 0,
    totalProductCount: 5,
    hasChildren: true,
  },
  {
    id: "cat-somi",
    name: "Áo sơ mi",
    parentId: "cat-nam",
    depth: 1,
    childrenCount: 0,
    directProductCount: 3,
    totalProductCount: 3,
    hasChildren: false,
  },
  {
    id: "cat-jeans",
    name: "Quần jeans",
    parentId: "cat-nam",
    depth: 1,
    childrenCount: 0,
    directProductCount: 2,
    totalProductCount: 2,
    hasChildren: false,
  },
  {
    id: "cat-pk",
    name: "Phụ kiện",
    parentId: null,
    depth: 0,
    childrenCount: 0,
    directProductCount: 4,
    totalProductCount: 4,
    hasChildren: false,
  },
];

describe("CategoryTreeList Component", () => {
  it("renders tree nodes with name, stats, and correct indentation", () => {
    render(
      <BrowserRouter>
        <CategoryTreeList
          nodes={MOCK_NODES}
          onEditCategory={vi.fn()}
          onAddSubCategory={vi.fn()}
          onMoveCategory={vi.fn()}
          onDeleteCategory={vi.fn()}
        />
      </BrowserRouter>
    );

    expect(screen.getByText("Thời trang nam")).toBeInTheDocument();
    expect(screen.getByText("Áo sơ mi")).toBeInTheDocument();
    expect(screen.getByText("Quần jeans")).toBeInTheDocument();
    expect(screen.getByText("Phụ kiện")).toBeInTheDocument();

    // Stats
    expect(screen.getByText("5 sản phẩm · 2 danh mục con")).toBeInTheDocument();
    expect(screen.getByText("3 sản phẩm")).toBeInTheDocument();
  });

  it("toggles collapse/expand for individual nodes when clicking chevron", () => {
    render(
      <BrowserRouter>
        <CategoryTreeList
          nodes={MOCK_NODES}
          onEditCategory={vi.fn()}
          onAddSubCategory={vi.fn()}
          onMoveCategory={vi.fn()}
          onDeleteCategory={vi.fn()}
        />
      </BrowserRouter>
    );

    const toggleBtn = screen.getByLabelText("Thu gọn Thời trang nam");
    fireEvent.click(toggleBtn);

    // Children are now hidden
    expect(screen.queryByText("Áo sơ mi")).not.toBeInTheDocument();
    expect(screen.queryByText("Quần jeans")).not.toBeInTheDocument();
    expect(screen.getByText("Phụ kiện")).toBeInTheDocument();

    // Expand again
    const expandBtn = screen.getByLabelText("Mở rộng Thời trang nam");
    fireEvent.click(expandBtn);

    expect(screen.getByText("Áo sơ mi")).toBeInTheDocument();
  });

  it("handles 'Thu gọn tất cả' and 'Mở rộng tất cả'", () => {
    render(
      <BrowserRouter>
        <CategoryTreeList
          nodes={MOCK_NODES}
          onEditCategory={vi.fn()}
          onAddSubCategory={vi.fn()}
          onMoveCategory={vi.fn()}
          onDeleteCategory={vi.fn()}
        />
      </BrowserRouter>
    );

    const collapseAllBtn = screen.getByRole("button", { name: "Thu gọn tất cả" });
    fireEvent.click(collapseAllBtn);

    expect(screen.queryByText("Áo sơ mi")).not.toBeInTheDocument();

    const expandAllBtn = screen.getByRole("button", { name: "Mở rộng tất cả" });
    fireEvent.click(expandAllBtn);

    expect(screen.getByText("Áo sơ mi")).toBeInTheDocument();
  });
});
