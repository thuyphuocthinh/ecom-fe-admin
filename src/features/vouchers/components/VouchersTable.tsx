import { useState } from "react";
import { toast } from "sonner";
import { PERMISSIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import { Icon } from "@/components/common/Icon";
import {
  Button,
  ConfirmDialog,
  DropdownMenu,
  Pagination,
  Table,
  type DropdownMenuItem,
} from "@/components/ui";
import { formatCurrency, formatDate, formatNumber } from "@/utils/format";
import { VoucherStatusBadge } from "./VoucherStatusBadge";
import type { Voucher } from "../types/voucher.types";

export interface VouchersTableProps {
  vouchers: Voucher[];
  isLoading?: boolean;
  isNotifying?: boolean;
  onEditVoucher: (voucher: Voucher) => void;
  onToggleStatus: (voucher: Voucher) => void;
  onDeleteVoucher: (voucher: Voucher) => void;
  onNotifyVoucher?: (voucher: Voucher) => Promise<void> | void;
  /** Rows of all pages that match: the backend counts them */
  total: number;
  page: number;
  limit: number;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
}

export function VouchersTable({
  vouchers,
  isLoading,
  isNotifying = false,
  onEditVoucher,
  onToggleStatus,
  onDeleteVoucher,
  onNotifyVoucher,
  total,
  page,
  limit,
  onPageChange,
  onLimitChange,
}: VouchersTableProps) {
  const { hasPermission } = usePermission();
  const canUpdate = hasPermission(PERMISSIONS.vouchers.update);
  const canDelete = hasPermission(PERMISSIONS.vouchers.delete);

  const [voucherToDelete, setVoucherToDelete] = useState<Voucher | null>(null);
  const [voucherToNotify, setVoucherToNotify] = useState<Voucher | null>(null);

  const handleCopyCode = async (code: string) => {
    try {
      if (typeof navigator !== "undefined" && navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(code);
        toast.success(`Đã sao chép mã "${code}" vào bộ nhớ tạm`);
      } else {
        toast.error("Trình duyệt không hỗ trợ sao chép vào bộ nhớ tạm.");
      }
    } catch {
      toast.error("Không thể sao chép mã vào bộ nhớ tạm.");
    }
  };

  const handleConfirmDelete = () => {
    if (voucherToDelete) {
      onDeleteVoucher(voucherToDelete);
      setVoucherToDelete(null);
    }
  };

  const handleConfirmNotify = async () => {
    if (voucherToNotify && onNotifyVoucher) {
      await onNotifyVoucher(voucherToNotify);
      setVoucherToNotify(null);
    }
  };

  const getDiscountDisplay = (v: Voucher) => {
    switch (v.discountType) {
      case "PERCENTAGE":
        return (
          <div>
            <span className="font-semibold text-[var(--accent)]">
              Giảm {v.discountValue}%
            </span>
            {v.maxDiscountAmount && v.maxDiscountAmount > 0 && (
              <span className="block text-[11px] text-[var(--muted)]">
                Tối đa {formatCurrency(v.maxDiscountAmount)}
              </span>
            )}
          </div>
        );
      case "FIXED_AMOUNT":
        return (
          <span className="font-semibold text-[var(--ok)]">
            Giảm {formatCurrency(v.discountValue)}
          </span>
        );
    }
  };

  return (
    <Table items={vouchers} key={`${page}-${limit}`} className="flex-1 min-h-0">
      {/* Bulk Action Toolbar */}
      <Table.BulkBar>
        {({ selectedCount, clearSelection }) => (
          <>
            <span className="font-medium text-[var(--fg)]">
              Đã chọn <strong className="text-[var(--accent)]">{selectedCount}</strong> voucher
            </span>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={clearSelection}
              className="text-xs !py-1 !px-2 cursor-pointer"
            >
              Bỏ chọn
            </Button>
          </>
        )}
      </Table.BulkBar>

      {/* Table Container */}
      <Table.Container>
        <Table.Header>
          <Table.Head type="select" ariaLabel="Chọn tất cả voucher" />
          <Table.Head className="font-semibold text-[var(--fg)]">
            Mã & Chiến dịch
          </Table.Head>
          <Table.Head>Mức giảm</Table.Head>
          <Table.Head>Điều kiện áp dụng</Table.Head>
          <Table.Head>Lượt dùng</Table.Head>
          <Table.Head>Thời hạn</Table.Head>
          <Table.Head>Trạng thái</Table.Head>
          <Table.Head className="text-right">Thao tác</Table.Head>
        </Table.Header>

        <Table.Body
          isLoading={isLoading}
          loadingMessage="Đang tải danh sách voucher…"
          emptyMessage="Không tìm thấy voucher nào phù hợp."
          colSpan={8}
        >
          {(v: Voucher) => {
            const percentUsed =
              v.usageLimit > 0
                ? Math.min(100, Math.round((v.usedCount / v.usageLimit) * 100))
                : 0;

            const menuItems: DropdownMenuItem[] = [
              ...(canUpdate
                ? [
                    {
                      key: "edit",
                      label: "Chỉnh sửa thông tin",
                      icon: <Icon name="pencil" size={13} className="text-[var(--muted)]" />,
                      onClick: () => onEditVoucher(v),
                    },
                  ]
                : []),
              {
                key: "copy",
                label: "Sao chép mã voucher",
                icon: <Icon name="download" size={13} className="text-[var(--muted)]" />,
                onClick: () => handleCopyCode(v.code),
              },
              ...(canUpdate &&
              onNotifyVoucher &&
              (v.status === "ACTIVE" || v.status === "UPCOMING")
                ? [
                    {
                      key: "notify",
                      label: "Gửi thông báo tới khách",
                      icon: (
                        <Icon
                          name="bell"
                          size={13}
                          className="text-[var(--accent-text)]"
                        />
                      ),
                      onClick: () => setVoucherToNotify(v),
                    },
                  ]
                : []),
              ...(canUpdate
                ? [
                    {
                      key: "toggle",
                      label:
                        v.status === "DISABLED"
                          ? "Kích hoạt áp dụng"
                          : "Tạm ngưng voucher",
                      icon: (
                        <Icon
                          name={v.status === "DISABLED" ? "check" : "x"}
                          size={13}
                          className={v.status === "DISABLED" ? "text-[var(--ok)]" : "text-[var(--muted)]"}
                        />
                      ),
                      dividerBefore: true,
                      onClick: () => onToggleStatus(v),
                    },
                  ]
                : []),
              ...(canDelete
                ? [
                    {
                      key: "delete",
                      label: "Xóa voucher",
                      icon: <Icon name="trash" size={13} />,
                      danger: true,
                      dividerBefore: true,
                      onClick: () => setVoucherToDelete(v),
                    },
                  ]
                : []),
            ];

            return (
              <Table.Row key={v.id} id={v.id}>
                {/* Checkbox */}
                <Table.Cell
                  type="select"
                  itemId={v.id}
                  ariaLabel={`Chọn voucher ${v.code}`}
                />

                {/* Code & Campaign Name */}
                <Table.Cell>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-[13px] text-[var(--fg)] tracking-wide bg-[var(--subtle)] px-2 py-0.5 rounded border border-[var(--line)]">
                      {v.code}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyCode(v.code)}
                      title="Sao chép mã"
                      aria-label={`Sao chép mã ${v.code}`}
                      className="text-[var(--muted)] hover:text-[var(--fg)] p-1 rounded hover:bg-[var(--subtle)] cursor-pointer transition-colors"
                    >
                      <Icon name="download" size={12} />
                    </button>
                  </div>
                  <p className="font-medium text-[var(--fg)] text-xs mt-1 truncate max-w-[200px]">
                    {v.name}
                  </p>
                </Table.Cell>

                {/* Discount Value */}
                <Table.Cell className="whitespace-nowrap">
                  {getDiscountDisplay(v)}
                </Table.Cell>

                {/* Condition */}
                <Table.Cell className="whitespace-nowrap">
                  <p className="text-[var(--fg)] font-medium">
                    Đơn từ {formatCurrency(v.minOrderValue)}
                  </p>
                </Table.Cell>

                {/* Usage Progress */}
                <Table.Cell className="whitespace-nowrap min-w-[130px]">
                  <div className="flex items-center justify-between text-[11px] mb-1">
                    <span className="font-medium text-[var(--fg)] tabular-nums">
                      {formatNumber(v.usedCount)} / {formatNumber(v.usageLimit)}
                    </span>
                    <span className="text-[var(--muted)] tabular-nums">
                      {percentUsed}%
                    </span>
                  </div>
                  <div className="w-full bg-[var(--subtle)] h-1.5 rounded-full overflow-hidden border border-[var(--line)]">
                    <div
                      className={`h-full transition-all duration-300 ${
                        percentUsed >= 95
                          ? "bg-[var(--bad)]"
                          : percentUsed >= 75
                            ? "bg-[var(--warn)]"
                            : "bg-[var(--accent)]"
                      }`}
                      style={{ width: `${percentUsed}%` }}
                    />
                  </div>
                </Table.Cell>

                {/* Date Range */}
                <Table.Cell className="whitespace-nowrap tabular-nums text-[var(--muted)] text-[11px]">
                  <p>{formatDate(v.startDate)}</p>
                  <p>đến {formatDate(v.endDate)}</p>
                </Table.Cell>

                {/* Status Badge */}
                <Table.Cell className="whitespace-nowrap">
                  <VoucherStatusBadge status={v.status} />
                </Table.Cell>

                {/* Row Actions Menu */}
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
                        aria-label={`Thao tác cho voucher ${v.code}`}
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

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={Boolean(voucherToDelete)}
        onClose={() => setVoucherToDelete(null)}
        onConfirm={handleConfirmDelete}
        variant="delete"
        title="Xác nhận xóa voucher"
        confirmText="Xác nhận xóa"
        description={
          voucherToDelete ? (
            <>
              Bạn có chắc chắn muốn xóa voucher{" "}
              <strong className="font-mono text-[var(--accent)]">
                {voucherToDelete.code}
              </strong>{" "}
              ({voucherToDelete.name})? Toàn bộ thiết lập và quyền sử dụng mã này sẽ bị hủy bỏ vĩnh viễn.
            </>
          ) : undefined
        }
      />

      {/* Broadcast Notification Confirmation Dialog */}
      <ConfirmDialog
        isOpen={Boolean(voucherToNotify)}
        onClose={() => {
          if (!isNotifying) setVoucherToNotify(null);
        }}
        onConfirm={handleConfirmNotify}
        isLoading={isNotifying}
        variant="info"
        icon="bell"
        title="Gửi thông báo voucher tới khách hàng?"
        confirmText="Gửi thông báo"
        description={
          voucherToNotify ? (
            <>
              Bạn muốn gửi thông báo về mã{" "}
              <strong className="font-mono text-[var(--accent)]">
                {voucherToNotify.code}
              </strong>{" "}
              ({voucherToNotify.name}) tới tất cả khách hàng đang hoạt động?
            </>
          ) : undefined
        }
      />
    </Table>
  );
}
