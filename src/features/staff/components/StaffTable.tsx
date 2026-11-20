import { Icon } from "@/components/common/Icon";
import {
  Badge,
  Button,
  DropdownMenu,
  Pagination,
  Table,
  type DropdownMenuItem,
} from "@/components/ui";
import { formatDateTime } from "@/utils/format";
import { UserStatusBadge } from "@/features/users/components/UserStatusBadge";
import {
  STAFF_ROLE_LABELS,
  type StaffUser,
} from "../types/staff.types";

export interface StaffTableProps {
  staffList: StaffUser[];
  isLoading?: boolean;
  onSelectStaff?: (staff: StaffUser) => void;
  onRequestChangeRole?: (staff: StaffUser) => void;
  onRequestResetPassword?: (staff: StaffUser) => void;
  onRequestSuspend: (staff: StaffUser) => void;
  onReinstate: (staff: StaffUser) => void;
  onBulkSuspend: (ids: string[]) => void;
  onBulkReinstate: (ids: string[]) => void;
  isPending?: boolean;
  total: number;
  page: number;
  limit: number;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
}

export function StaffTable({
  staffList,
  isLoading,
  onSelectStaff,
  onRequestChangeRole,
  onRequestResetPassword,
  onRequestSuspend,
  onReinstate,
  onBulkSuspend,
  onBulkReinstate,
  isPending = false,
  total,
  page,
  limit,
  onPageChange,
  onLimitChange,
}: StaffTableProps) {
  return (
    <Table
      items={staffList}
      key={`${page}-${limit}`}
      isSelectable={(u) => u.role !== "SUPER_ADMIN" && u.role !== "ADMIN"}
      className="flex-1 min-h-0"
    >
      {/* Bulk Action Bar */}
      <Table.BulkBar>
        {({ selectedIds, selectedCount, clearSelection }) => (
          <>
            <span className="font-semibold text-[var(--accent-text)]">
              Đã chọn {selectedCount} nhân viên
            </span>
            <div className="flex items-center gap-2">
              <Button
                variant="danger"
                size="sm"
                disabled={isPending}
                onClick={() => {
                  onBulkSuspend(selectedIds);
                  clearSelection();
                }}
              >
                Khóa tài khoản hàng loạt
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled={isPending}
                onClick={() => {
                  onBulkReinstate(selectedIds);
                  clearSelection();
                }}
              >
                Mở khóa hàng loạt
              </Button>
            </div>
          </>
        )}
      </Table.BulkBar>

      {/* Table Container */}
      <Table.Container>
        <Table.Header>
          <Table.Head type="select" ariaLabel="Chọn tất cả nhân viên" />
          <Table.Head className="font-semibold text-[var(--fg)]">
            Nhân viên
          </Table.Head>
          <Table.Head>Liên hệ</Table.Head>
          <Table.Head>Vai trò / Chức vụ</Table.Head>
          <Table.Head>Trạng thái</Table.Head>
          <Table.Head>Thời gian</Table.Head>
          <Table.Head className="text-right">Thao tác</Table.Head>
        </Table.Header>

        <Table.Body
          isLoading={isLoading}
          loadingMessage="Đang tải danh sách nhân viên…"
          emptyMessage="Không tìm thấy nhân viên nào phù hợp."
          colSpan={7}
        >
          {(u: StaffUser) => {
            const isProtected =
              u.role === "SUPER_ADMIN" || u.role === "ADMIN";

            const menuItems: DropdownMenuItem[] = [
              ...(onSelectStaff
                ? [
                    {
                      key: "detail",
                      label: "Xem quyền hạn & chi tiết",
                      icon: (
                        <Icon
                          name="users"
                          size={13}
                          className="text-[var(--muted)]"
                        />
                      ),
                      onClick: () => onSelectStaff(u),
                    },
                  ]
                : []),
              ...(onRequestChangeRole && !isProtected
                ? [
                    {
                      key: "change-role",
                      label: "Đổi vai trò",
                      icon: (
                        <Icon
                          name="pencil"
                          size={13}
                          className="text-[var(--muted)]"
                        />
                      ),
                      onClick: () => onRequestChangeRole(u),
                    },
                  ]
                : []),
              ...(onRequestResetPassword && !isProtected
                ? [
                    {
                      key: "reset-password",
                      label: "Reset mật khẩu",
                      icon: (
                        <Icon
                          name="settings"
                          size={13}
                          className="text-[var(--muted)]"
                        />
                      ),
                      onClick: () => onRequestResetPassword(u),
                    },
                  ]
                : []),
              ...(isProtected
                ? [
                    {
                      key: "admin-guard",
                      label: "Tài khoản Quản trị được bảo vệ",
                      as: "text" as const,
                      dividerBefore: true,
                    },
                  ]
                : [
                    u.status === "ACTIVE"
                      ? {
                          key: "suspend",
                          label: "Khóa tài khoản",
                          icon: <Icon name="user-x" size={13} />,
                          danger: true,
                          dividerBefore: true,
                          onClick: () => onRequestSuspend(u),
                        }
                      : {
                          key: "reinstate",
                          label: "Mở khóa tài khoản",
                          icon: <Icon name="user-check" size={13} />,
                          dividerBefore: true,
                          onClick: () => onReinstate(u),
                        },
                  ]),
            ];

            return (
              <Table.Row key={u.id} id={u.id}>
                <Table.Cell
                  type="select"
                  itemId={u.id}
                  hideCheckbox={isProtected}
                  ariaLabel={`Chọn nhân viên ${u.name}`}
                />
                <Table.Cell>
                  <div>
                    {onSelectStaff ? (
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={() => onSelectStaff(u)}
                        className="!h-auto !p-0 font-semibold text-[var(--fg)] hover:text-[var(--accent)] hover:underline text-left cursor-pointer justify-start"
                      >
                        {u.name}
                      </Button>
                    ) : (
                      <p className="font-semibold text-[var(--fg)]">
                        {u.name}
                      </p>
                    )}
                    <p className="text-[11px] text-[var(--muted)]">
                      {u.email}
                    </p>
                  </div>
                </Table.Cell>
                <Table.Cell className="text-[var(--muted)] whitespace-nowrap">
                  {u.phone || "—"}
                </Table.Cell>
                <Table.Cell className="whitespace-nowrap">
                  <Badge
                    tone={isProtected ? "info" : "neutral"}
                    className="text-[11px]"
                  >
                    {STAFF_ROLE_LABELS[u.role] || u.roleName || u.role}
                  </Badge>
                </Table.Cell>
                <Table.Cell className="whitespace-nowrap">
                  <UserStatusBadge status={u.status} />
                </Table.Cell>
                <Table.Cell className="text-[var(--muted)] tabular-nums whitespace-nowrap">
                  {formatDateTime(u.createdAt)}
                </Table.Cell>

                {/* Actions Menu */}
                <Table.Cell className="text-right">
                  <DropdownMenu
                    placement="auto"
                    align="right"
                    items={menuItems}
                    trigger={
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        disabled={isPending}
                        className="h-8 w-8 p-0 text-[var(--muted)] hover:text-[var(--fg)]"
                        aria-label={`Thao tác với nhân viên ${u.name}`}
                      >
                        <Icon name="ellipsis" size={15} />
                      </Button>
                    }
                  />
                </Table.Cell>
              </Table.Row>
            );
          }}
        </Table.Body>
      </Table.Container>

      {/* Pagination Footer */}
      <Pagination
        page={page}
        total={total}
        limit={limit}
        onPageChange={onPageChange}
        onLimitChange={onLimitChange}
      />
    </Table>
  );
}
