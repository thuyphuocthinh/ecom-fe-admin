import { useEffect, type ReactNode } from "react";
import { Icon, type IconName } from "@/components/common/Icon";
import { Button, type ButtonVariant } from "./Button";

export type ConfirmDialogVariant = "delete" | "danger" | "warning" | "info";

export interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  title: string;
  description?: ReactNode;
  variant?: ConfirmDialogVariant;
  confirmText?: string;
  cancelText?: string;
  isLoading?: boolean;
  icon?: IconName;
}

interface VariantConfig {
  icon: IconName;
  iconColor: string;
  iconBg: string;
  buttonVariant: ButtonVariant;
  defaultConfirmText: string;
}

const VARIANT_CONFIGS: Record<ConfirmDialogVariant, VariantConfig> = {
  delete: {
    icon: "trash",
    iconColor: "text-[var(--bad)]",
    iconBg: "bg-red-100 dark:bg-red-950/40",
    buttonVariant: "danger",
    defaultConfirmText: "Xác nhận xóa",
  },
  danger: {
    icon: "alert-triangle",
    iconColor: "text-[var(--bad)]",
    iconBg: "bg-red-100 dark:bg-red-950/40",
    buttonVariant: "danger",
    defaultConfirmText: "Xác nhận",
  },
  warning: {
    icon: "alert-triangle",
    iconColor: "text-[var(--warn)]",
    iconBg: "bg-amber-100 dark:bg-amber-950/40",
    buttonVariant: "primary",
    defaultConfirmText: "Xác nhận",
  },
  info: {
    icon: "info",
    iconColor: "text-[var(--accent)]",
    iconBg: "bg-blue-100 dark:bg-blue-950/40",
    buttonVariant: "primary",
    defaultConfirmText: "Đồng ý",
  },
};

export function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  variant = "delete",
  confirmText,
  cancelText = "Hủy bỏ",
  isLoading = false,
  icon,
}: ConfirmDialogProps) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isLoading) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isLoading, onClose]);

  if (!isOpen) return null;

  const config = VARIANT_CONFIGS[variant] || VARIANT_CONFIGS.delete;
  const activeIcon = icon || config.icon;
  const activeConfirmText = confirmText || config.defaultConfirmText;

  const handleBackdropClick = () => {
    if (!isLoading) {
      onClose();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={handleBackdropClick}
    >
      <div
        className="w-full max-w-[420px] bg-[var(--surface)] text-[var(--fg)] border border-[var(--line-strong)] rounded-xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Content Body */}
        <div className="p-5 space-y-3">
          <div className="flex items-start gap-3.5">
            <div
              className={`w-10 h-10 rounded-full ${config.iconBg} ${config.iconColor} flex items-center justify-center shrink-0`}
            >
              <Icon name={activeIcon} size={20} />
            </div>

            <div className="space-y-1.5 min-w-0 flex-1 pt-0.5">
              <h2
                id="confirm-dialog-title"
                className="text-sm font-semibold text-[var(--fg)] leading-snug"
              >
                {title}
              </h2>
              {description && (
                <div className="text-xs text-[var(--muted)] leading-relaxed">
                  {description}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-3 border-t border-[var(--line)] bg-[var(--subtle)]/40 flex items-center justify-end gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={onClose}
            disabled={isLoading}
            className="cursor-pointer text-xs"
          >
            {cancelText}
          </Button>
          <Button
            type="button"
            variant={config.buttonVariant}
            size="sm"
            loading={isLoading}
            disabled={isLoading}
            onClick={onConfirm}
            className="cursor-pointer text-xs"
          >
            {activeConfirmText}
          </Button>
        </div>
      </div>
    </div>
  );
}
