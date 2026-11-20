import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Modal, Button, Input } from "@/components/ui";
import {
  changePasswordSchema,
  type ChangePasswordFormValues,
} from "../schemas/change-password.schema";
import { useChangePasswordMutation } from "../hooks/useChangePasswordMutation";

export interface ChangePasswordDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ChangePasswordDialog({
  isOpen,
  onClose,
}: ChangePasswordDialogProps) {
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
    mode: "onChange",
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const mutation = useChangePasswordMutation(() => {
    onClose();
  });

  useEffect(() => {
    if (isOpen) {
      reset({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setShowCurrent(false);
      setShowNew(false);
    }
  }, [isOpen, reset]);

  if (!isOpen) return null;

  const onSubmit = async (values: ChangePasswordFormValues) => {
    await mutation.mutateAsync({
      currentPassword: values.currentPassword,
      newPassword: values.newPassword,
    });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Đổi mật khẩu cá nhân" size="md">
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <div className="relative">
          <Input
            label="Mật khẩu hiện tại"
            required
            type={showCurrent ? "text" : "password"}
            autoComplete="current-password"
            {...register("currentPassword")}
            placeholder="Nhập mật khẩu đang sử dụng..."
            error={errors.currentPassword?.message}
            className="pr-12"
          />
          <Button
            type="button"
            variant="ghost"
            size="sm"
            tabIndex={-1}
            onClick={() => setShowCurrent((p) => !p)}
            className="absolute right-1 top-[25px] h-7 px-1.5 text-xs text-[var(--muted)] hover:text-[var(--fg)]"
            aria-label={showCurrent ? "Ẩn mật khẩu hiện tại" : "Hiện mật khẩu hiện tại"}
          >
            {showCurrent ? "Ẩn" : "Hiện"}
          </Button>
        </div>

        <div className="relative">
          <Input
            label="Mật khẩu mới"
            required
            type={showNew ? "text" : "password"}
            autoComplete="new-password"
            {...register("newPassword")}
            placeholder="Tối thiểu 8 ký tự..."
            error={errors.newPassword?.message}
            className="pr-12"
          />
          <Button
            type="button"
            variant="ghost"
            size="sm"
            tabIndex={-1}
            onClick={() => setShowNew((p) => !p)}
            className="absolute right-1 top-[25px] h-7 px-1.5 text-xs text-[var(--muted)] hover:text-[var(--fg)]"
            aria-label={showNew ? "Ẩn mật khẩu mới" : "Hiện mật khẩu mới"}
          >
            {showNew ? "Ẩn" : "Hiện"}
          </Button>
        </div>

        <Input
          label="Xác nhận mật khẩu mới"
          required
          type="password"
          autoComplete="new-password"
          {...register("confirmPassword")}
          placeholder="Nhập lại mật khẩu mới..."
          error={errors.confirmPassword?.message}
        />

        <div className="flex justify-end gap-2.5 pt-2">
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
            disabled={mutation.isPending}
          >
            Hủy
          </Button>
          <Button type="submit" variant="primary" loading={mutation.isPending}>
            Lưu thay đổi
          </Button>
        </div>
      </form>
    </Modal>
  );
}
