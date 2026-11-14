import { useState, useEffect } from "react";
import { Icon } from "@/components/common/Icon";
import { Image } from "./Image";
import { cn } from "@/utils/cn";

export interface ImagePreviewProps {
  src?: string;
  alt?: string;
  className?: string;
}

/**
 * ImagePreview component cho Form Dialog (ví dụ ProductDialog):
 * Hiển thị khung xem trước ảnh tức thì khi người dùng nhập/dán URL.
 * Sử dụng component `Image` để đồng bộ cơ chế load và fallback.
 */
export function ImagePreview({ src, alt = "Xem trước ảnh", className }: ImagePreviewProps) {
  const [hasError, setHasError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (src?.trim()) {
      setHasError(false);
      setIsLoading(true);
    } else {
      setHasError(false);
      setIsLoading(false);
    }
  }, [src]);

  const cleanSrc = src?.trim();

  return (
    <div
      className={cn(
        "relative rounded-md border border-[var(--line)] bg-[var(--subtle)]/40 p-2.5 flex items-center gap-3 text-xs",
        className
      )}
    >
      <div className="w-14 h-14 rounded-md border border-[var(--line)] bg-[var(--surface)] shrink-0 flex items-center justify-center overflow-hidden relative">
        {cleanSrc ? (
          <Image
            src={cleanSrc}
            alt={alt}
            iconSize={20}
            className="w-full h-full object-cover"
            onLoad={() => {
              setIsLoading(false);
              setHasError(false);
            }}
            onError={() => {
              setIsLoading(false);
              setHasError(true);
            }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-[var(--subtle)]">
            <Icon name="products" size={20} className="text-[var(--muted)]" />
          </div>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="font-medium text-[var(--fg)]">Xem trước ảnh đại diện</div>
        <div className="text-[11px] text-[var(--muted)] mt-0.5 truncate">
          {!cleanSrc && "Chưa nhập liên kết hình ảnh."}
          {cleanSrc && hasError && (
            <span className="text-[var(--bad)] flex items-center gap-1 font-medium">
              Không thể tải hình ảnh từ liên kết này.
            </span>
          )}
          {cleanSrc && !hasError && !isLoading && (
            <span className="text-[var(--ok)] font-medium">Hình ảnh hợp lệ và đã sẵn sàng hiển thị.</span>
          )}
          {cleanSrc && isLoading && <span>Đang kiểm tra liên kết hình ảnh...</span>}
        </div>
      </div>
    </div>
  );
}
