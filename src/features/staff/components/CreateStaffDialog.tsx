import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Modal, Button, Input } from "@/components/ui";
import { Icon } from "@/components/common/Icon";
import {
  createStaffSchema,
  type CreateStaffFormValues,
} from "../schemas/staff.schema";
import {
  AVAILABLE_STAFF_ROLES,
  STAFF_ROLE_LABELS,
  type StaffUser,
} from "../types/staff.types";

export interface CreateStaffDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (
    values: CreateStaffFormValues,
  ) => Promise<{ staff: StaffUser; temporaryPassword: string }>;
  isSubmitting?: boolean;
  createdResult?: {
    staff: StaffUser;
    temporaryPassword: string;
  } | null;
}

export function CreateStaffDialog({
  isOpen,
  onClose,
  onSubmit,
  isSubmitting = false,
  createdResult: externalCreatedResult,
}: CreateStaffDialogProps) {
  const [internalCreatedResult, setInternalCreatedResult] = useState<{
    staff: StaffUser;
    temporaryPassword: string;
  } | null>(null);

  const createdResult = externalCreatedResult !== undefined
    ? externalCreatedResult
    : internalCreatedResult;

  const [copied, setCopied] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateStaffFormValues>({
    resolver: zodResolver(createStaffSchema),
    defaultValues: {
      displayName: "",
      email: "",
      role: "CUSTOMER_SUPPORT",
    },
  });

  const handleClose = () => {
    reset();
    setInternalCreatedResult(null);
    setCopied(false);
    onClose();
  };

  const handleFormSubmit = async (values: CreateStaffFormValues) => {
    try {
      const res = await onSubmit(values);
      setInternalCreatedResult(res);
    } catch {
      // Handled by mutation onError toast
    }
  };

  const handleCopy = async () => {
    if (!createdResult?.temporaryPassword) return;
    await navigator.clipboard.writeText(createdResult.temporaryPassword);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  if (!isOpen) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={
        createdResult
          ? "Tài khoản đã được tạo thành công"
          : "Thêm nhân viên mới"
      }
      size="md"
    >
      {createdResult ? (
        /* ================= MÀN HÌNH SAU KHI TẠO THÀNH CÔNG ================= */
        <div className="space-y-4">
          <div className="rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] p-4">
            <div className="flex items-center gap-3 text-emerald-500">
              <Icon name="user-check" size={24} />
              <div>
                <p className="font-semibold text-[var(--foreground)]">
                  {(createdResult.staff as any).displayName ||
                    createdResult.staff.name}
                </p>
                <p className="text-xs text-[var(--muted)]">
                  {createdResult.staff.email} •{" "}
                  {STAFF_ROLE_LABELS[createdResult.staff.role] ||
                    createdResult.staff.role}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-amber-500/20 bg-amber-500/10 p-3 text-xs text-amber-300">
            Mật khẩu tạm thời chỉ hiển thị <strong>duy nhất 1 lần</strong> tại
            đây. Vui lòng sao chép và gửi trực tiếp cho nhân sự qua kênh nội bộ an
            toàn.
          </div>

          <div>
            <label className="text-xs font-medium text-[var(--muted)]">
              Mật khẩu tạm thời
            </label>
            <div className="mt-1 flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={createdResult.temporaryPassword}
                className="w-full rounded-md border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 font-mono text-sm font-semibold tracking-wider text-[var(--foreground)] outline-none"
              />
              <Button
                type="button"
                variant={copied ? "primary" : "secondary"}
                size="sm"
                onClick={handleCopy}
                className="shrink-0 gap-1.5"
              >
                {copied && <Icon name="check" size={14} />}
                {copied ? "Đã chép" : "Sao chép"}
              </Button>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <Button type="button" variant="primary" onClick={handleClose}>
              Hoàn tất
            </Button>
          </div>
        </div>
      ) : (
        /* ================= FORM NHẬP THÔNG TIN TẠO MỚI ================= */
        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
          <div>
            <label className="text-xs font-medium text-[var(--muted)]">
              Họ và tên nhân sự <span className="text-rose-500">*</span>
            </label>
            <Input
              {...register("displayName")}
              placeholder="Ví dụ: Lê Thị Vận Hành"
              className="mt-1"
              error={errors.displayName?.message}
            />
          </div>

          <div>
            <label className="text-xs font-medium text-[var(--muted)]">
              Email công vụ <span className="text-rose-500">*</span>
            </label>
            <Input
              {...register("email")}
              type="email"
              placeholder="staff.lead@ecom.local"
              className="mt-1"
              error={errors.email?.message}
            />
          </div>

          <div>
            <label className="text-xs font-medium text-[var(--muted)]">
              Vai trò & Chức vụ <span className="text-rose-500">*</span>
            </label>
            <select
              {...register("role")}
              className="mt-1 w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--foreground)] outline-none focus:border-[var(--primary)]"
            >
              {AVAILABLE_STAFF_ROLES.map((r) => (
                <option key={r} value={r}>
                  {STAFF_ROLE_LABELS[r]} ({r})
                </option>
              ))}
            </select>
            {errors.role?.message && (
              <p className="mt-1 text-xs text-rose-500">
                {errors.role.message}
              </p>
            )}
          </div>

          <p className="text-xs text-[var(--muted)]">
            ℹ️ Hệ thống sẽ tự động tạo mật khẩu tạm thời an toàn sau khi bạn bấm
            tạo.
          </p>

          <div className="flex justify-end gap-2.5 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={handleClose}
              disabled={isSubmitting}
            >
              Hủy
            </Button>
            <Button type="submit" variant="primary" loading={isSubmitting}>
              Tạo tài khoản
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
