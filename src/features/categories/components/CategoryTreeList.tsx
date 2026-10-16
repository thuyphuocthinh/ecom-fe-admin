import { useState, useMemo } from "react";
import { Link } from "react-router";
import { Icon } from "@/components/common/Icon";
import { Button } from "@/components/ui/Button";
import type { CategoryNode } from "../types/category.types";

export interface CategoryTreeListProps {
  nodes: CategoryNode[];
  isLoading?: boolean;
  onEditCategory: (node: CategoryNode) => void;
  onAddSubCategory: (parent: CategoryNode) => void;
  onMoveCategory: (node: CategoryNode) => void;
  onDeleteCategory: (node: CategoryNode) => void;
}

export function CategoryTreeList({
  nodes,
  isLoading = false,
  onEditCategory,
  onAddSubCategory,
  onMoveCategory,
  onDeleteCategory,
}: CategoryTreeListProps) {
  const [closedIds, setClosedIds] = useState<Set<string>>(new Set());
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

  // Map of node.id -> parentId for fast ancestor lookup
  const parentMap = useMemo(() => {
    const map = new Map<string, string | null>();
    nodes.forEach((n) => map.set(n.id, n.parentId));
    return map;
  }, [nodes]);

  // Determine which nodes are currently visible based on collapsed parents
  const visibleNodes = useMemo(() => {
    return nodes.filter((node) => {
      let currentParent = node.parentId;
      while (currentParent) {
        if (closedIds.has(currentParent)) {
          return false;
        }
        currentParent = parentMap.get(currentParent) ?? null;
      }
      return true;
    });
  }, [nodes, closedIds, parentMap]);

  const toggleNode = (id: string) => {
    setClosedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const expandAll = () => {
    setClosedIds(new Set());
  };

  const collapseAll = () => {
    const idsWithChildren = nodes
      .filter((n) => n.hasChildren)
      .map((n) => n.id);
    setClosedIds(new Set(idsWithChildren));
  };

  return (
    <div className="space-y-3">
      {/* Top summary & Expand/Collapse toolbar */}
      <div className="flex items-center justify-between text-[13px] text-[var(--muted)]">
        <span>{nodes.length} danh mục</span>
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={expandAll}
            className="cursor-pointer"
          >
            Mở rộng tất cả
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={collapseAll}
            className="cursor-pointer"
          >
            Thu gọn tất cả
          </Button>
        </div>
      </div>

      {/* Category Tree Container */}
      <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[var(--fg)] shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="py-12 text-center text-xs text-[var(--muted)]">
            Đang tải cây danh mục…
          </div>
        ) : nodes.length === 0 ? (
          <div className="py-12 text-center text-xs text-[var(--muted)]">
            Chưa có danh mục nào. Bắt đầu bằng nút “Thêm danh mục”.
          </div>
        ) : (
          <ul className="divide-y divide-[var(--line)]">
            {visibleNodes.map((node) => {
              const isOpen = !closedIds.has(node.id);
              const isMenuOpen = activeMenuId === node.id;

              return (
                <li
                  key={node.id}
                  className="flex items-center gap-2 pr-3 h-10 hover:bg-[var(--subtle)] transition-colors group relative"
                  style={{ paddingLeft: `${12 + node.depth * 22}px` }}
                >
                  {/* Chevron Toggle Button */}
                  {node.hasChildren ? (
                    <button
                      type="button"
                      onClick={() => toggleNode(node.id)}
                      aria-expanded={isOpen}
                      aria-label={`${isOpen ? "Thu gọn" : "Mở rộng"} ${node.name}`}
                      className="w-6 h-6 rounded flex items-center justify-center text-[var(--muted)] hover:text-[var(--fg)] hover:bg-[var(--subtle)] cursor-pointer shrink-0 transition-colors"
                    >
                      <Icon
                        name="chevron-right"
                        size={14}
                        className={`transition-transform motion-reduce:transition-none ${
                          isOpen ? "rotate-90" : ""
                        }`}
                      />
                    </button>
                  ) : (
                    <span className="w-6 shrink-0" aria-hidden="true" />
                  )}

                  {/* Folder / Tag Icon */}
                  <Icon
                    name={
                      node.hasChildren
                        ? isOpen
                          ? "folder-open"
                          : "folder"
                        : "tag"
                    }
                    size={16}
                    className="text-[var(--muted)] shrink-0"
                  />

                  {/* Category Name */}
                  <span className="text-[13px] font-medium text-[var(--fg)] truncate">
                    {node.name}
                  </span>

                  {/* Product & Children count stats */}
                  <span className="text-xs text-[var(--muted)] tabular-nums shrink-0 ml-1">
                    {node.hasChildren
                      ? `${node.totalProductCount} sản phẩm · ${node.childrenCount} danh mục con`
                      : `${node.directProductCount} sản phẩm`}
                  </span>

                  {/* Row Actions */}
                  <div className="ml-auto shrink-0 flex items-center gap-1.5">
                    <Link
                      to={`/products?category=${node.id}`}
                      className="hidden sm:inline-flex items-center h-7 px-2 text-xs rounded font-medium text-[var(--muted)] hover:text-[var(--fg)] hover:bg-[var(--subtle)] transition-colors"
                    >
                      Xem sản phẩm
                    </Link>

                    {/* Popover Action Menu */}
                    <div className="relative">
                      <Button
                        type="button"
                        variant="icon"
                        size="sm"
                        onClick={() =>
                          setActiveMenuId(isMenuOpen ? null : node.id)
                        }
                        aria-label={`Thao tác cho ${node.name}`}
                        className="!w-7 !h-7 text-[var(--muted)] hover:text-[var(--fg)]"
                      >
                        <Icon name="chevron-down" size={13} />
                      </Button>

                      {isMenuOpen && (
                        <>
                          <div
                            className="fixed inset-0 z-30"
                            onClick={() => setActiveMenuId(null)}
                          />
                          <div className="absolute right-0 top-full mt-1 w-44 rounded-lg border border-[var(--line-strong)] bg-[var(--surface)] shadow-xl p-1 z-40 text-left space-y-0.5">
                            <button
                              type="button"
                              onClick={() => {
                                setActiveMenuId(null);
                                onEditCategory(node);
                              }}
                              className="w-full text-left px-2.5 py-1.5 rounded-md text-xs hover:bg-[var(--subtle)] flex items-center gap-2 cursor-pointer"
                            >
                              <Icon name="pencil" size={13} className="text-[var(--muted)]" />
                              <span>Đổi tên</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setActiveMenuId(null);
                                onAddSubCategory(node);
                              }}
                              className="w-full text-left px-2.5 py-1.5 rounded-md text-xs hover:bg-[var(--subtle)] flex items-center gap-2 cursor-pointer"
                            >
                              <Icon name="plus" size={13} className="text-[var(--muted)]" />
                              <span>Thêm danh mục con</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setActiveMenuId(null);
                                onMoveCategory(node);
                              }}
                              className="w-full text-left px-2.5 py-1.5 rounded-md text-xs hover:bg-[var(--subtle)] flex items-center gap-2 cursor-pointer"
                            >
                              <Icon name="arrow-right" size={13} className="text-[var(--muted)]" />
                              <span>Di chuyển</span>
                            </button>

                            <div className="h-px bg-[var(--line)] my-1" />

                            <button
                              type="button"
                              onClick={() => {
                                setActiveMenuId(null);
                                onDeleteCategory(node);
                              }}
                              className="w-full text-left px-2.5 py-1.5 rounded-md text-xs hover:bg-[var(--bad-bg)] text-[var(--bad)] flex items-center gap-2 cursor-pointer"
                            >
                              <Icon name="trash" size={13} />
                              <span>Xóa</span>
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
