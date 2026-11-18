import { PERMISSIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import { Icon } from "@/components/common/Icon";
import { Button, Image, Badge, Drawer } from "@/components/ui";
import { formatCurrency, formatDate } from "@/utils/format";
import { useUserDetailQuery } from "../hooks/useUsersQuery";
import { UserStatusBadge } from "./UserStatusBadge";
import { ROLE_LABELS, type User } from "../types/user.types";

export interface UserDetailDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  userId: string | null;
  onViewOrders?: (user: User) => void;
  onViewOrderDetail?: (orderId: string) => void;
  onRequestSuspend?: (user: User) => void;
  onReinstate?: (user: User) => void;
  isPending?: boolean;
}

export function UserDetailDrawer({
  isOpen,
  onClose,
  userId,
  onViewOrders,
  onViewOrderDetail,
  onRequestSuspend,
  onReinstate,
  isPending = false,
}: UserDetailDrawerProps) {
  const { data: user, isLoading } = useUserDetailQuery(userId);
  const { hasPermission } = usePermission();
  const canSuspend = hasPermission(PERMISSIONS.users.suspend);

  if (!isOpen || !userId) return null;

  const isAdmin = user?.role === "ADMIN";

  const footerContent = (
    <>
      <div>
        {user && !isAdmin && canSuspend && (
          user.status === "ACTIVE" ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={isPending}
              onClick={() => onRequestSuspend?.(user as User)}
              className="text-[var(--bad)] hover:bg-[var(--bad-bg)] hover:text-[var(--bad)]"
            >
              <Icon name="user-x" size={13} />
              <span>Khóa tài khoản</span>
            </Button>
          ) : (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={isPending}
              onClick={() => onReinstate?.(user as User)}
            >
              <Icon name="user-check" size={13} />
              <span>Mở khóa tài khoản</span>
            </Button>
          )
        )}
        {isAdmin && (
          <span className="text-[11px] text-[var(--muted)] italic">
            Tài khoản Quản trị viên được bảo vệ
          </span>
        )}
      </div>

      <Button type="button" variant="secondary" onClick={onClose}>
        Đóng
      </Button>
    </>
  );

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      title="Chi tiết người dùng"
      badge={user && <UserStatusBadge status={user.status} />}
      footer={footerContent}
    >
      {isLoading || !user ? (
        <div className="flex flex-col items-center justify-center py-20 text-[var(--muted)] gap-2">
          <span className="w-5 h-5 border-2 border-[var(--accent)] border-t-transparent rounded-full animate-spin" />
          <span>Đang tải thông tin người dùng...</span>
        </div>
      ) : (
        <>
          {/* Profile Card */}
          <div className="flex items-center gap-3.5 p-3.5 rounded-lg border border-[var(--line)] bg-[var(--subtle)]/40">
            <div className="w-12 h-12 rounded-full border border-[var(--line)] bg-[var(--surface)] shrink-0 flex items-center justify-center overflow-hidden font-semibold text-base text-[var(--accent-text)]">
              {user.avatarUrl ? (
                <Image src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover" />
              ) : (
                user.name.charAt(0).toUpperCase()
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-semibold text-sm text-[var(--fg)] truncate">
                {user.name}
              </div>
              <div className="text-xs text-[var(--muted)] truncate">{user.email}</div>
              <div className="flex items-center gap-2 mt-1">
                <Badge tone={isAdmin ? "info" : "neutral"}>
                  {ROLE_LABELS[user.role]}
                </Badge>
                <span className="text-[11px] text-[var(--muted)]">
                  Tham gia {formatDate(user.createdAt)}
                </span>
              </div>
            </div>
          </div>

          {/* Financial & Order KPIs */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-lg border border-[var(--line)] bg-[var(--subtle)]/30">
              <div className="text-[11px] text-[var(--muted)]">Tổng chi tiêu</div>
              <div className="mt-1 text-base font-semibold text-[var(--fg)] tabular-nums">
                {formatCurrency(user.totalSpent || 0)}
              </div>
              <div className="text-[11px] text-[var(--muted)] mt-0.5">Các đơn thành công</div>
            </div>

            <div className="p-3 rounded-lg border border-[var(--line)] bg-[var(--subtle)]/30">
              <div className="text-[11px] text-[var(--muted)]">Tổng số đơn hàng</div>
              <div className="mt-1 text-base font-semibold text-[var(--fg)] tabular-nums">
                {user.orderCount || 0}
              </div>
              <div className="mt-0.5">
                {onViewOrders && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => onViewOrders(user as User)}
                    className="!h-auto !p-0 text-[11px] text-[var(--accent-text)] hover:text-[var(--accent)] hover:underline inline-flex items-center gap-0.5 font-medium cursor-pointer"
                  >
                    <span>Xem tất cả</span>
                    <Icon name="arrow-right" size={11} />
                  </Button>
                )}
              </div>
            </div>
          </div>

          {/* Contact Information */}
          <div className="space-y-2">
            <h3 className="font-semibold text-[13px] text-[var(--fg)]">Thông tin liên hệ</h3>
            <dl className="grid grid-cols-2 gap-2.5 p-3 rounded-lg border border-[var(--line)] bg-[var(--surface)] text-xs">
              <div>
                <dt className="text-[var(--muted)]">Số điện thoại</dt>
                <dd className="font-medium text-[var(--fg)] mt-0.5 font-mono">
                  {user.phone || "Chưa cập nhật"}
                </dd>
              </div>
              <div>
                <dt className="text-[var(--muted)]">Email đăng ký</dt>
                <dd className="font-medium text-[var(--fg)] mt-0.5 truncate">
                  {user.email}
                </dd>
              </div>
            </dl>
          </div>

          {/* Delivery Addresses */}
          <div className="space-y-2">
            <h3 className="font-semibold text-[13px] text-[var(--fg)]">
              Sổ địa chỉ ({user.addresses?.length || 0})
            </h3>

            {!user.addresses?.length ? (
              <p className="p-3 text-center text-[var(--muted)] rounded-lg border border-dashed border-[var(--line)]">
                Khách hàng chưa lưu địa chỉ giao hàng nào.
              </p>
            ) : (
              <div className="space-y-2">
                {user.addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className="p-3 rounded-lg border border-[var(--line)] bg-[var(--surface)] space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-[var(--fg)]">
                        {addr.recipientName}
                      </span>
                      {addr.isDefault && (
                        <Badge tone="info">
                          Mặc định
                        </Badge>
                      )}
                    </div>
                    <div className="text-[var(--muted)] font-mono text-[11px]">
                      {addr.phone}
                    </div>
                    <div className="text-[var(--fg)] leading-relaxed">
                      {addr.street}, {addr.wardName}, {addr.provinceName}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Orders */}
          <div className="space-y-2">
            <h3 className="font-semibold text-[13px] text-[var(--fg)]">
              Đơn hàng gần đây ({user.recentOrders?.length || 0})
            </h3>

            {!user.recentOrders?.length ? (
              <p className="p-3 text-center text-[var(--muted)] rounded-lg border border-dashed border-[var(--line)]">
                Chưa có đơn hàng nào phát sinh.
              </p>
            ) : (
              <div className="rounded-lg border border-[var(--line)] overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[var(--subtle)] text-[var(--muted)] border-b border-[var(--line)]">
                    <tr>
                      <th className="py-2 px-3 font-medium">Mã đơn</th>
                      <th className="py-2 px-3 font-medium">Ngày đặt</th>
                      <th className="py-2 px-3 font-medium text-right">Tổng tiền</th>
                      <th className="py-2 px-3 text-right font-medium">Chi tiết</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--line)]">
                    {user.recentOrders.map((ord) => (
                      <tr key={ord.id} className="hover:bg-[var(--subtle)]/50 transition-colors">
                        <td className="py-2.5 px-3 font-mono font-medium text-[var(--fg)]">
                          #{ord.shortCode}
                        </td>
                        <td className="py-2.5 px-3 text-[var(--muted)]">
                          {formatDate(ord.createdAt)}
                        </td>
                        <td className="py-2.5 px-3 text-right font-medium tabular-nums text-[var(--fg)]">
                          {formatCurrency(ord.total)}
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          {onViewOrderDetail ? (
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => onViewOrderDetail(ord.id)}
                              className="!h-6 !px-2 text-[var(--accent-text)] hover:text-[var(--accent)] font-medium"
                            >
                              Mở đơn
                            </Button>
                          ) : (
                            <span className="text-[var(--muted)] font-mono text-[11px]">{ord.status}</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </Drawer>
  );
}
