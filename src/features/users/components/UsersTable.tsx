import { useState } from "react";
import { Icon } from "@/components/common/Icon";
import { Badge, Button, Checkbox } from "@/components/ui";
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
}: UsersTableProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

  const allSelected = users.length > 0 && selectedIds.length === users.length;
  const isIndeterminate = selectedIds.length > 0 && selectedIds.length < users.length;

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(users.map((u) => u.id));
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
    <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[var(--fg)] shadow-xs overflow-hidden">
      {/* Bulk Action Bar */}
      {selectedIds.length > 0 && (
        <div className="flex items-center justify-between gap-3 px-4 py-2 bg-[var(--accent-soft)] border-b border-[var(--line)] text-xs">
          <span className="font-semibold text-[var(--accent-text)]">
            Đã chọn {selectedIds.length} người dùng
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant="danger"
              size="sm"
              disabled={isPending}
              onClick={handleBulkSuspend}
            >
              <Icon name="user-x" size={14} />
              <span>Khóa tài khoản</span>
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={isPending}
              onClick={handleBulkReinstate}
            >
              <Icon name="user-check" size={14} />
              <span>Mở khóa</span>
            </Button>
          </div>
        </div>
      )}

      {/* Table Container */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs min-w-[880px]">
          <thead>
            <tr className="border-b border-[var(--line)] bg-[var(--subtle)] text-[var(--muted)]">
              <th className="py-2.5 px-3 w-10">
                <Checkbox
                  checked={allSelected}
                  indeterminate={isIndeterminate}
                  onChange={toggleSelectAll}
                  aria-label="Chọn tất cả người dùng"
                />
              </th>
              <th className="py-2.5 px-3 font-medium">Người dùng</th>
              <th className="py-2.5 px-3 font-medium">Vai trò</th>
              <th className="py-2.5 px-3 font-medium">Số điện thoại</th>
              <th className="py-2.5 px-3 font-medium text-right">Đơn hàng</th>
              <th className="py-2.5 px-3 font-medium">Trạng thái</th>
              <th className="py-2.5 px-3 font-medium">Ngày tham gia</th>
              <th className="py-2.5 px-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--line)]">
            {isLoading ? (
              <tr>
                <td colSpan={8} className="py-12 text-center text-[var(--muted)]">
                  Đang tải danh sách người dùng…
                </td>
              </tr>
            ) : users.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-12 text-center text-[var(--muted)]">
                  Không tìm thấy người dùng nào.
                </td>
              </tr>
            ) : (
              users.map((u) => {
                const isSelected = selectedIds.includes(u.id);
                const isMenuOpen = activeMenuId === u.id;
                const initial = u.name.trim().split(" ").pop()?.charAt(0).toUpperCase() || "U";

                return (
                  <tr
                    key={u.id}
                    className={`transition-colors ${
                      isSelected
                        ? "bg-[var(--accent-soft)]/50"
                        : "hover:bg-[var(--subtle)]/60"
                    }`}
                  >
                    {/* Checkbox */}
                    <td className="py-2.5 px-3">
                      <Checkbox
                        checked={isSelected}
                        onChange={() => toggleSelectRow(u.id)}
                        aria-label={`Chọn người dùng ${u.name}`}
                      />
                    </td>

                    {/* User Info (Avatar + Name + Email) */}
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="w-7 h-7 rounded-full bg-[var(--subtle)] text-[var(--muted)] grid place-items-center text-xs font-semibold shrink-0 border border-[var(--line)]"
                          aria-hidden="true"
                        >
                          {initial}
                        </span>
                        <div className="min-w-0">
                          <div className="font-medium text-[var(--fg)] truncate">
                            {u.name}
                          </div>
                          <div className="text-[11px] text-[var(--muted)] truncate">
                            {u.email}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Role */}
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      {u.role === "ADMIN" ? (
                        <Badge tone="neutral" className="bg-[var(--subtle)] font-medium">
                          {ROLE_LABELS.ADMIN}
                        </Badge>
                      ) : (
                        <span className="text-[var(--muted)] text-xs">
                          {ROLE_LABELS.CUSTOMER}
                        </span>
                      )}
                    </td>

                    {/* Phone */}
                    <td className="py-2.5 px-3 text-[var(--muted)] tabular-nums whitespace-nowrap">
                      {u.phone}
                    </td>

                    {/* Orders count */}
                    <td className="py-2.5 px-3 text-right font-medium tabular-nums text-[var(--fg)] whitespace-nowrap">
                      {u.orderCount}
                    </td>

                    {/* Status Badge */}
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <UserStatusBadge status={u.status} />
                    </td>

                    {/* Created Date */}
                    <td className="py-2.5 px-3 text-[var(--muted)] tabular-nums whitespace-nowrap">
                      {formatDate(u.createdAt)}
                    </td>

                    {/* Actions Menu */}
                    <td className="py-2.5 px-3 text-right relative">
                      <div className="inline-block relative">
                        <Button
                          type="button"
                          variant="icon"
                          size="sm"
                          aria-label={`Thao tác cho ${u.name}`}
                          onClick={() => setActiveMenuId(isMenuOpen ? null : u.id)}
                        >
                          <Icon name="ellipsis" size={14} />
                        </Button>

                        {isMenuOpen && (
                          <>
                            <div
                              className="fixed inset-0 z-40"
                              onClick={() => setActiveMenuId(null)}
                            />
                            <div className="absolute right-0 top-full mt-1 w-44 rounded-lg border border-[var(--line)] bg-[var(--surface)] text-[var(--fg)] shadow-lg py-1 z-50 animate-in fade-in zoom-in-95 duration-100">
                              <button
                                type="button"
                                className="w-full text-left px-3 py-1.5 text-xs text-[var(--fg)] hover:bg-[var(--subtle)] flex items-center gap-2 transition-colors cursor-pointer"
                                onClick={() => {
                                  setActiveMenuId(null);
                                  onViewOrders(u);
                                }}
                              >
                                <Icon name="shopping-bag" size={13} className="text-[var(--muted)]" />
                                <span>Xem đơn hàng</span>
                              </button>

                              {/* Admin Protection Guard on UI */}
                              {u.role === "ADMIN" ? (
                                <div className="px-3 py-1.5 text-[11px] text-[var(--muted)] border-t border-[var(--line)] italic">
                                  Không thể khóa Admin
                                </div>
                              ) : u.status === "ACTIVE" ? (
                                <button
                                  type="button"
                                  className="w-full text-left px-3 py-1.5 text-xs text-[var(--bad)] hover:bg-[var(--bad-bg)] flex items-center gap-2 transition-colors border-t border-[var(--line)] cursor-pointer"
                                  onClick={() => {
                                    setActiveMenuId(null);
                                    onRequestSuspend(u);
                                  }}
                                >
                                  <Icon name="user-x" size={13} />
                                  <span>Khóa tài khoản</span>
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  className="w-full text-left px-3 py-1.5 text-xs text-[var(--ok)] hover:bg-[var(--ok-bg)] flex items-center gap-2 transition-colors border-t border-[var(--line)] cursor-pointer"
                                  onClick={() => {
                                    setActiveMenuId(null);
                                    onReinstate(u);
                                  }}
                                >
                                  <Icon name="user-check" size={13} />
                                  <span>Mở khóa tài khoản</span>
                                </button>
                              )}
                            </div>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
