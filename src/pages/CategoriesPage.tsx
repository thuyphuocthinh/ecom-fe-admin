import { useState, lazy, Suspense } from "react";
import { toast } from "sonner";
import { Icon } from "@/components/common/Icon";
import { Button, ConfirmDialog } from "@/components/ui";
import {
  CategoryTreeList,
  canDeleteCategory,
  useCategoriesTreeQuery,
  useCategoriesListQuery,
  useCategoryMutations,
  type CategoryNode,
} from "@/features/categories";

const CategoryDialog = lazy(() =>
  import("@/features/categories/components/CategoryDialog").then((m) => ({
    default: m.CategoryDialog,
  }))
);

const MoveCategoryDialog = lazy(() =>
  import("@/features/categories/components/MoveCategoryDialog").then((m) => ({
    default: m.MoveCategoryDialog,
  }))
);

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
  const [categoryToDelete, setCategoryToDelete] = useState<CategoryNode | null>(null);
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
      } else {
        await createCategory({ name: data.name, parentId: data.parentId });
      }
      setIsCategoryDialogOpen(false);
    } catch {
      // Backend error is intercepted by api.onError (ToastHost)
    }
  };

  const handleMoveCategory = async (id: string, newParentId: string | null) => {
    try {
      await moveCategory({ id, newParentId });
      setIsMoveDialogOpen(false);
    } catch {
      // Backend error is intercepted by api.onError (ToastHost)
    }
  };

  const handleDeleteCategory = (node: CategoryNode) => {
    const check = canDeleteCategory(node);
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

    setCategoryToDelete(node);
  };

  const handleConfirmDeleteCategory = async () => {
    if (!categoryToDelete) return;
    try {
      await deleteCategory(categoryToDelete.id);
      setCategoryToDelete(null);
    } catch {
      // Backend error is intercepted by api.onError (ToastHost)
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
      {isCategoryDialogOpen && (
        <Suspense fallback={null}>
          <CategoryDialog
            isOpen={isCategoryDialogOpen}
            onClose={() => setIsCategoryDialogOpen(false)}
            editingCategory={editingCategory}
            initialParentId={initialParentId}
            categories={flatCategories}
            onSubmit={handleSaveCategory}
            isSubmitting={isMutationPending}
          />
        </Suspense>
      )}

      {/* Move Category Modal Dialog */}
      {isMoveDialogOpen && (
        <Suspense fallback={null}>
          <MoveCategoryDialog
            isOpen={isMoveDialogOpen}
            onClose={() => setIsMoveDialogOpen(false)}
            category={movingCategory}
            categories={flatCategories}
            onSubmit={handleMoveCategory}
            isSubmitting={isMutationPending}
          />
        </Suspense>
      )}

      {/* Delete Category Confirmation Dialog */}
      <ConfirmDialog
        isOpen={Boolean(categoryToDelete)}
        onClose={() => setCategoryToDelete(null)}
        onConfirm={handleConfirmDeleteCategory}
        variant="delete"
        title="Xác nhận xóa danh mục?"
        confirmText="Xác nhận xóa"
        isLoading={isMutationPending}
        description={
          categoryToDelete ? (
            <>
              Bạn có chắc chắn muốn xóa danh mục{" "}
              <strong className="text-[var(--fg)]">“{categoryToDelete.name}”</strong>? Thao
              tác này không thể hoàn tác.
            </>
          ) : undefined
        }
      />
    </div>
  );
}
