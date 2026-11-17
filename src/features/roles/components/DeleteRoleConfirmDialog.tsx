import { ConfirmDialog } from "@/components/ui";

export interface DeleteRoleConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  roleName: string;
  isDeleting: boolean;
}

export function DeleteRoleConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  roleName,
  isDeleting,
}: DeleteRoleConfirmDialogProps) {
  return (
    <ConfirmDialog
      isOpen={isOpen}
      onClose={onClose}
      onConfirm={onConfirm}
      isLoading={isDeleting}
      variant="delete"
      title="Xác nhận xóa vai trò"
      description={
        <span>
          Bạn có chắc chắn muốn xóa vai trò <strong>{roleName}</strong>? Hành
          động này sẽ gỡ bỏ vai trò khỏi tất cả người dùng đang được gán và
          không thể hoàn tác.
        </span>
      }
      confirmText="Xác nhận xóa"
      cancelText="Hủy"
    />
  );
}
