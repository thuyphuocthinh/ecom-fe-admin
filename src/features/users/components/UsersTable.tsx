import { useState, useMemo } from "react";
import { Icon } from "@/components/common/Icon";
import {
  Badge,
  Button,
  Checkbox,
  DropdownMenu,
  Pagination,
  type DropdownMenuItem,
} from "@/components/ui";
import { formatDate } from "@/utils/format";
import { ROLE_LABELS, type User } from "../types/user.types";
import { UserStatusBadge } from "./UserStatusBadge";

export interface UsersTableProps {
  users: User[];
  isLoading?: boolean;
  onRequestSuspend: (user: User) => void;
  onReinstate: (user: User) => void;
  onViewOrders: (user: User) => void;
  onBulkSuspend: (ids: string[]) => void;
  onBulkReinstate: (ids: string[]) => void;
  isPending?: boolean;
  page?: number;
  limit?: number;
  onPageChange?: (page: number) => void;
  onLimitChange?: (limit: number) => void;
}

export function UsersTable({
  users,
  isLoading,
  onRequestSuspend,
  onReinstate,
  onViewOrders,
  onBulkSuspend,
  onBulkReinstate,
  isPending = false,
  page: controlledPage,
  limit: controlledLimit,
  onPageChange,
  onLimitChange,
}: UsersTableProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Internal pagination fallback if not controlled
  const [internalPage, setInternalPage] = useState(1);
  const [internalLimit, setInternalLimit] = useState(10);

  const currentPage = controlledPage ?? internalPage;
  const currentLimit = controlledLimit ?? internalLimit;

  const handlePageChange = (p: number) => {
    if (onPageChange) {
      onPageChange(p);
    } else {
      setInternalPage(p);
    }
  };

  const handleLimitChange = (l: number) => {
    if (onLimitChange) {
      onLimitChange(l);
    } else {
      setInternalLimit(l);
      setInternalPage(1);
    }
  };

  // Slice users for current page if client-side
  const paginatedUsers = useMemo(() => {
    if (controlledPage !== undefined) {
      return users;
    }
    const start = (currentPage - 1) * currentLimit;
    return users.slice(start, start + currentLimit);
  }, [users, controlledPage, currentPage, currentLimit]);

  // Don't allow selecting admin users for bulk suspension
  const selectableUsers = paginatedUsers.filter((u) => u.role !== "ADMIN");
  const allSelected =
    selectableUsers.length > 0 &&
    selectableUsers.every((u) => selectedIds.includes(u.id));
  const isIndeterminate =
    selectedIds.length > 0 && !allSelected;

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(selectableUsers.map((u) => u.id));
    }
  };

  const toggleSelectRow = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleBulkSuspend = () => {
    onBulkSuspend(selectedIds);
    setSelectedIds([]);
  };

  const handleBulkReinstate = () => {
    onBulkReinstate(selectedIds);
    setSelectedIds([]);
  };

  return (
    <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[var(--fg)] shadow-xs">
      {/* Bulk Action Bar */}
      {selectedIds.length > 0 && (
        <div className="flex items-center justify-between gap-3 px-4 py-2 bg-[var(--accent-soft)] border-b border-[var(--line)] text-xs first:rounded-t-xl">
          <span className="font-semibold text-[var(--accent-text)]">
            Đã chọn {selectedIds.length} khách hàng
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant="danger"
              size="sm"
              disabled={isPending}
              onClick={handleBulkSuspend}
            >
              Khóa hàng loạt
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={isPending}
              onClick={handleBulkReinstate}
            >
              Mở khóa hàng loạt
            </Button>
          </div>
        </div>
      )}

      {/* Table Container */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-[var(--line)] bg-[var(--subtle)] text-[var(--muted)] font-medium">
              <th className="py-2.5 px-3 w-10 text-center">
                <Checkbox
                  checked={allSelected}
                  indeterminate={isIndeterminate}
                  onChange={toggleSelectAll}
                  aria-label="Chọn tất cả khách hàng"
                />
              </th>
              <th className="py-2.5 px-3 font-semibold text-[var(--fg)]">
                Khách hàng
              </th>
              <th className="py-2.5 px-3">Liên hệ</th>
              <th className="py-2.5 px-3">Vai trò</th>
              <th className="py-2.5 px-3 text-right">Đơn hàng</th>
              <th className="py-2.5 px-3">Trạng thái</th>
              <th className="py-2.5 px-3">Ngày tạo</th>
              <th className="py-2.5 px-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--line)]">
            {isLoading ? (
              <tr>
                <td
                  colSpan={8}
                  className="py-12 text-center text-xs text-[var(--muted)]"
                >
                  Đang tải danh sách người dùng…
                </td>
              </tr>
            ) : users.length === 0 ? (
              <tr>
                <td
                  colSpan={8}
                  className="py-12 text-center text-xs text-[var(--muted)]"
                >
                  Không tìm thấy người dùng nào phù hợp.
                </td>
              </tr>
            ) : (
              paginatedUsers.map((u) => {
                const isSelected = selectedIds.includes(u.id);
                const isAdmin = u.role === "ADMIN";

                const menuItems: DropdownMenuItem[] = [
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
                  <tr
                    key={u.id}
                    className={`hover:bg-[var(--subtle)] transition-colors ${
                      isSelected ? "bg-[var(--accent-soft)]/40" : ""
                    }`}
                  >
                    <td className="py-2.5 px-3 text-center">
                      {!isAdmin ? (
                        <Checkbox
                          checked={isSelected}
                          onChange={() => toggleSelectRow(u.id)}
                          aria-label={`Chọn người dùng ${u.name}`}
                        />
                      ) : (
                        <span className="w-4 h-4 inline-block" />
                      )}
                    </td>
                    <td className="py-2.5 px-3">
                      <div>
                        <p className="font-semibold text-[var(--fg)]">
                          {u.name}
                        </p>
                        <p className="text-[11px] text-[var(--muted)]">
                          {u.email}
                        </p>
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-[var(--muted)] whitespace-nowrap">
                      {u.phone || "—"}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <Badge
                        tone={isAdmin ? "info" : "neutral"}
                        className="text-[11px]"
                      >
                        {ROLE_LABELS[u.role] || u.role}
                      </Badge>
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums whitespace-nowrap font-medium text-[var(--fg)]">
                      {u.orderCount} đơn
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <UserStatusBadge status={u.status} />
                    </td>
                    <td className="py-2.5 px-3 text-[var(--muted)] tabular-nums whitespace-nowrap">
                      {formatDate(u.createdAt)}
                    </td>

                    {/* Actions Menu */}
                    <td className="py-2.5 px-3 text-right">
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
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <Pagination
        page={currentPage}
        limit={currentLimit}
        total={users.length}
        onPageChange={handlePageChange}
        onLimitChange={handleLimitChange}
      />
    </div>
  );
}
