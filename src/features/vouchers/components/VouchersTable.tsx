import { useState, useMemo } from "react";
import { toast } from "sonner";
import { Icon } from "@/components/common/Icon";
import {
  Button,
  Checkbox,
  ConfirmDialog,
  DropdownMenu,
  Pagination,
  type DropdownMenuItem,
} from "@/components/ui";
import { formatCurrency, formatDate, formatNumber } from "@/utils/format";
import { VoucherStatusBadge } from "./VoucherStatusBadge";
import {
  VOUCHER_SCOPE_LABELS,
  type Voucher,
} from "../types/voucher.types";

export interface VouchersTableProps {
  vouchers: Voucher[];
  isLoading?: boolean;
  onEditVoucher: (voucher: Voucher) => void;
  onToggleStatus: (voucher: Voucher) => void;
  onDeleteVoucher: (voucher: Voucher) => void;
  page?: number;
  limit?: number;
  onPageChange?: (page: number) => void;
  onLimitChange?: (limit: number) => void;
}

export function VouchersTable({
  vouchers,
  isLoading,
  onEditVoucher,
  onToggleStatus,
  onDeleteVoucher,
  page: controlledPage,
  limit: controlledLimit,
  onPageChange,
  onLimitChange,
}: VouchersTableProps) {
  const [internalPage, setInternalPage] = useState(1);
  const [internalLimit, setInternalLimit] = useState(10);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [voucherToDelete, setVoucherToDelete] = useState<Voucher | null>(null);

  const rawCurrentPage = controlledPage ?? internalPage;
  const currentLimit = controlledLimit ?? internalLimit;

  // Derive safe page index directly during render to prevent double render cycle
  const totalPages = Math.max(1, Math.ceil(vouchers.length / currentLimit));
  const currentPage = controlledPage !== undefined ? controlledPage : Math.min(rawCurrentPage, totalPages);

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

  // Slicing for client-side pagination
  const paginatedVouchers = useMemo(() => {
    if (controlledPage !== undefined) {
      return vouchers;
    }
    const start = (currentPage - 1) * currentLimit;
    return vouchers.slice(start, start + currentLimit);
  }, [vouchers, controlledPage, currentPage, currentLimit]);

  const allSelected =
    paginatedVouchers.length > 0 &&
    selectedIds.length === paginatedVouchers.length;

  const isIndeterminate =
    selectedIds.length > 0 && selectedIds.length < paginatedVouchers.length;

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(paginatedVouchers.map((v) => v.id));
    }
  };

  const toggleSelectRow = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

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
      case "FREE_SHIPPING":
        return (
          <div>
            <span className="font-semibold text-sky-600 dark:text-sky-400">
              Miễn phí vận chuyển
            </span>
            {v.discountValue > 0 && (
              <span className="block text-[11px] text-[var(--muted)]">
                Tối đa {formatCurrency(v.discountValue)}
              </span>
            )}
          </div>
        );
    }
  };

  return (
    <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[var(--fg)] shadow-xs">
      {/* Bulk Action Toolbar */}
      {selectedIds.length > 0 && (
        <div className="flex items-center justify-between px-3 py-2 bg-[var(--subtle)] border-b border-[var(--line)] text-xs">
          <span className="font-medium text-[var(--fg)]">
            Đã chọn <strong className="text-[var(--accent)]">{selectedIds.length}</strong> voucher
          </span>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => setSelectedIds([])}
            className="text-xs !py-1 !px-2 cursor-pointer"
          >
            Bỏ chọn
          </Button>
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
                  aria-label="Chọn tất cả voucher"
                />
              </th>
              <th className="py-2.5 px-3 font-semibold text-[var(--fg)]">
                Mã & Chiến dịch
              </th>
              <th className="py-2.5 px-3">Mức giảm</th>
              <th className="py-2.5 px-3">Điều kiện áp dụng</th>
              <th className="py-2.5 px-3">Lượt dùng</th>
              <th className="py-2.5 px-3">Thời hạn</th>
              <th className="py-2.5 px-3">Trạng thái</th>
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
                  Đang tải danh sách voucher…
                </td>
              </tr>
            ) : vouchers.length === 0 ? (
              <tr>
                <td
                  colSpan={8}
                  className="py-12 text-center text-xs text-[var(--muted)]"
                >
                  Không tìm thấy voucher nào phù hợp.
                </td>
              </tr>
            ) : (
              paginatedVouchers.map((v) => {
                const isSelected = selectedIds.includes(v.id);
                const percentUsed =
                  v.usageLimit > 0
                    ? Math.min(100, Math.round((v.usedCount / v.usageLimit) * 100))
                    : 0;

                const menuItems: DropdownMenuItem[] = [
                  {
                    key: "edit",
                    label: "Chỉnh sửa thông tin",
                    icon: <Icon name="pencil" size={13} className="text-[var(--muted)]" />,
                    onClick: () => onEditVoucher(v),
                  },
                  {
                    key: "copy",
                    label: "Sao chép mã voucher",
                    icon: <Icon name="download" size={13} className="text-[var(--muted)]" />,
                    onClick: () => handleCopyCode(v.code),
                  },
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
                  {
                    key: "delete",
                    label: "Xóa voucher",
                    icon: <Icon name="trash" size={13} />,
                    danger: true,
                    dividerBefore: true,
                    onClick: () => setVoucherToDelete(v),
                  },
                ];

                return (
                  <tr
                    key={v.id}
                    className={`hover:bg-[var(--subtle)] transition-colors ${
                      isSelected ? "bg-[var(--accent-soft)]/40" : ""
                    }`}
                  >
                    {/* Checkbox */}
                    <td className="py-2.5 px-3 text-center">
                      <Checkbox
                        checked={isSelected}
                        onChange={() => toggleSelectRow(v.id)}
                        aria-label={`Chọn voucher ${v.code}`}
                      />
                    </td>

                    {/* Code & Campaign Name */}
                    <td className="py-2.5 px-3">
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
                    </td>

                    {/* Discount Value */}
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      {getDiscountDisplay(v)}
                    </td>

                    {/* Condition */}
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <p className="text-[var(--fg)] font-medium">
                        Đơn từ {formatCurrency(v.minOrderValue)}
                      </p>
                      <p className="text-[11px] text-[var(--muted)]">
                        {VOUCHER_SCOPE_LABELS[v.scope] || v.scope}
                      </p>
                    </td>

                    {/* Usage Progress */}
                    <td className="py-2.5 px-3 whitespace-nowrap min-w-[130px]">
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
                    </td>

                    {/* Date Range */}
                    <td className="py-2.5 px-3 whitespace-nowrap tabular-nums text-[var(--muted)] text-[11px]">
                      <p>{formatDate(v.startDate)}</p>
                      <p>đến {formatDate(v.endDate)}</p>
                    </td>

                    {/* Status Badge */}
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <VoucherStatusBadge status={v.status} />
                    </td>

                    {/* Row Actions Menu */}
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
                            aria-label={`Thao tác cho voucher ${v.code}`}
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
        total={vouchers.length}
        onPageChange={handlePageChange}
        onLimitChange={handleLimitChange}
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
    </div>
  );
}
