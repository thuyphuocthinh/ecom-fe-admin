import { useState } from "react";
import { toast } from "sonner";
import { Icon } from "@/components/common/Icon";
import { Button } from "@/components/ui/Button";
import {
  CategoryTreeList,
  CategoryDialog,
  MoveCategoryDialog,
  categoryService,
  useCategoriesTreeQuery,
  useCategoriesListQuery,
  useCategoryMutations,
  type CategoryNode,
} from "@/features/categories";

export function CategoriesPage() {
  const { data: nodes = [], isLoading } = useCategoriesTreeQuery();
  const { data: flatCategories = [] } = useCategoriesListQuery();

  const {
    createCategory,
    updateCategory,
    moveCategory,
    deleteCategory,
    isPending: isMutationPending,
  } = useCategoryMutations();

  // Dialog states
  const [isCategoryDialogOpen, setIsCategoryDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CategoryNode | null>(null);
  const [initialParentId, setInitialParentId] = useState<string | null>(null);

  const [isMoveDialogOpen, setIsMoveDialogOpen] = useState(false);
  const [movingCategory, setMovingCategory] = useState<CategoryNode | null>(null);

  const handleOpenCreateRoot = () => {
    setEditingCategory(null);
    setInitialParentId(null);
    setIsCategoryDialogOpen(true);
  };

  const handleOpenEdit = (node: CategoryNode) => {
    setEditingCategory(node);
    setInitialParentId(null);
    setIsCategoryDialogOpen(true);
  };

  const handleOpenAddSub = (parent: CategoryNode) => {
    setEditingCategory(null);
    setInitialParentId(parent.id);
    setIsCategoryDialogOpen(true);
  };

  const handleOpenMove = (node: CategoryNode) => {
    setMovingCategory(node);
    setIsMoveDialogOpen(true);
  };

  const handleSaveCategory = async (data: {
    id?: string;
    name: string;
    parentId?: string | null;
  }) => {
    try {
      if (data.id) {
        await updateCategory({ id: data.id, name: data.name });
        toast.success(`Đã đổi tên thành “${data.name}”`);
      } else {
        await createCategory({ name: data.name, parentId: data.parentId });
        toast.success(`Đã tạo danh mục “${data.name}”`);
      }
      setIsCategoryDialogOpen(false);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Thao tác thất bại.";
      toast.error(msg);
    }
  };

  const handleMoveCategory = async (id: string, newParentId: string | null) => {
    try {
      await moveCategory({ id, newParentId });
      toast.success("Đã di chuyển danh mục thành công.");
      setIsMoveDialogOpen(false);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Thao tác thất bại.";
      toast.error(msg);
    }
  };

  const handleDeleteCategory = async (node: CategoryNode) => {
    try {
      const check = categoryService.canDeleteCategory(node.id);
      if (!check.canDelete) {
        const parts = [
          check.productCount > 0 ? `${check.productCount} sản phẩm` : "",
          check.childCount > 0 ? `${check.childCount} danh mục con` : "",
        ].filter(Boolean);
        toast.error(
          `Không thể xóa “${check.name}” vì còn ${parts.join(" và ")}. Hãy chuyển chúng đi trước.`
        );
        return;
      }

      if (
        window.confirm(
          `Xóa danh mục “${node.name}”? Thao tác này không hoàn tác được.`
        )
      ) {
        await deleteCategory(node.id);
        toast.success(`Đã xóa danh mục “${node.name}”`);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Không thể xóa danh mục.";
      toast.error(msg);
    }
  };

  return (
    <div className="space-y-4">
      {/* Page Header */}
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div className="min-w-0">
          <h1 className="text-lg font-semibold tracking-tight text-[var(--fg)]">
            Danh mục
          </h1>
          <p className="text-[13px] text-[var(--muted)] mt-0.5">
            Cây danh mục sản phẩm.
          </p>
        </div>

        <Button
          type="button"
          variant="primary"
          size="sm"
          onClick={handleOpenCreateRoot}
          className="cursor-pointer"
        >
          <Icon name="plus" size={14} />
          <span>Thêm danh mục</span>
        </Button>
      </div>

      {/* Category Tree List */}
      <CategoryTreeList
        nodes={nodes}
        isLoading={isLoading}
        onEditCategory={handleOpenEdit}
        onAddSubCategory={handleOpenAddSub}
        onMoveCategory={handleOpenMove}
        onDeleteCategory={handleDeleteCategory}
      />

      {/* Category Add/Edit Modal Dialog */}
      <CategoryDialog
        isOpen={isCategoryDialogOpen}
        onClose={() => setIsCategoryDialogOpen(false)}
        editingCategory={editingCategory}
        initialParentId={initialParentId}
        categories={flatCategories}
        onSubmit={handleSaveCategory}
        isSubmitting={isMutationPending}
      />

      {/* Move Category Modal Dialog */}
      <MoveCategoryDialog
        isOpen={isMoveDialogOpen}
        onClose={() => setIsMoveDialogOpen(false)}
        category={movingCategory}
        categories={flatCategories}
        onSubmit={handleMoveCategory}
        isSubmitting={isMutationPending}
      />
    </div>
  );
}
