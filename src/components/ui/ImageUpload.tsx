import { useState, useRef, type DragEvent, type ChangeEvent } from "react";
import { Button } from "./Button";
import { Image } from "./Image";
import { ImageViewer } from "./ImageViewer";
import { Icon } from "@/components/common/Icon";
import {
  DEFAULT_IMAGE_MAX_BYTES,
  IMAGE_UPLOAD_ACCEPT,
  validateImageFile,
} from "@/hooks/useImageUpload";
import { productService } from "@/features/products/services/product.service";

export interface ImageUploadProps {
  value?: string | null;
  onChange?: (url: string | null) => void;
  onUpload?: (file: File) => Promise<{ url: string } | string>;
  disabled?: boolean;
  compact?: boolean;
  maxSizeBytes?: number; // Mặc định 5MB
  className?: string;
  label?: string;
  description?: string;
  error?: string;
  aspectRatio?: "square" | "video" | "auto";
}

const DEFAULT_MAX_BYTES = DEFAULT_IMAGE_MAX_BYTES;

export function ImageUpload({
  value,
  onChange,
  onUpload,
  disabled = false,
  compact = false,
  maxSizeBytes = DEFAULT_MAX_BYTES,
  className = "",
  label,
  description,
  error: customError,
  aspectRatio = "square",
}: ImageUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isViewerOpen, setIsViewerOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileProcess = async (file: File) => {
    setErrorMessage(null);

    const validationError = validateImageFile(file, {
      maxBytes: maxSizeBytes,
    });
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    try {
      setIsUploading(true);
      if (onUpload) {
        const res = await onUpload(file);
        const url = typeof res === "string" ? res : res.url;
        onChange?.(url);
      } else {
        const res = await productService.uploadImage(file);
        onChange?.(res.url);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Tải ảnh lên thất bại, vui lòng thử lại";
      setErrorMessage(msg);
    } finally {
      setIsUploading(false);
    }
  };

  const onDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled && !isUploading) setIsDragging(true);
  };

  const onDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (disabled || isUploading) return;

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      handleFileProcess(files[0]);
    }
  };

  const onFileInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileProcess(files[0]);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleOpenPicker = () => {
    if (!disabled && !isUploading) {
      fileInputRef.current?.click();
    }
  };

  const handleRemove = () => {
    setErrorMessage(null);
    onChange?.(null);
  };

  const displayedError = customError || errorMessage;

  if (compact) {
    return (
      <div className={`relative ${className}`}>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={onFileInputChange}
          disabled={disabled || isUploading}
        />
        <div
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
          onClick={handleOpenPicker}
          className={`w-16 h-16 rounded border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-colors ${
            isDragging
              ? "border-emerald-500 bg-emerald-50/50"
              : "border-[var(--line)] hover:border-[var(--fg)] bg-[var(--subtle)] text-[var(--muted)] hover:text-[var(--fg)]"
          } ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
          title="Thêm ảnh"
        >
          {isUploading ? (
            <span className="w-4 h-4 border-2 border-[var(--accent)] border-t-transparent rounded-full animate-spin" />
          ) : (
            <Icon name="plus" size={16} />
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
          {label}
        </span>
      )}

      {/* Input hidden chỉ dùng để bật native file selector */}
      <input
        ref={fileInputRef}
        type="file"
        accept={IMAGE_UPLOAD_ACCEPT}
        className="hidden"
        onChange={onFileInputChange}
        disabled={disabled || isUploading}
      />

      {value ? (
        // STATE 1: ĐÃ CÓ ẢNH PREVIEW
        <div className="relative group border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-slate-50 dark:bg-slate-900/50 p-2">
          <div
            className={`relative w-full ${
              aspectRatio === "square"
                ? "aspect-square"
                : aspectRatio === "video"
                  ? "aspect-video"
                  : "h-48"
            } rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-800 flex items-center justify-center`}
          >
            <Image
              src={value}
              alt={label || "Uploaded image"}
              className="w-full h-full object-contain"
            />

            {/* Overlay actions khi hover */}
            <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-wrap items-center justify-center gap-2 p-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setIsViewerOpen(true)}
              >
                <Icon name="image" size={14} />
                Xem
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={handleOpenPicker}
                disabled={disabled || isUploading}
              >
                <Icon name="pencil" size={14} />
                Thay ảnh
              </Button>
              <Button
                type="button"
                variant="danger"
                size="sm"
                onClick={handleRemove}
                disabled={disabled || isUploading}
              >
                <Icon name="trash" size={14} />
                Xóa
              </Button>
            </div>
          </div>
          <ImageViewer
            images={[{ src: value, alt: label || "Ảnh đã tải lên" }]}
            open={isViewerOpen}
            index={0}
            onIndexChange={() => {}}
            onClose={() => setIsViewerOpen(false)}
          />
        </div>
      ) : (
        // STATE 2: CHƯA CÓ ẢNH (DROPZONE)
        <div
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
          onClick={handleOpenPicker}
          className={`relative border-2 border-dashed rounded-xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-200 ${
            isDragging
              ? "border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/20"
              : "border-slate-300 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-600 bg-slate-50/50 dark:bg-slate-900/30"
          } ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
        >
          {isUploading ? (
            <div className="flex flex-col items-center gap-3 py-4">
              <span className="w-8 h-8 border-3 border-emerald-500 border-t-transparent rounded-full animate-spin" />
              <div className="flex flex-col gap-0.5">
                <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
                  Đang tải ảnh lên Cloudinary...
                </span>
                <span className="text-xs text-slate-500">Vui lòng đợi trong giây lát</span>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500">
                <Icon name="plus" size={20} />
              </div>
              <div className="flex flex-col gap-1">
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  <span className="text-emerald-600 dark:text-emerald-400 underline decoration-dotted">
                    Chọn ảnh từ máy tính
                  </span>{" "}
                  hoặc kéo thả vào đây
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  JPG, PNG hoặc WebP (tối đa {(maxSizeBytes / (1024 * 1024)).toFixed(0)}MB)
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {description && !displayedError && (
        <span className="text-xs text-slate-500 dark:text-slate-400">{description}</span>
      )}

      {displayedError && (
        <span className="text-xs text-rose-500 font-medium">{displayedError}</span>
      )}
    </div>
  );
}
