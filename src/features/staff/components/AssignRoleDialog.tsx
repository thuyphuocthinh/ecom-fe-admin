import { useState, useEffect } from "react";
import { Modal, Button } from "@/components/ui";
import {
  STAFF_ROLE_LABELS,
  type StaffUser,
  type StaffRole,
} from "../types/staff.types";

export interface AssignRoleDialogProps {
  isOpen: boolean;
  onClose: () => void;
  staff: StaffUser | null;
  onConfirm: (role: StaffRole) => Promise<void>;
  isPending?: boolean;
}

const AVAILABLE_STAFF_ROLES: StaffRole[] = [
  "SUPER_ADMIN",
  "OPS_MANAGER",
  "CATALOG_MANAGER",
  "WAREHOUSE_STAFF",
  "ORDER_PROCESSOR",
  "MARKETING_STAFF",
  "CUSTOMER_SUPPORT",
];

export function AssignRoleDialog({
  isOpen,
  onClose,
  staff,
  onConfirm,
  isPending = false,
}: AssignRoleDialogProps) {
  const [selectedRole, setSelectedRole] = useState<StaffRole>("CUSTOMER_SUPPORT");

  useEffect(() => {
    if (staff) {
      setSelectedRole(staff.role);
    }
  }, [staff]);

  if (!isOpen || !staff) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onConfirm(selectedRole);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Phân vai trò nhân sự"
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="text-xs font-medium text-[var(--muted)]">
            Nhân viên
          </label>
          <div className="mt-1 text-sm font-semibold text-[var(--fg)]">
            {staff.name} ({staff.email})
          </div>
        </div>

        <div>
          <label
            htmlFor="staff-role-select"
            className="block text-xs font-medium text-[var(--muted)] mb-1"
          >
            Vai trò / Chức vụ mới
          </label>
          <select
            id="staff-role-select"
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value as StaffRole)}
            className="w-full h-9 px-3 rounded-lg border border-[var(--line-strong)] bg-[var(--surface)] text-sm text-[var(--fg)] focus:outline-none focus:border-[var(--accent)] transition-colors"
          >
            {AVAILABLE_STAFF_ROLES.map((r) => (
              <option key={r} value={r}>
                {STAFF_ROLE_LABELS[r]} ({r})
              </option>
            ))}
          </select>
          <p className="text-[11px] text-[var(--muted)] mt-1.5">
            Các quyền hạn tương ứng sẽ tự động có hiệu lực ở phiên đăng nhập tiếp
            theo của nhân viên.
          </p>
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t border-[var(--line)]">
          <Button type="button" variant="secondary" onClick={onClose}>
            Hủy
          </Button>
          <Button type="submit" variant="primary" disabled={isPending}>
            {isPending ? "Đang lưu…" : "Cập nhật vai trò"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
