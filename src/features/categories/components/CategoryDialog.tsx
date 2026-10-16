import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Icon } from "@/components/common/Icon";
import { Button } from "@/components/ui/Button";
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
      setTimeout(() => setFocus("name"), 50);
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
            <div>
              <label htmlFor="fCategoryName" className="block text-[13px] font-medium text-[var(--fg)] mb-1.5">
                Tên danh mục <span className="text-[var(--bad)]">*</span>
              </label>
              <input
                id="fCategoryName"
                {...register("name")}
                placeholder="Ví dụ: Giày thể thao"
                className={`w-full h-8 px-2.5 rounded-md border bg-[var(--surface)] text-[13px] text-[var(--fg)] placeholder:text-[var(--muted)] focus:outline-none focus:ring-1 ${
                  errors.name
                    ? "border-[var(--bad)] focus:border-[var(--bad)] focus:ring-[var(--bad)]"
                    : "border-[var(--line-strong)] focus:border-[var(--accent)] focus:ring-[var(--accent)]"
                }`}
              />
              {errors.name && (
                <p className="mt-1 text-xs text-[var(--bad)] font-medium">
                  {errors.name.message}
                </p>
              )}
            </div>

            {/* Parent Category selector - hidden when renaming */}
            {!editingCategory && (
              <div>
                <label htmlFor="fCategoryParent" className="block text-[13px] font-medium text-[var(--fg)] mb-1.5">
                  Danh mục cha
                </label>
                <select
                  id="fCategoryParent"
                  {...register("parentId")}
                  className="w-full h-8 px-2.5 rounded-md border border-[var(--line-strong)] bg-[var(--surface)] text-[13px] text-[var(--fg)] focus:outline-none focus:border-[var(--accent)] cursor-pointer pr-7"
                >
                  <option value="">Không có (danh mục gốc)</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.parentId ? `  ↳ ${c.name}` : c.name}
                    </option>
                  ))}
                </select>
              </div>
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
