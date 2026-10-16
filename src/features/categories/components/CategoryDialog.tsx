import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/common/Icon";
import { Button } from "@/components/ui/Button";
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
  const [name, setName] = useState("");
  const [parentId, setParentId] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setErrorMsg(null);
      if (editingCategory) {
        setName(editingCategory.name);
        setParentId(editingCategory.parentId || "");
      } else {
        setName("");
        setParentId(initialParentId || "");
      }
      setTimeout(() => nameInputRef.current?.focus(), 50);
    }
  }, [isOpen, editingCategory, initialParentId]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const trimmed = name.trim();
    if (!trimmed) {
      setErrorMsg("Vui lòng nhập tên danh mục.");
      return;
    }

    try {
      await onSubmit({
        id: editingCategory?.id,
        name: trimmed,
        parentId: editingCategory ? undefined : parentId || null,
      });
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Có lỗi xảy ra khi lưu danh mục.";
      setErrorMsg(msg);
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
        <form onSubmit={handleSubmit} className="flex flex-col min-h-0 flex-1">
          <div className="p-4 space-y-4">
            {errorMsg && (
              <div className="p-2.5 rounded-md bg-[var(--bad-bg)] text-[var(--bad)] text-xs font-medium">
                {errorMsg}
              </div>
            )}

            <div>
              <label htmlFor="fCategoryName" className="block text-[13px] font-medium text-[var(--fg)] mb-1.5">
                Tên danh mục <span className="text-[var(--bad)]">*</span>
              </label>
              <input
                id="fCategoryName"
                ref={nameInputRef}
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ví dụ: Giày thể thao"
                className="w-full h-8 px-2.5 rounded-md border border-[var(--line-strong)] bg-[var(--surface)] text-[13px] text-[var(--fg)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]"
              />
            </div>

            {/* Parent Category selector - hidden when renaming */}
            {!editingCategory && (
              <div>
                <label htmlFor="fCategoryParent" className="block text-[13px] font-medium text-[var(--fg)] mb-1.5">
                  Danh mục cha
                </label>
                <select
                  id="fCategoryParent"
                  value={parentId}
                  onChange={(e) => setParentId(e.target.value)}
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
