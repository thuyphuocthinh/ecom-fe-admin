import {
  useState,
  useEffect,
  type ComponentProps,
  type ReactNode,
  type SyntheticEvent,
} from "react";
import { Icon, type IconName } from "@/components/common/Icon";
import { cn } from "@/utils/cn";

export interface ImageProps extends Omit<ComponentProps<"img">, "src"> {
  src?: string | null;
  alt?: string;
  /** URL ảnh dự phòng nếu src chính bị lỗi 404 hoặc không tải được */
  fallbackSrc?: string;
  /** Node hiển thị tùy biến khi ảnh lỗi hoặc không có src */
  fallback?: ReactNode;
  /** Tên icon fallback chuẩn từ Icon dictionary khi không truyền custom fallback (mặc định 'products') */
  fallbackIcon?: IconName;
  /** Kích thước icon fallback (mặc định 16) */
  iconSize?: number;
  /** Cho phép chèn link rel="preload" vào document head để tải trước */
  preload?: boolean;
  /** Đặt ưu tiên tải cao nhất cho phần tử chính */
  priority?: boolean;
  /** Bật animation shimmer skeleton trong khi ảnh đang tải (mặc định true) */
  shimmer?: boolean;
}

/**
 * Image component cho Admin-FE:
 * Kế thừa kiến trúc từ `ecom-ui/packages/ui/src/Image.tsx`:
 * - Hỗ trợ fallback khi ảnh lỗi hoặc thiếu src, fallbackSrc dự phòng, preload vào head.
 * - Shimmer skeleton animation khi đang tải.
 * - Mặc định tải lười (`loading="lazy"`, `decoding="async"`).
 * - Tương thích 100% token biến CSS Enterprise (`var(--subtle)`, `var(--muted)`, `var(--line)`).
 * - Render fallback icon chuẩn mực qua `<Icon />` theo quy tắc CLAUDE.md.
 */
export function Image({
  src,
  alt = "",
  fallbackSrc,
  fallback,
  fallbackIcon = "products",
  iconSize = 16,
  preload = false,
  priority = false,
  shimmer = true,
  className,
  onLoad,
  onError,
  ...props
}: ImageProps) {
  const [currentSrc, setCurrentSrc] = useState<string | null>(src ?? null);
  const [hasError, setHasError] = useState(!src);
  const [isLoaded, setIsLoaded] = useState(false);
  const [attemptedFallbackSrc, setAttemptedFallbackSrc] = useState(false);

  useEffect(() => {
    setCurrentSrc(src ?? null);
    setHasError(!src);
    setAttemptedFallbackSrc(false);
    setIsLoaded(false);
  }, [src]);

  // Preload ảnh vào document.head nếu được yêu cầu
  useEffect(() => {
    if (!preload || !src || typeof document === "undefined") return;
    const link = document.createElement("link");
    link.setAttribute("rel", "preload");
    link.setAttribute("as", "image");
    link.setAttribute("href", src);
    document.head.appendChild(link);
    return () => {
      document.head.removeChild(link);
    };
  }, [preload, src]);

  const handleError = (e: SyntheticEvent<HTMLImageElement>) => {
    onError?.(e);
    if (fallbackSrc && !attemptedFallbackSrc) {
      setAttemptedFallbackSrc(true);
      setCurrentSrc(fallbackSrc);
    } else {
      setHasError(true);
    }
  };

  const handleLoad = (e: SyntheticEvent<HTMLImageElement>) => {
    setIsLoaded(true);
    setHasError(false);
    onLoad?.(e);
  };

  if (!currentSrc || hasError) {
    if (fallback) {
      return <>{fallback}</>;
    }

    return (
      <div
        role="img"
        aria-label={alt || "Ảnh không khả dụng"}
        className={cn(
          "w-full h-full bg-[var(--subtle)] text-[var(--muted)] flex items-center justify-center select-none overflow-hidden",
          className
        )}
      >
        <Icon
          name={fallbackIcon}
          size={iconSize}
          className="text-[var(--muted)]"
        />
      </div>
    );
  }

  return (
    <img
      loading={props.loading ?? (priority ? "eager" : "lazy")}
      decoding={props.decoding ?? (priority ? "sync" : "async")}
      fetchPriority={props.fetchPriority ?? (priority ? "high" : "auto")}
      src={currentSrc}
      alt={alt}
      className={cn(
        className,
        shimmer && !isLoaded && "animate-pulse bg-[var(--subtle)]"
      )}
      onError={handleError}
      onLoad={handleLoad}
      {...props}
    />
  );
}
