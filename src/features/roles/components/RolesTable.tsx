import { Badge, Button } from "@/components/ui";
import { Icon } from "@/components/common/Icon";
import { RequirePermission } from "@/components/common/RequirePermission";
import type { RoleItem } from "../types/role.types";

export interface RolesTableProps {
  roles: RoleItem[];
  isLoading: boolean;
  onEdit: (role: RoleItem) => void;
  onDelete: (role: RoleItem) => void;
}

export function RolesTable({
  roles,
  isLoading,
  onEdit,
  onDelete,
}: RolesTableProps) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-12 text-[var(--muted)]">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 border-2 border-[var(--line-strong)] border-t-[var(--accent)] rounded-full animate-spin" />
          <span>Đang tải danh sách vai trò...</span>
        </div>
      </div>
    );
  }

  if (roles.length === 0) {
    return (
      <div className="text-center p-12 text-[var(--muted)] border border-dashed border-[var(--line)] rounded-xl">
        Không tìm thấy vai trò nào trong hệ thống.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-[var(--line)] bg-[var(--surface)] shadow-xs">
      <table className="w-full text-left text-xs border-collapse">
        <thead>
          <tr className="border-b border-[var(--line)] bg-[var(--subtle)]/50 text-[var(--muted)] font-medium">
            <th className="py-3 px-4">Tên vai trò / Mã</th>
            <th className="py-3 px-4">Mô tả</th>
            <th className="py-3 px-4">Loại</th>
            <th className="py-3 px-4 text-center">Số quyền</th>
            <th className="py-3 px-4 text-center">Người dùng</th>
            <th className="py-3 px-4 text-right">Thao tác</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--line)]">
          {roles.map((role) => (
            <tr
              key={role.id}
              className="hover:bg-[var(--subtle)]/30 transition-colors"
            >
              <td className="py-3.5 px-4">
                <div className="font-semibold text-sm text-[var(--fg)]">
                  {role.name}
                </div>
                <div className="text-[11px] font-mono text-[var(--muted)] mt-0.5">
                  {role.code}
                </div>
              </td>
              <td className="py-3.5 px-4 text-[var(--muted)] max-w-xs truncate">
                {role.description || "—"}
              </td>
              <td className="py-3.5 px-4">
                {role.isSystem ? (
                  <Badge tone="info" className="font-medium text-[11px]">
                    Hệ thống
                  </Badge>
                ) : (
                  <Badge tone="neutral" className="font-medium text-[11px]">
                    Tùy biến
                  </Badge>
                )}
              </td>
              <td className="py-3.5 px-4 text-center font-mono">
                <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-[var(--subtle)] text-[var(--fg)] font-medium">
                  {role.permissionsCount ?? role.permissions?.length ?? 0}
                </span>
              </td>
              <td className="py-3.5 px-4 text-center font-mono text-[var(--muted)]">
                {role.usersCount ?? 0}
              </td>
              <td className="py-3.5 px-4 text-right">
                <div className="flex items-center justify-end gap-1.5">
                  <RequirePermission
                    permission="system:roles:write"
                    mode="disable"
                    tooltip="Cần quyền system:roles:write để sửa"
                  >
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onEdit(role)}
                      className="h-7 px-2 text-xs"
                    >
                      <Icon name="pencil" size={13} className="mr-1" />
                      Sửa
                    </Button>
                  </RequirePermission>

                  {!role.isSystem && (
                    <RequirePermission
                      permission="system:roles:delete"
                      mode="disable"
                      tooltip="Cần quyền system:roles:delete để xóa"
                    >
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onDelete(role)}
                        className="h-7 px-2 text-xs text-[var(--bad)] hover:text-[var(--bad)] hover:bg-red-50 dark:hover:bg-red-950/20"
                      >
                        <Icon name="trash" size={13} className="mr-1" />
                        Xóa
                      </Button>
                    </RequirePermission>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
