import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Icon } from "@/components/common/Icon";
import { Button, Select } from "@/components/ui";
import { moveCategorySchema, type MoveCategoryValues } from "../schemas/category.schema";
import { getDescendantIds } from "../utils/category-tree";
import type { Category, CategoryNode } from "../types/category.types";

export interface MoveCategoryDialogProps {
  isOpen: boolean;
  onClose: () => void;
  category: CategoryNode | null;
  categories: Category[];
  onSubmit: (id: string, newParentId: string | null) => Promise<void> | void;
  isSubmitting?: boolean;
}

export function MoveCategoryDialog({
  isOpen,
  onClose,
  category,
  categories,
  onSubmit,
  isSubmitting = false,
}: MoveCategoryDialogProps) {
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<MoveCategoryValues>({
    resolver: zodResolver(moveCategorySchema),
    mode: "onTouched",
    defaultValues: {
      parentId: "",
    },
  });

  useEffect(() => {
    if (isOpen && category) {
      reset({
        parentId: category.parentId || "",
      });
      setErrorMsg(null);
    }
  }, [isOpen, category, reset]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  // Exclude current category and all its descendants to prevent circular cycles
  const availableParents = useMemo(() => {
    if (!category) return categories;
    const excluded = new Set([
      category.id,
      ...getDescendantIds(category.id, categories),
    ]);
    return categories.filter((c) => !excluded.has(c.id));
  }, [category, categories]);

  if (!isOpen || !category) return null;

  const onFormSubmit = async (data: MoveCategoryValues) => {
    setErrorMsg(null);

    const targetParent = data.parentId || null;
    if (targetParent === category.parentId) {
      onClose();
      return;
    }

    try {
      await onSubmit(category.id, targetParent);
      onClose();
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Có lỗi xảy ra khi di chuyển danh mục.";
      setErrorMsg(msg);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="moveDialogTitle"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[420px] bg-[var(--surface)] text-[var(--fg)] border border-[var(--line)] rounded-[10px] shadow-xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 h-12 shrink-0 flex items-center justify-between border-b border-[var(--line)]">
          <h2 id="moveDialogTitle" className="text-sm font-semibold text-[var(--fg)]">
            Di chuyển “{category.name}”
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
          <div className="p-4 space-y-3">
            {errorMsg && (
              <div className="p-2.5 rounded-md bg-[var(--bad-bg)] text-[var(--bad)] text-xs font-medium">
                {errorMsg}
              </div>
            )}

            <Select
              id="moveParent"
              label="Danh mục cha mới"
              hint="Các danh mục con đi theo danh mục này."
              error={errors.parentId?.message}
              {...register("parentId")}
            >
              <option value="">Không có (danh mục gốc)</option>
              {availableParents.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.parentId ? `  ↳ ${c.name}` : c.name}
                </option>
              ))}
            </Select>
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
              {isSubmitting ? "Đang di chuyển…" : "Di chuyển"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
