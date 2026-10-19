import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Icon } from "@/components/common/Icon";
import { Button, Input, Select, Textarea } from "@/components/ui";
import { productFormSchema, type ProductFormValues } from "../schemas/product.schema";
import { SkuAttributesEditor } from "./SkuAttributesEditor";
import type { CategoryOption, Product, ProductFormData } from "../types/product.types";

export interface ProductDialogProps {
  isOpen: boolean;
  onClose: () => void;
  product?: Product | null;
  categories: CategoryOption[];
  onSubmit: (data: ProductFormData) => Promise<void> | void;
  isSubmitting?: boolean;
}

export function ProductDialog({
  isOpen,
  onClose,
  product,
  categories,
  onSubmit,
  isSubmitting = false,
}: ProductDialogProps) {
  const {
    register,
    handleSubmit,
    reset,
    setFocus,
    control,
    formState: { errors },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    mode: "onTouched",
    defaultValues: {
      name: "",
      categoryId: "",
      thumbnail: "",
      description: "",
      skuCode: "",
      price: undefined,
      compareAtPrice: undefined,
      attributes: [],
      totalStock: undefined,
    },
  });

  useEffect(() => {
    if (isOpen) {
      if (product) {
        reset({
          name: product.name,
          categoryId: product.categoryId,
          thumbnail: product.thumbnail || "",
          description: product.description || "",
          skuCode: "",
          price: undefined,
          compareAtPrice: undefined,
          attributes: [],
          totalStock: undefined,
        });
      } else {
        reset({
          name: "",
          categoryId: categories[0]?.id || "",
          thumbnail: "",
          description: "",
          skuCode: "",
          price: undefined,
          compareAtPrice: undefined,
          attributes: [],
          totalStock: undefined,
        });
      }
      const timer = setTimeout(() => setFocus("name"), 50);
      return () => clearTimeout(timer);
    }
  }, [isOpen, product, categories, reset, setFocus]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const onFormSubmit = async (data: ProductFormValues) => {
    const payload: ProductFormData = {
      name: data.name.trim(),
      categoryId: data.categoryId,
      thumbnail: data.thumbnail?.trim() || undefined,
      description: data.description?.trim() || undefined,
    };

    const hasPrice = typeof data.price === "number" && !Number.isNaN(data.price);
    const hasCompare = typeof data.compareAtPrice === "number" && !Number.isNaN(data.compareAtPrice);
    const hasStock = typeof data.totalStock === "number" && !Number.isNaN(data.totalStock);

    if (!product && data.skuCode && hasPrice) {
      payload.skuCode = data.skuCode.trim().toUpperCase();
      payload.price = data.price;
      payload.compareAtPrice = hasCompare ? data.compareAtPrice : undefined;
      payload.attributes = data.attributes;
      payload.totalStock = hasStock ? data.totalStock : 0;
    }

    await onSubmit(payload);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="productDialogTitle"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[560px] max-h-[calc(100dvh-2rem)] bg-[var(--surface)] text-[var(--fg)] border border-[var(--line)] rounded-[10px] shadow-xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 h-12 shrink-0 flex items-center justify-between border-b border-[var(--line)]">
          <h2 id="productDialogTitle" className="text-sm font-semibold">
            {product ? "Sửa sản phẩm" : "Thêm sản phẩm"}
          </h2>
          <Button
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
          <div className="p-4 space-y-4 overflow-y-auto flex-1">
            {/* Product Name */}
            <Input
              id="fProductName"
              label="Tên sản phẩm"
              required
              placeholder="Ví dụ: Áo sơ mi Oxford"
              error={errors.name?.message}
              {...register("name")}
            />

            {/* Category & Thumbnail Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Select
                id="fProductCategory"
                label="Danh mục"
                required
                error={errors.categoryId?.message}
                {...register("categoryId")}
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.parentId ? `— ${c.name}` : c.name}
                  </option>
                ))}
              </Select>

              <Input
                id="fProductThumb"
                type="url"
                label="Ảnh đại diện (đường dẫn)"
                placeholder="https://…"
                error={errors.thumbnail?.message}
                {...register("thumbnail")}
              />
            </div>

            {/* Description */}
            <Textarea
              id="fProductDesc"
              label="Mô tả"
              rows={3}
              placeholder="Chất liệu, kiểu dáng, hướng dẫn bảo quản…"
              error={errors.description?.message}
              {...register("description")}
            />

            {/* First SKU Fieldset (Only when creating a new product) */}
            {!product && (
              <fieldset className="border-t border-[var(--line)] pt-4">
                <legend className="text-[13px] font-semibold pr-2 text-[var(--fg)]">
                  Biến thể đầu tiên
                </legend>
                <p className="text-xs text-[var(--muted)] !mt-0 mb-3">
                  Cần ít nhất một biến thể có giá thì mới đăng bán được.
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <Input
                    id="fSkuCode"
                    label="Mã SKU"
                    placeholder="AO-OXF-M"
                    className="font-mono"
                    containerClassName="col-span-2 sm:col-span-1"
                    error={errors.skuCode?.message}
                    {...register("skuCode")}
                  />

                  <Input
                    id="fSkuPrice"
                    type="number"
                    min="1"
                    label="Giá bán (₫)"
                    placeholder="350000"
                    className="tabular-nums"
                    error={errors.price?.message}
                    {...register("price", { valueAsNumber: true })}
                  />

                  <Input
                    id="fSkuCompare"
                    type="number"
                    min="1"
                    label="Giá gốc (₫)"
                    placeholder="450000"
                    className="tabular-nums"
                    error={errors.compareAtPrice?.message}
                    {...register("compareAtPrice", { valueAsNumber: true })}
                  />

                  <Input
                    id="fSkuStock"
                    type="number"
                    min="0"
                    label="Tồn kho ban đầu"
                    placeholder="0"
                    className="tabular-nums"
                    error={errors.totalStock?.message}
                    {...register("totalStock", { valueAsNumber: true })}
                  />
                </div>
                <div className="mt-3">
                  <Controller
                    control={control}
                    name="attributes"
                    render={({ field }) => (
                      <SkuAttributesEditor
                        idPrefix="fSku"
                        value={field.value}
                        onChange={field.onChange}
                        errors={errors.attributes}
                      />
                    )}
                  />
                </div>
              </fieldset>
            )}
          </div>

          {/* Footer Actions */}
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
              {isSubmitting ? "Đang lưu…" : "Lưu sản phẩm"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
