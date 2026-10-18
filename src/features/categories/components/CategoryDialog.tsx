import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Icon } from "@/components/common/Icon";
import { Button, Input, Select } from "@/components/ui";
import { categoryFormSchema, type CategoryFormValues } from "../schemas/category.schema";
import type { Category, CategoryNode } from "../types/category.types";

export interface CategoryDialogProps {
  isOpen: boolean;
  onClose: () => void;
  editingCategory?: CategoryNode | null;
  initialParentId?: string | null;
  categories: Category[];
  onSubmit: (data: { id?: string; name: string; parentId?: string | null }) => Promise<void> | void;
  isSubmitting?: boolean;
}

export function CategoryDialog({
  isOpen,
  onClose,
  editingCategory,
  initialParentId,
  categories,
  onSubmit,
  isSubmitting = false,
}: CategoryDialogProps) {
  const {
    register,
    handleSubmit,
    reset,
    setFocus,
    formState: { errors },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categoryFormSchema),
    mode: "onTouched",
    defaultValues: {
      name: "",
      parentId: "",
    },
  });

  useEffect(() => {
    if (isOpen) {
      reset({
        name: editingCategory?.name || "",
        parentId: editingCategory?.parentId || initialParentId || "",
      });
      const timer = setTimeout(() => setFocus("name"), 50);
      return () => clearTimeout(timer);
    }
  }, [isOpen, editingCategory, initialParentId, reset, setFocus]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const onFormSubmit = async (data: CategoryFormValues) => {
    try {
      await onSubmit({
        id: editingCategory?.id,
        name: data.name,
        parentId: editingCategory ? undefined : data.parentId || null,
      });
      onClose();
    } catch {
      // Backend error is intercepted by api.onError (ToastHost)
    }
  };

  const title = editingCategory
    ? "Đổi tên danh mục"
    : initialParentId
    ? "Thêm danh mục con"
    : "Thêm danh mục";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="categoryDialogTitle"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[420px] bg-[var(--surface)] text-[var(--fg)] border border-[var(--line)] rounded-[10px] shadow-xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 h-12 shrink-0 flex items-center justify-between border-b border-[var(--line)]">
          <h2 id="categoryDialogTitle" className="text-sm font-semibold text-[var(--fg)]">
            {title}
          </h2>
          <Button
            type="button"
            variant="icon"
            size="sm"
            onClick={onClose}
            aria-label="Đóng"
            className="-mr-1 text-[var(--muted)] hover:text-[var(--fg)]"
          >
            <Icon name="x" size={16} />
          </Button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit(onFormSubmit)} noValidate className="flex flex-col min-h-0 flex-1">
          <div className="p-4 space-y-4">
            <Input
              id="fCategoryName"
              label="Tên danh mục"
              required
              placeholder="Ví dụ: Giày thể thao"
              error={errors.name?.message}
              {...register("name")}
            />

            {/* Parent Category selector - hidden when renaming */}
            {!editingCategory && (
              <Select
                id="fCategoryParent"
                label="Danh mục cha"
                {...register("parentId")}
              >
                <option value="">Không có (danh mục gốc)</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.parentId ? `  ↳ ${c.name}` : c.name}
                  </option>
                ))}
              </Select>
            )}
          </div>

          {/* Footer */}
          <div className="px-4 py-2.5 shrink-0 border-t border-[var(--line)] flex justify-end gap-2 bg-[var(--surface)]">
            <Button
              type="button"
              variant="secondary"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Hủy
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Đang lưu…" : "Lưu danh mục"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
