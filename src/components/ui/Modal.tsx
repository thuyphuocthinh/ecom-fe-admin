import { useEffect, useId, type ReactNode } from "react";
import { Icon } from "@/components/common/Icon";
import { Button } from "./Button";
import { cn } from "@/utils/cn";

export type ModalSize = "sm" | "md" | "lg" | "xl" | "full";

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: ReactNode;
  subtitle?: ReactNode;
  badge?: ReactNode;
  size?: ModalSize;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
  bodyClassName?: string;
}

const MODAL_SIZE_CLASSES: Record<ModalSize, string> = {
  sm: "max-w-[400px]",
  md: "max-w-[480px]",
  lg: "max-w-[560px]",
  xl: "max-w-[680px]",
  full: "max-w-[95vw] h-[90vh]",
};

/**
 * Enterprise Modal Primitive:
 * - Hộp thoại trung tâm với backdrop mờ (backdrop-blur-xs)
 * - Tự động bắt phím Escape và click backdrop để đóng an toàn
 * - Khóa cuộn trang nền khi mở
 * - Layout 3 phần chuẩn Enterprise: Header, Body cuộn, Footer thao tác cố định
 * - Dùng 100% UI Primitives, tuyệt đối không dùng thẻ HTML thuần
 */
export function Modal({
  isOpen,
  onClose,
  title,
  subtitle,
  badge,
  size = "md",
  children,
  footer,
  className,
  bodyClassName,
}: ModalProps) {
  const generatedId = useId();
  const titleId = `modal-title-${generatedId}`;

  // Escape key handler & scroll lock
  useEffect(() => {
    if (!isOpen) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? titleId : undefined}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className={cn(
          "w-full bg-[var(--surface)] text-[var(--fg)] border border-[var(--line)] rounded-xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-150 max-h-[90vh]",
          MODAL_SIZE_CLASSES[size],
          className
        )}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        {title && (
          <div className="px-5 py-3.5 shrink-0 flex items-center justify-between border-b border-[var(--line)] bg-[var(--surface)]">
            <div className="flex items-center gap-2.5 min-w-0 pr-2">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h2 id={titleId} className="text-sm font-semibold truncate text-[var(--fg)]">
                    {title}
                  </h2>
                  {badge}
                </div>
                {subtitle && (
                  <p className="text-[11px] text-[var(--muted)] mt-0.5 truncate">
                    {subtitle}
                  </p>
                )}
              </div>
            </div>
            <Button
              type="button"
              variant="icon"
              size="sm"
              onClick={onClose}
              aria-label="Đóng hộp thoại"
              className="-mr-1 text-[var(--muted)] hover:text-[var(--fg)] cursor-pointer"
            >
              <Icon name="x" size={16} />
            </Button>
          </div>
        )}

        {/* Body Content */}
        <div className={cn("p-5 space-y-4 overflow-y-auto flex-1 text-xs", bodyClassName)}>
          {children}
        </div>

        {/* Footer Actions */}
        {footer && (
          <div className="px-5 py-3 shrink-0 border-t border-[var(--line)] flex justify-end items-center gap-2 bg-[var(--subtle)]/20">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

Modal.Header = function ModalHeader({
  title,
  subtitle,
  badge,
  onClose,
  className,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  badge?: ReactNode;
  onClose: () => void;
  className?: string;
}) {
  return (
    <div className={cn("px-5 py-3.5 shrink-0 flex items-center justify-between border-b border-[var(--line)] bg-[var(--surface)]", className)}>
      <div className="flex items-center gap-2.5 min-w-0 pr-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold truncate text-[var(--fg)]">{title}</h2>
            {badge}
          </div>
          {subtitle && <p className="text-[11px] text-[var(--muted)] mt-0.5 truncate">{subtitle}</p>}
        </div>
      </div>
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
  );
};

Modal.Body = function ModalBody({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("p-5 space-y-4 overflow-y-auto flex-1 text-xs", className)}>
      {children}
    </div>
  );
};

Modal.Footer = function ModalFooter({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("px-5 py-3 shrink-0 border-t border-[var(--line)] flex justify-end items-center gap-2 bg-[var(--subtle)]/20", className)}>
      {children}
    </div>
  );
};
