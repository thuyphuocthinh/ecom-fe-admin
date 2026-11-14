import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Icon } from "@/components/common/Icon";
import { Button, Input, Select, Textarea, Image, ImageUpload } from "@/components/ui";
import { productFormSchema, type ProductFormValues } from "../schemas/product.schema";
import { SkuAttributesEditor } from "./SkuAttributesEditor";
import { productService } from "../services/product.service";
import type { CategoryOption, Product, ProductFormData } from "../types/product.types";

export interface ProductDialogProps {
  isOpen: boolean;
  onClose: () => void;
  product?: Product | null;
  categories: CategoryOption[];
  onSubmit: (data: ProductFormData) => Promise<void> | void;
  isSubmitting?: boolean;
  onUploadImage?: (file: File) => Promise<{ url: string }>;
}

export function ProductDialog({
  isOpen,
  onClose,
  product,
  categories,
  onSubmit,
  isSubmitting = false,
  onUploadImage,
}: ProductDialogProps) {
  const {
    register,
    handleSubmit,
    reset,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    mode: "onTouched",
    defaultValues: {
      name: "",
      categoryId: "",
      thumbnail: "",
      images: [],
      description: "",
      skuCode: "",
      price: undefined,
      compareAtPrice: undefined,
      firstSkuImageUrl: "",
      attributes: [],
      totalStock: undefined,
    },
  });

  const watchThumbnail = watch("thumbnail");
  const watchImages = watch("images") || [];

  const handleAddGalleryImage = (url: string) => {
    if (!url) return;
    const current = watch("images") || [];
    setValue("images", [...current, url], { shouldDirty: true, shouldValidate: true });
  };

  const handleRemoveGalleryImage = (indexToRemove: number) => {
    const current = watch("images") || [];
    setValue(
      "images",
      current.filter((_, idx) => idx !== indexToRemove),
      { shouldDirty: true, shouldValidate: true }
    );
  };

  const handleSetAsThumbnail = (url: string) => {
    if (!url) return;
    setValue("thumbnail", url, { shouldDirty: true, shouldValidate: true });
  };

  useEffect(() => {
    if (isOpen) {
      if (product) {
        reset({
          name: product.name,
          categoryId: product.categoryId,
          thumbnail: product.thumbnail || "",
          images: product.images || [],
          description: product.description || "",
          skuCode: "",
          price: undefined,
          compareAtPrice: undefined,
          firstSkuImageUrl: "",
          attributes: [],
          totalStock: undefined,
        });
      } else {
        reset({
          name: "",
          categoryId: categories[0]?.id || "",
          thumbnail: "",
          images: [],
          description: "",
          skuCode: "",
          price: undefined,
          compareAtPrice: undefined,
          firstSkuImageUrl: "",
          attributes: [],
          totalStock: undefined,
        });
      }
    }
  }, [isOpen, product, categories, reset]);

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
      images: data.images && data.images.length > 0 ? data.images : undefined,
      description: data.description?.trim() || undefined,
    };

    const hasPrice = typeof data.price === "number" && !Number.isNaN(data.price);
    const hasCompare = typeof data.compareAtPrice === "number" && !Number.isNaN(data.compareAtPrice);
    const hasStock = typeof data.totalStock === "number" && !Number.isNaN(data.totalStock);

    if (!product && data.skuCode && hasPrice) {
      payload.skuCode = data.skuCode.trim().toUpperCase();
      payload.price = data.price;
      payload.compareAtPrice = hasCompare ? data.compareAtPrice : undefined;
      payload.firstSkuImageUrl = data.firstSkuImageUrl?.trim() || undefined;
      payload.attributes = data.attributes;
      payload.totalStock = hasStock ? data.totalStock : 0;
    }

    await onSubmit(payload);
  };

  const uploadHandler = onUploadImage || ((file: File) => productService.uploadImage(file));

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="productDialogTitle"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[calc(100dvh-2rem)] bg-[var(--surface)] text-[var(--fg)] border border-[var(--line)] rounded-xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 h-14 shrink-0 flex items-center justify-between border-b border-[var(--line)] bg-[var(--surface)]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[var(--subtle)] flex items-center justify-center text-[var(--fg)] border border-[var(--line)]">
              <Icon name="products" size={16} />
            </div>
            <div>
              <h2 id="productDialogTitle" className="text-sm font-semibold tracking-tight text-[var(--fg)]">
                {product ? "Sửa sản phẩm" : "Thêm sản phẩm"}
              </h2>
              <p className="text-[11px] text-[var(--muted)]">
                {product ? `Mã định danh: ${product.id}` : "Tạo mới sản phẩm và thiết lập biến thể ban đầu"}
              </p>
            </div>
          </div>
          <Button
            variant="icon"
            size="sm"
            onClick={onClose}
            aria-label="Đóng"
            className="text-[var(--muted)] hover:text-[var(--fg)] hover:bg-[var(--subtle)]"
          >
            <Icon name="x" size={16} />
          </Button>
        </div>

        {/* Form Body - Two-Column Layout */}
        <form onSubmit={handleSubmit(onFormSubmit)} noValidate className="flex flex-col min-h-0 flex-1">
          <div className="p-5 overflow-y-auto flex-1 grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left Column (60% on desktop) - General Info & Variant */}
            <div className="lg:col-span-7 flex flex-col gap-5">
              {/* Card 1: General Info */}
              <div className="p-4 rounded-lg border border-[var(--line)] bg-[var(--surface)]/50 space-y-3.5">
                <div className="flex items-center gap-2 pb-1 border-b border-[var(--line)]">
                  <Icon name="pencil" size={14} className="text-[var(--muted)]" />
                  <span className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                    Thông tin cơ bản
                  </span>
                </div>

                {/* Product Name */}
                <Input
                  id="fProductName"
                  label="Tên sản phẩm"
                  required
                  placeholder="Ví dụ: Áo sơ mi Oxford kẻ sọc"
                  error={errors.name?.message}
                  {...register("name")}
                />

                {/* Category */}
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

                {/* Description */}
                <Textarea
                  id="fProductDesc"
                  label="Mô tả"
                  rows={3}
                  placeholder="Chất liệu vải, phom dáng, hướng dẫn bảo quản…"
                  error={errors.description?.message}
                  {...register("description")}
                />
              </div>

              {/* Card 2: First SKU Fieldset (Only when creating a new product) */}
              {!product && (
                <fieldset className="p-4 rounded-lg border border-[var(--line)] bg-[var(--surface)]/50 space-y-3.5">
                  <div className="flex items-center justify-between pb-1 border-b border-[var(--line)]">
                    <div className="flex items-center gap-2">
                      <Icon name="inventory" size={14} className="text-[var(--muted)]" />
                      <legend className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                        Biến thể đầu tiên
                      </legend>
                    </div>
                    <span className="text-[11px] text-[var(--muted)]">
                      Bắt buộc có giá để đăng bán
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <Input
                      id="fSkuCode"
                      label="Mã SKU"
                      placeholder="AO-OXF-M"
                      className="font-mono uppercase"
                      containerClassName="col-span-2"
                      error={errors.skuCode?.message}
                      {...register("skuCode")}
                    />

                    <Input
                      id="fSkuPrice"
                      type="number"
                      min="1"
                      label="Giá bán (₫)"
                      placeholder="350000"
                      className="tabular-nums font-semibold"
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
                      containerClassName="col-span-2"
                      error={errors.totalStock?.message}
                      {...register("totalStock", { valueAsNumber: true })}
                    />
                  </div>

                  {/* First SKU Image Upload */}
                  <Controller
                    control={control}
                    name="firstSkuImageUrl"
                    render={({ field }) => (
                      <ImageUpload
                        label="Ảnh biến thể (tùy chọn)"
                        value={field.value}
                        onChange={field.onChange}
                        onUpload={uploadHandler}
                        disabled={isSubmitting}
                      />
                    )}
                  />

                  {/* SKU Attributes Editor */}
                  <div>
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

            {/* Right Column (40% on desktop) - Media Studio */}
            <div className="lg:col-span-5 flex flex-col gap-5">
              <div className="p-4 rounded-lg border border-[var(--line)] bg-[var(--surface)]/50 space-y-4">
                <div className="flex items-center gap-2 pb-1 border-b border-[var(--line)]">
                  <Icon name="sparkles" size={14} className="text-[var(--muted)]" />
                  <span className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                    Media Studio
                  </span>
                </div>

                {/* Primary Thumbnail */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-[var(--fg)]">
                      Ảnh đại diện (Thumbnail)
                    </span>
                    {watchThumbnail && (
                      <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-[var(--brand)]/10 text-[var(--brand)]">
                        Đã chọn
                      </span>
                    )}
                  </div>
                  <Controller
                    control={control}
                    name="thumbnail"
                    render={({ field }) => (
                      <ImageUpload
                        label=""
                        value={field.value}
                        onChange={field.onChange}
                        onUpload={uploadHandler}
                        disabled={isSubmitting}
                      />
                    )}
                  />
                </div>

                {/* Gallery Images */}
                <div className="space-y-2 pt-2 border-t border-[var(--line)]">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-medium text-[var(--fg)]">
                      Thư viện ảnh sản phẩm {watchImages.length > 0 ? `(${watchImages.length})` : ""}
                    </label>
                    <span className="text-[11px] text-[var(--muted)]">
                      Tối đa 10 ảnh
                    </span>
                  </div>

                  {watchImages.length > 0 && (
                    <div className="grid grid-cols-3 gap-2.5">
                      {watchImages.map((url, idx) => {
                        const isMainThumbnail = watchThumbnail === url;
                        return (
                          <div
                            key={`${url}-${idx}`}
                            className="relative group aspect-square rounded-lg border border-[var(--line)] overflow-hidden bg-[var(--subtle)] flex items-center justify-center shadow-xs"
                          >
                            <Image
                              src={url}
                              alt={`Gallery ${idx + 1}`}
                              className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
                            />
                            {isMainThumbnail && (
                              <div className="absolute top-1 left-1 px-1 py-0.5 rounded bg-black/75 text-[9px] font-bold text-white uppercase tracking-wider backdrop-blur-xs">
                                Ảnh chính
                              </div>
                            )}

                            {/* Action overlay on hover */}
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5 p-1">
                              {!isMainThumbnail && (
                                <Button
                                  type="button"
                                  variant="icon"
                                  size="sm"
                                  onClick={() => handleSetAsThumbnail(url)}
                                  className="!w-7 !h-7 bg-white text-black hover:bg-[var(--brand)] hover:text-white rounded-md p-0 shadow-md transition-colors"
                                  title="Đặt làm ảnh đại diện"
                                  aria-label={`Đặt ảnh ${idx + 1} làm đại diện`}
                                >
                                  <Icon name="check" size={13} />
                                </Button>
                              )}
                              <Button
                                type="button"
                                variant="icon"
                                size="sm"
                                onClick={() => handleRemoveGalleryImage(idx)}
                                className="!w-7 !h-7 bg-white text-black hover:bg-[var(--bad)] hover:text-white rounded-md p-0 shadow-md transition-colors"
                                title="Xóa ảnh khỏi thư viện"
                                aria-label={`Xóa ảnh gallery ${idx + 1}`}
                              >
                                <Icon name="trash" size={13} />
                              </Button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Add Gallery Image Dropzone */}
                  <div className="pt-1">
                    <ImageUpload
                      compact
                      label=""
                      onUpload={uploadHandler}
                      onChange={(url) => url && handleAddGalleryImage(url)}
                      disabled={isSubmitting}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="px-5 py-3 shrink-0 border-t border-[var(--line)] flex items-center justify-between bg-[var(--surface)]">
            <span className="text-[11px] text-[var(--muted)]">
              * Vui lòng điền đủ các thông tin bắt buộc
            </span>
            <div className="flex items-center gap-2">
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
          </div>
        </form>
      </div>
    </div>
  );
}
