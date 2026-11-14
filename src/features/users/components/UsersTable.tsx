import { Icon } from "@/components/common/Icon";
import {
  Badge,
  Button,
  DropdownMenu,
  Pagination,
  Table,
  type DropdownMenuItem,
} from "@/components/ui";
import { formatDate } from "@/utils/format";
import { ROLE_LABELS, type User } from "../types/user.types";
import { UserStatusBadge } from "./UserStatusBadge";

export interface UsersTableProps {
  users: User[];
  isLoading?: boolean;
  onSelectUser?: (user: User) => void;
  onRequestSuspend: (user: User) => void;
  onReinstate: (user: User) => void;
  onViewOrders: (user: User) => void;
  onBulkSuspend: (ids: string[]) => void;
  onBulkReinstate: (ids: string[]) => void;
  isPending?: boolean;
  /** Rows of all pages that match: the backend counts them */
  total: number;
  page: number;
  limit: number;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
}

export function UsersTable({
  users,
  isLoading,
  onSelectUser,
  onRequestSuspend,
  onReinstate,
  onViewOrders,
  onBulkSuspend,
  onBulkReinstate,
  isPending = false,
  total,
  page,
  limit,
  onPageChange,
  onLimitChange,
}: UsersTableProps) {
  return (
    <Table
      items={users}
      key={`${page}-${limit}`}
      isSelectable={(u) => u.role !== "ADMIN"}
      className="flex-1 min-h-0"
    >
      {/* Bulk Action Bar */}
      <Table.BulkBar>
        {({ selectedIds, selectedCount, clearSelection }) => (
          <>
            <span className="font-semibold text-[var(--accent-text)]">
              Đã chọn {selectedCount} khách hàng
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
                Khóa hàng loạt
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
          <Table.Head type="select" ariaLabel="Chọn tất cả khách hàng" />
          <Table.Head className="font-semibold text-[var(--fg)]">
            Khách hàng
          </Table.Head>
          <Table.Head>Liên hệ</Table.Head>
          <Table.Head>Vai trò</Table.Head>
          <Table.Head className="text-right">Đơn hàng</Table.Head>
          <Table.Head>Trạng thái</Table.Head>
          <Table.Head>Ngày tạo</Table.Head>
          <Table.Head className="text-right">Thao tác</Table.Head>
        </Table.Header>

        <Table.Body
          isLoading={isLoading}
          loadingMessage="Đang tải danh sách người dùng…"
          emptyMessage="Không tìm thấy người dùng nào phù hợp."
          colSpan={8}
        >
          {(u: User) => {
            const isAdmin = u.role === "ADMIN";

            const menuItems: DropdownMenuItem[] = [
              ...(onSelectUser
                ? [
                    {
                      key: "detail",
                      label: "Xem chi tiết",
                      icon: (
                        <Icon
                          name="users"
                          size={13}
                          className="text-[var(--muted)]"
                        />
                      ),
                      onClick: () => onSelectUser(u),
                    },
                  ]
                : []),
              {
                key: "orders",
                label: "Xem đơn hàng",
                icon: (
                  <Icon
                    name="shopping-bag"
                    size={13}
                    className="text-[var(--muted)]"
                  />
                ),
                onClick: () => onViewOrders(u),
              },
              ...(isAdmin
                ? [
                    {
                      key: "admin-guard",
                      label: "Không thể khóa Admin",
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
                  hideCheckbox={isAdmin}
                  ariaLabel={`Chọn người dùng ${u.name}`}
                />
                <Table.Cell>
                  <div>
                    {onSelectUser ? (
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={() => onSelectUser(u)}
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
                    tone={isAdmin ? "info" : "neutral"}
                    className="text-[11px]"
                  >
                    {ROLE_LABELS[u.role] || u.role}
                  </Badge>
                </Table.Cell>
                <Table.Cell className="text-right tabular-nums whitespace-nowrap font-medium text-[var(--fg)]">
                  {u.orderCount} đơn
                </Table.Cell>
                <Table.Cell className="whitespace-nowrap">
                  <UserStatusBadge status={u.status} />
                </Table.Cell>
                <Table.Cell className="text-[var(--muted)] tabular-nums whitespace-nowrap">
                  {formatDate(u.createdAt)}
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
                        variant="icon"
                        size="sm"
                        aria-label={`Thao tác cho ${u.name}`}
                        className="!w-7 !h-7 text-[var(--muted)] hover:text-[var(--fg)] hover:bg-[var(--subtle)] rounded-md cursor-pointer"
                      >
                        <Icon name="ellipsis" size={14} />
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
        limit={limit}
        total={total}
        onPageChange={onPageChange}
        onLimitChange={onLimitChange}
      />
    </Table>
  );
}
