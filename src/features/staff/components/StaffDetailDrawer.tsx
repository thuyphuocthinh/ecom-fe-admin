import { Icon } from "@/components/common/Icon";
import { Button, Image, Badge, Drawer } from "@/components/ui";
import { formatDate } from "@/utils/format";
import { useStaffDetailQuery } from "../hooks/useStaffQuery";
import { UserStatusBadge } from "@/features/users/components/UserStatusBadge";
import { STAFF_ROLE_LABELS, type StaffUser } from "../types/staff.types";

export interface StaffDetailDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  staffId: string | null;
  onRequestSuspend?: (staff: StaffUser) => void;
  onReinstate?: (staff: StaffUser) => void;
  isPending?: boolean;
}

export function StaffDetailDrawer({
  isOpen,
  onClose,
  staffId,
  onRequestSuspend,
  onReinstate,
  isPending = false,
}: StaffDetailDrawerProps) {
  const { data: staff, isLoading } = useStaffDetailQuery(staffId);

  if (!isOpen || !staffId) return null;

  const isProtected =
    staff?.role === "SUPER_ADMIN" || staff?.role === "ADMIN";

  const footerContent = (
    <>
      <div>
        {staff && !isProtected && (
          staff.status === "ACTIVE" ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={isPending}
              onClick={() => onRequestSuspend?.(staff as StaffUser)}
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
              onClick={() => onReinstate?.(staff as StaffUser)}
            >
              <Icon name="user-check" size={13} />
              <span>Mở khóa tài khoản</span>
            </Button>
          )
        )}
        {isProtected && (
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
      title="Chi tiết tài khoản nhân sự"
      badge={staff && <UserStatusBadge status={staff.status} />}
      footer={footerContent}
    >
      {isLoading || !staff ? (
        <div className="flex flex-col items-center justify-center py-20 text-[var(--muted)] gap-2">
          <span className="w-5 h-5 border-2 border-[var(--accent)] border-t-transparent rounded-full animate-spin" />
          <span>Đang tải thông tin nhân sự...</span>
        </div>
      ) : (
        <>
          {/* Profile Card */}
          <div className="flex items-center gap-3.5 p-3.5 rounded-lg border border-[var(--line)] bg-[var(--subtle)]/40">
            <div className="w-12 h-12 rounded-full border border-[var(--line)] bg-[var(--surface)] shrink-0 flex items-center justify-center overflow-hidden font-semibold text-base text-[var(--accent-text)]">
              {staff.avatarUrl ? (
                <Image
                  src={staff.avatarUrl}
                  alt={staff.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                staff.name.charAt(0).toUpperCase()
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-semibold text-sm text-[var(--fg)] truncate">
                {staff.name}
              </div>
              <div className="text-xs text-[var(--muted)] truncate">
                {staff.email}
              </div>
              <div className="flex items-center gap-2 mt-1">
                <Badge tone={isProtected ? "info" : "neutral"}>
                  {STAFF_ROLE_LABELS[staff.role] || staff.roleName || staff.role}
                </Badge>
                <span className="text-[11px] text-[var(--muted)]">
                  Tham gia {formatDate(staff.createdAt)}
                </span>
              </div>
            </div>
          </div>

          {/* Contact Information */}
          <div className="space-y-2">
            <h3 className="font-semibold text-[13px] text-[var(--fg)]">
              Thông tin liên hệ
            </h3>
            <dl className="grid grid-cols-2 gap-2.5 p-3 rounded-lg border border-[var(--line)] bg-[var(--surface)] text-xs">
              <div>
                <dt className="text-[var(--muted)]">Số điện thoại</dt>
                <dd className="font-medium text-[var(--fg)] mt-0.5 font-mono">
                  {staff.phone || "Chưa cập nhật"}
                </dd>
              </div>
              <div>
                <dt className="text-[var(--muted)]">Email công ty</dt>
                <dd className="font-medium text-[var(--fg)] mt-0.5 truncate">
                  {staff.email}
                </dd>
              </div>
            </dl>
          </div>

          {/* Permissions / Quyền hạn hạt nhân */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-[13px] text-[var(--fg)]">
                Quyền hạn hạt nhân ({staff.permissions?.length || 0})
              </h3>
              <span className="text-[11px] text-[var(--muted)]">
                Gộp từ các vai trò được phân công
              </span>
            </div>

            {!staff.permissions?.length ? (
              <p className="p-3 text-center text-[var(--muted)] rounded-lg border border-dashed border-[var(--line)] text-xs">
                Nhân viên chưa được gán quyền hạt nhân nào.
              </p>
            ) : (
              <div className="flex flex-wrap gap-1.5 p-3 rounded-lg border border-[var(--line)] bg-[var(--surface)] max-h-48 overflow-y-auto">
                {staff.permissions.map((perm) => (
                  <Badge key={perm} tone="neutral" className="text-[11px] font-mono">
                    {perm}
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Active Sessions */}
          <div className="space-y-2">
            <h3 className="font-semibold text-[13px] text-[var(--fg)]">
              Phiên đăng nhập hoạt động ({staff.sessions?.length || 0})
            </h3>

            {!staff.sessions?.length ? (
              <p className="p-3 text-center text-[var(--muted)] rounded-lg border border-dashed border-[var(--line)] text-xs">
                Không có phiên đăng nhập nào đang hoạt động.
              </p>
            ) : (
              <div className="space-y-1.5">
                {staff.sessions.map((sess) => (
                  <div
                    key={sess.id}
                    className="p-2.5 rounded-lg border border-[var(--line)] bg-[var(--surface)] text-xs flex items-center justify-between"
                  >
                    <div>
                      <div className="font-medium text-[var(--fg)] truncate max-w-[280px]">
                        {sess.userAgent || "Thiết bị không xác định"}
                      </div>
                      <div className="text-[11px] text-[var(--muted)] font-mono mt-0.5">
                        IP: {sess.ipAddress || "—"}
                      </div>
                    </div>
                    <div className="text-right text-[11px] text-[var(--muted)]">
                      {formatDate(sess.createdAt)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </Drawer>
  );
}
