import { ConfirmDialog } from "@/components/ui";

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
  const isBulk = typeof count === "number" && count > 1;
  const title = isBulk
    ? `Khóa ${count} tài khoản?`
    : `Khóa tài khoản ${userEmail || userName || ""}?`;

  return (
    <ConfirmDialog
      isOpen={isOpen}
      onClose={onClose}
      onConfirm={onConfirm}
      variant="danger"
      icon="user-x"
      title={title}
      confirmText={isPending ? "Đang khóa…" : "Khóa tài khoản"}
      cancelText="Hủy"
      isLoading={isPending}
      description="Họ sẽ bị đăng xuất khỏi mọi thiết bị và không đăng nhập lại được cho đến khi bạn mở khóa."
    />
  );
}
