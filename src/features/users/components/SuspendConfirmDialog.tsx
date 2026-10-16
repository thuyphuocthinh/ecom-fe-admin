import { useEffect } from "react";
import { Icon } from "@/components/common/Icon";
import { Button } from "@/components/ui";

export interface SuspendConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void> | void;
  userEmail?: string;
  userName?: string;
  count?: number;
  isPending?: boolean;
}

export function SuspendConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  userEmail,
  userName,
  count,
  isPending = false,
}: SuspendConfirmDialogProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isBulk = typeof count === "number" && count > 1;
  const title = isBulk
    ? `Khóa ${count} tài khoản?`
    : `Khóa tài khoản ${userEmail || userName || ""}?`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="suspendDialogTitle"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[420px] bg-[var(--surface)] text-[var(--fg)] border border-[var(--line)] rounded-xl shadow-xl overflow-hidden animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-5 space-y-4">
          <div className="flex items-start gap-3.5">
            <div className="w-9 h-9 rounded-full bg-[var(--bad-bg)] text-[var(--bad)] grid place-items-center shrink-0">
              <Icon name="alert-triangle" size={18} />
            </div>
            <div className="space-y-1 min-w-0 flex-1">
              <h2
                id="suspendDialogTitle"
                className="text-sm font-semibold text-[var(--fg)] leading-tight truncate"
              >
                {title}
              </h2>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Họ sẽ bị đăng xuất khỏi mọi thiết bị và không đăng nhập lại được cho đến khi bạn mở khóa.
              </p>
            </div>
          </div>
        </div>

        <div className="px-5 py-3 border-t border-[var(--line)] bg-[var(--subtle)]/40 flex justify-end gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={onClose}
            disabled={isPending}
          >
            Hủy
          </Button>
          <Button
            type="button"
            variant="danger"
            size="sm"
            onClick={onConfirm}
            disabled={isPending}
          >
            <Icon name="user-x" size={14} />
            <span>{isPending ? "Đang khóa…" : "Khóa tài khoản"}</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
