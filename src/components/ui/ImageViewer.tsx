import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Icon } from "@/components/common/Icon";
import { cn } from "@/utils/cn";

export interface ImageViewerImage {
  src: string;
  alt?: string;
}

export interface ImageViewerProps {
  images: ImageViewerImage[];
  open: boolean;
  index: number;
  onIndexChange: (index: number) => void;
  onClose: () => void;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 3;
const ZOOM_STEP = 0.5;

/**
 * Shared full-screen lightbox viewer for Admin UI.
 * Supports keyboard navigation (Escape, ArrowLeft, ArrowRight), zoom controls,
 * wheel/double-click zoom, and thumbnail strip when viewing multiple images.
 */
export function ImageViewer({
  images,
  open,
  index,
  onIndexChange,
  onClose,
}: ImageViewerProps) {
  const [zoom, setZoom] = useState(1);

  const safeIndex =
    images.length > 0 ? Math.min(Math.max(index, 0), images.length - 1) : 0;
  const current = images[safeIndex];
  const hasMultiple = images.length > 1;

  const goPrev = useCallback(() => {
    if (!hasMultiple) return;
    setZoom(1);
    onIndexChange((safeIndex - 1 + images.length) % images.length);
  }, [hasMultiple, images.length, onIndexChange, safeIndex]);

  const goNext = useCallback(() => {
    if (!hasMultiple) return;
    setZoom(1);
    onIndexChange((safeIndex + 1) % images.length);
  }, [hasMultiple, images.length, onIndexChange, safeIndex]);

  const zoomIn = useCallback(() => {
    setZoom((z) => Math.min(MAX_ZOOM, Number((z + ZOOM_STEP).toFixed(2))));
  }, []);

  const zoomOut = useCallback(() => {
    setZoom((z) => Math.max(MIN_ZOOM, Number((z - ZOOM_STEP).toFixed(2))));
  }, []);

  const resetZoom = useCallback(() => {
    setZoom(1);
  }, []);

  useEffect(() => {
    if (!open) return;
    setZoom(1);
  }, [open, safeIndex]);

  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        // Capture-phase stop prevents closing underlying Drawer/Modal
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        onClose();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goNext();
      } else if (e.key === "+" || e.key === "=") {
        e.preventDefault();
        zoomIn();
      } else if (e.key === "-") {
        e.preventDefault();
        zoomOut();
      } else if (e.key === "0") {
        e.preventDefault();
        resetZoom();
      }
    };

    window.addEventListener("keydown", handleKeyDown, { capture: true });
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown, { capture: true });
    };
  }, [goNext, goPrev, onClose, open, resetZoom, zoomIn, zoomOut]);

  if (!open || !current) return null;

  const content = (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={current.alt || "Xem ảnh"}
      className="fixed inset-0 z-[70] flex flex-col bg-black/85 backdrop-blur-xs select-none"
      onClick={onClose}
    >
      {/* Top toolbar */}
      <div
        className="flex items-center justify-between px-4 py-3 text-white shrink-0"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 min-w-0">
          {hasMultiple && (
            <span className="text-xs font-mono px-2 py-0.5 rounded bg-white/10 tabular-nums">
              {safeIndex + 1} / {images.length}
            </span>
          )}
          {current.alt && (
            <span className="text-xs text-white/80 truncate">{current.alt}</span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={zoomOut}
            disabled={zoom <= MIN_ZOOM}
            aria-label="Thu nhỏ"
            className="h-8 px-2.5 rounded-md bg-white/10 hover:bg-white/20 disabled:opacity-40 text-xs font-semibold cursor-pointer transition-colors"
          >
            −
          </button>
          <button
            type="button"
            onClick={resetZoom}
            aria-label="Đặt lại thu phóng"
            className="h-8 px-2.5 rounded-md bg-white/10 hover:bg-white/20 text-xs font-mono tabular-nums cursor-pointer transition-colors"
          >
            {Math.round(zoom * 100)}%
          </button>
          <button
            type="button"
            onClick={zoomIn}
            disabled={zoom >= MAX_ZOOM}
            aria-label="Phóng to"
            className="h-8 px-2.5 rounded-md bg-white/10 hover:bg-white/20 disabled:opacity-40 text-xs font-semibold cursor-pointer transition-colors"
          >
            +
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng xem ảnh"
            className="size-8 rounded-md bg-white/10 hover:bg-white/25 flex items-center justify-center cursor-pointer transition-colors ml-1"
          >
            <Icon name="x" size={16} />
          </button>
        </div>
      </div>

      {/* Main canvas */}
      <div
        className="relative flex-1 flex items-center justify-center overflow-auto px-12 py-4"
        onWheel={(e) => {
          if (e.deltaY < 0) zoomIn();
          else if (e.deltaY > 0) zoomOut();
        }}
      >
        {hasMultiple && (
          <button
            type="button"
            aria-label="Ảnh trước"
            onClick={(e) => {
              e.stopPropagation();
              goPrev();
            }}
            className="fixed left-4 top-1/2 -translate-y-1/2 size-10 rounded-full bg-white/15 hover:bg-white/30 text-white flex items-center justify-center cursor-pointer transition-colors z-10"
          >
            <Icon name="arrow-left" size={18} />
          </button>
        )}

        <img
          src={current.src}
          alt={current.alt || "Xem ảnh"}
          onClick={(e) => e.stopPropagation()}
          onDoubleClick={(e) => {
            e.stopPropagation();
            setZoom((z) => (z > 1 ? 1 : 2));
          }}
          style={{
            transform: `scale(${zoom})`,
            transformOrigin: "center center",
          }}
          className={cn(
            "max-h-[78vh] max-w-[88vw] object-contain rounded-lg shadow-2xl transition-transform duration-150",
            zoom > 1 ? "cursor-zoom-out" : "cursor-zoom-in",
          )}
          draggable={false}
        />

        {hasMultiple && (
          <button
            type="button"
            aria-label="Ảnh sau"
            onClick={(e) => {
              e.stopPropagation();
              goNext();
            }}
            className="fixed right-4 top-1/2 -translate-y-1/2 size-10 rounded-full bg-white/15 hover:bg-white/30 text-white flex items-center justify-center cursor-pointer transition-colors z-10"
          >
            <Icon name="arrow-right" size={18} />
          </button>
        )}
      </div>

      {/* Thumbnail strip */}
      {hasMultiple && (
        <div
          className="flex items-center justify-center gap-2 px-4 py-3 overflow-x-auto shrink-0"
          onClick={(e) => e.stopPropagation()}
        >
          {images.map((img, idx) => (
            <button
              key={`${img.src}-${idx}`}
              type="button"
              aria-label={`Chọn ảnh ${idx + 1}`}
              onClick={() => {
                setZoom(1);
                onIndexChange(idx);
              }}
              className={cn(
                "size-12 rounded-md overflow-hidden border-2 shrink-0 cursor-pointer transition-all p-0 bg-transparent",
                idx === safeIndex
                  ? "border-white opacity-100 scale-105"
                  : "border-transparent opacity-55 hover:opacity-90",
              )}
            >
              <img
                src={img.src}
                alt={img.alt || `Ảnh ${idx + 1}`}
                className="size-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );

  return createPortal(content, document.body);
}
