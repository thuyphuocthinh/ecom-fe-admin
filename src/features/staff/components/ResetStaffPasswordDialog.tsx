import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Modal, Button, Input } from "@/components/ui";
import { Icon } from "@/components/common/Icon";
import {
  resetStaffPasswordSchema,
  type ResetStaffPasswordFormValues,
} from "../schemas/staff.schema";
import { STAFF_ROLE_LABELS, type StaffUser } from "../types/staff.types";

export interface ResetStaffPasswordDialogProps {
  isOpen: boolean;
  onClose: () => void;
  targetStaff: StaffUser | null;
  onReset: (params: {
    staffId: string;
    newPassword: string;
  }) => Promise<void>;
  isSubmitting?: boolean;
}

export function ResetStaffPasswordDialog({
  isOpen,
  onClose,
  targetStaff,
  onReset,
  isSubmitting = false,
}: ResetStaffPasswordDialogProps) {
  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<ResetStaffPasswordFormValues>({
    resolver: zodResolver(resetStaffPasswordSchema),
    defaultValues: {
      newPassword: "",
    },
  });

  useEffect(() => {
    if (isOpen) {
      reset({ newPassword: "" });
    }
  }, [isOpen, reset]);

  const handleGenerateRandomPassword = () => {
    const chars =
      "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%^&*";
    let pass = "";
    for (let i = 0; i < 16; i++) {
      pass += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setValue("newPassword", pass, { shouldValidate: true });
  };

  const handleFormSubmit = async (values: ResetStaffPasswordFormValues) => {
    if (!targetStaff) return;
    try {
      await onReset({
        staffId: targetStaff.id,
        newPassword: values.newPassword,
      });
      onClose();
    } catch {
      // Handled by onError toast
    }
  };

  if (!isOpen || !targetStaff) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Đặt lại mật khẩu nhân viên"
      size="md"
    >
      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
        <div className="rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] p-3">
          <p className="text-sm font-semibold text-[var(--foreground)]">
            {targetStaff.name}
          </p>
          <p className="text-xs text-[var(--muted)]">
            {targetStaff.email} •{" "}
            {STAFF_ROLE_LABELS[targetStaff.role] || targetStaff.role}
          </p>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-[var(--muted)]">
              Mật khẩu mới <span className="text-rose-500">*</span>
            </label>
            <button
              type="button"
              onClick={handleGenerateRandomPassword}
              className="text-xs text-[var(--primary)] hover:underline"
            >
              Tạo ngẫu nhiên
            </button>
          </div>
          <div className="mt-1 flex items-center gap-2">
            <Input
              {...register("newPassword")}
              placeholder="Nhập mật khẩu mới..."
              className="w-full"
              error={errors.newPassword?.message}
            />
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={handleGenerateRandomPassword}
              className="shrink-0 gap-1.5"
            >
              <Icon name="sparkles" size={14} />
              Tự sinh
            </Button>
          </div>
        </div>

        <div className="rounded-lg border border-rose-500/20 bg-rose-500/10 p-3 text-xs text-rose-300">
          ⚠️ Sau khi đổi mật khẩu thành công, tài khoản này sẽ{" "}
          <strong>bị đăng xuất ngay lập tức khỏi toàn bộ thiết bị</strong>.
        </div>

        <div className="flex justify-end gap-2.5 pt-2">
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Hủy
          </Button>
          <Button type="submit" variant="danger" loading={isSubmitting}>
            Lưu mật khẩu mới
          </Button>
        </div>
      </form>
    </Modal>
  );
}
