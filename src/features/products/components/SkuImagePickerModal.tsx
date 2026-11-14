import { useState, useMemo } from "react";
import { Icon } from "@/components/common/Icon";
import { Button, Image, ImageUpload } from "@/components/ui";
import { productService } from "../services/product.service";
import type { Product, Sku } from "../types/product.types";

export interface SkuImagePickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product;
  sku: Sku | null;
  onSelectImage: (imageUrl: string | null) => Promise<void> | void;
  onUploadImage?: (file: File) => Promise<{ url: string }>;
  isSubmitting?: boolean;
}

export function SkuImagePickerModal({
  isOpen,
  onClose,
  product,
  sku,
  onSelectImage,
  onUploadImage,
  isSubmitting = false,
}: SkuImagePickerModalProps) {
  const [activeTab, setActiveTab] = useState<"gallery" | "upload">("gallery");

  // Collect all available product images without duplicates
  const galleryImages = useMemo(() => {
    const list: string[] = [];
    if (product.thumbnail) list.push(product.thumbnail);
    if (product.images) {
      for (const img of product.images) {
        if (!list.includes(img)) list.push(img);
      }
    }
    return list;
  }, [product.thumbnail, product.images]);

  if (!isOpen || !sku) return null;

  const uploadHandler =
    onUploadImage || ((file: File) => productService.uploadImage(file));

  const handleChooseImage = async (url: string | null) => {
    await onSelectImage(url);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="skuImagePickerTitle"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-[var(--surface)] text-[var(--fg)] border border-[var(--line)] rounded-xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 h-13 shrink-0 flex items-center justify-between border-b border-[var(--line)] bg-[var(--surface)]">
          <div className="flex items-center gap-2">
            <Icon name="sparkles" size={16} className="text-[var(--brand)]" />
            <div>
              <h3 id="skuImagePickerTitle" className="text-sm font-semibold tracking-tight">
                Chọn ảnh biến thể · <span className="font-mono">{sku.skuCode}</span>
              </h3>
            </div>
          </div>
          <Button
            variant="icon"
            size="sm"
            onClick={onClose}
            aria-label="Đóng"
            className="text-[var(--muted)] hover:text-[var(--fg)]"
          >
            <Icon name="x" size={16} />
          </Button>
        </div>

        {/* Tab Switcher */}
        <div className="px-5 pt-3 pb-0 flex border-b border-[var(--line)] gap-4 text-xs">
          <Button
            type="button"
            variant="ghost"
            onClick={() => setActiveTab("gallery")}
            className={`pb-2.5 rounded-none border-b-2 font-medium transition-colors !h-auto !px-0 ${
              activeTab === "gallery"
                ? "border-[var(--brand)] text-[var(--brand)]"
                : "border-transparent text-[var(--muted)] hover:text-[var(--fg)]"
            }`}
          >
            Thư viện sản phẩm ({galleryImages.length})
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={() => setActiveTab("upload")}
            className={`pb-2.5 rounded-none border-b-2 font-medium transition-colors !h-auto !px-0 ${
              activeTab === "upload"
                ? "border-[var(--brand)] text-[var(--brand)]"
                : "border-transparent text-[var(--muted)] hover:text-[var(--fg)]"
            }`}
          >
            Tải ảnh mới từ máy tính
          </Button>
        </div>

        {/* Tab Content */}
        <div className="p-5 overflow-y-auto max-h-[360px]">
          {activeTab === "gallery" ? (
            galleryImages.length === 0 ? (
              <div className="py-8 text-center text-xs text-[var(--muted)] space-y-2">
                <p>Sản phẩm này chưa có ảnh nào trong thư viện.</p>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setActiveTab("upload")}
                >
                  Chuyển sang Tải ảnh mới
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-4 gap-3">
                {galleryImages.map((url, idx) => {
                  const isSelected = sku.imageUrl === url;
                  return (
                    <Button
                      key={`${url}-${idx}`}
                      type="button"
                      variant="ghost"
                      onClick={() => handleChooseImage(url)}
                      disabled={isSubmitting}
                      className={`relative aspect-square rounded-lg border overflow-hidden p-0 transition-all ${
                        isSelected
                          ? "ring-2 ring-[var(--brand)] border-transparent"
                          : "border-[var(--line)] hover:border-[var(--brand)]"
                      }`}
                      aria-label={`Chọn ảnh ${idx + 1}`}
                    >
                      <Image
                        src={url}
                        alt={`Ảnh thư viện ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                      {isSelected && (
                        <div className="absolute top-1 right-1 w-5 h-5 rounded-full bg-[var(--brand)] text-white flex items-center justify-center shadow-xs">
                          <Icon name="check" size={12} />
                        </div>
                      )}
                    </Button>
                  );
                })}
              </div>
            )
          ) : (
            <div className="space-y-3">
              <p className="text-xs text-[var(--muted)]">
                Kéo thả hoặc tải lên ảnh đại diện riêng cho biến thể này:
              </p>
              <ImageUpload
                label=""
                value={sku.imageUrl || ""}
                onChange={(url) => url && handleChooseImage(url)}
                onUpload={uploadHandler}
                disabled={isSubmitting}
              />
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-[var(--line)] flex items-center justify-between bg-[var(--surface-subtle)]/50">
          {sku.imageUrl ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => handleChooseImage(null)}
              disabled={isSubmitting}
              className="text-xs text-[var(--bad)] hover:text-[var(--bad)] hover:bg-[var(--bad-bg)]"
            >
              <Icon name="trash" size={13} className="mr-1" />
              Gỡ ảnh biến thể
            </Button>
          ) : (
            <div />
          )}

          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Đóng
          </Button>
        </div>
      </div>
    </div>
  );
}
