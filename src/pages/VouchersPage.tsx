import { useState, useEffect } from "react";
import { useSearchParams } from "react-router";
import { useDebounce } from "@/hooks/useDebounce";
import { usePagination } from "@/hooks/usePagination";
import {
  VoucherKpiCards,
  VouchersFilterBar,
  VouchersTable,
  VoucherDialog,
  useVouchersQuery,
  useVoucherKpisQuery,
  useVoucherCountsQuery,
  useVoucherMutations,
  type Voucher,
  type VoucherFormValues,
} from "@/features/vouchers";

const STATUS_TABS = [
  { key: "", label: "Tất cả" },
  { key: "ACTIVE", label: "Đang diễn ra" },
  { key: "UPCOMING", label: "Sắp diễn ra" },
  { key: "EXPIRED", label: "Hết hạn" },
  { key: "DISABLED", label: "Tạm ngưng" },
] as const;

export function VouchersPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const currentStatus = searchParams.get("status") || "";
  const currentDiscountType = searchParams.get("discountType") || "";

  const [searchQuery, setSearchQuery] = useState(searchParams.get("q") || "");
  const debouncedSearch = useDebounce(searchQuery, 250);

  // Synchronize debounced search query with URL search params (?q=...)
  useEffect(() => {
    const currentQ = searchParams.get("q") || "";
    if (currentQ === debouncedSearch) return;

    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (debouncedSearch) {
          next.set("q", debouncedSearch);
        } else {
          next.delete("q");
        }
        return next;
      },
      { replace: true }
    );
  }, [debouncedSearch, searchParams, setSearchParams]);

  // Dialog State
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedVoucher, setSelectedVoucher] = useState<Voucher | null>(null);

  // Queries
  const pagination = usePagination(
    JSON.stringify([currentStatus, currentDiscountType, debouncedSearch]),
  );
  const { data: vouchersPage, isLoading: isVouchersLoading } = useVouchersQuery({
    status: currentStatus,
    discountType: currentDiscountType,
    query: debouncedSearch,
    page: pagination.page,
    limit: pagination.limit,
  });
  pagination.fit(vouchersPage?.totalPages);
  const vouchers = vouchersPage?.items ?? [];

  const {
    data: kpis = {
      activeCount: 0,
      totalUsedCount: 0,
      totalRevenueDriven: 0,
      totalDiscountAmount: 0,
    },
    isLoading: isKpisLoading,
  } = useVoucherKpisQuery();

  const {
    data: statusCounts = {
      "": 0,
      ACTIVE: 0,
      UPCOMING: 0,
      EXPIRED: 0,
      DISABLED: 0,
    },
  } = useVoucherCountsQuery();

  // Mutations
  const { createVoucher, updateVoucher, toggleStatus, deleteVoucher, isPending } =
    useVoucherMutations();

  // URL Query Sync Handlers
  const handleStatusChange = (status: string) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (status) {
        next.set("status", status);
      } else {
        next.delete("status");
      }
      return next;
    });
  };

  const handleDiscountTypeChange = (discountType: string) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (discountType) {
        next.set("discountType", discountType);
      } else {
        next.delete("discountType");
      }
      return next;
    });
  };

  // Dialog & Actions
  const handleOpenCreateDialog = () => {
    setSelectedVoucher(null);
    setIsDialogOpen(true);
  };

  const handleEditVoucher = (voucher: Voucher) => {
    setSelectedVoucher(voucher);
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setSelectedVoucher(null);
  };

  const handleSubmitVoucher = async (formData: VoucherFormValues) => {
    if (selectedVoucher) {
      await updateVoucher.mutateAsync({
        id: selectedVoucher.id,
        data: formData,
      });
    } else {
      await createVoucher.mutateAsync(formData);
    }
    handleCloseDialog();
  };

  const handleToggleStatus = async (voucher: Voucher) => {
    await toggleStatus.mutateAsync(voucher.id);
  };

  const handleDeleteVoucher = async (voucher: Voucher) => {
    await deleteVoucher.mutateAsync(voucher.id);
  };

  return (
    <div className="space-y-4 max-w-[1400px] mx-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <nav className="text-xs text-[var(--muted)] flex items-center gap-1.5 mb-1">
            <span>Catalog &amp; Khuyến mãi</span>
            <span>/</span>
            <span className="text-[var(--fg)] font-medium">Voucher &amp; Giảm giá</span>
          </nav>
          <h1 className="text-lg font-semibold tracking-tight text-[var(--fg)]">
            Quản lý Voucher &amp; Giảm giá
          </h1>
          <p className="text-xs text-[var(--muted)] mt-0.5">
            Thiết lập chương trình khuyến mãi, mã ưu đãi và theo dõi hiệu quả bán hàng
          </p>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <VoucherKpiCards kpis={kpis} isLoading={isKpisLoading} />

      {/* Status Tabs & Filters Card */}
      <div className="space-y-3">
        {/* Status Tabs */}
        <div
          role="tablist"
          aria-label="Lọc voucher theo trạng thái"
          className="flex items-center gap-1 border-b border-[var(--line)] overflow-x-auto"
        >
          {STATUS_TABS.map((tab) => {
            const isSelected = currentStatus === tab.key;
            const count = statusCounts[tab.key] ?? 0;
            return (
              <button
                key={tab.key}
                role="tab"
                type="button"
                aria-selected={isSelected}
                onClick={() => handleStatusChange(tab.key)}
                className={`relative inline-flex items-center gap-1.5 h-9 px-3 text-[13px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  isSelected
                    ? "text-[var(--fg)] font-semibold"
                    : "text-[var(--muted)] hover:text-[var(--fg)]"
                }`}
              >
                <span>{tab.label}</span>
                <span className="text-xs font-mono tabular-nums text-[var(--muted)]">
                  {count}
                </span>
                {isSelected && (
                  <span
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-[var(--accent)]"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Filter Bar (Search, Select & CTA) */}
        <VouchersFilterBar
          query={searchQuery}
          onQueryChange={setSearchQuery}
          discountType={currentDiscountType}
          onDiscountTypeChange={handleDiscountTypeChange}
          onCreateClick={handleOpenCreateDialog}
        />
      </div>

      {/* Data Table */}
      <VouchersTable
        vouchers={vouchers}
        total={vouchersPage?.total ?? 0}
        page={pagination.page}
        limit={pagination.limit}
        onPageChange={pagination.setPage}
        onLimitChange={pagination.setLimit}
        isLoading={isVouchersLoading}
        onEditVoucher={handleEditVoucher}
        onToggleStatus={handleToggleStatus}
        onDeleteVoucher={handleDeleteVoucher}
      />

      {/* Create / Edit Dialog */}
      <VoucherDialog
        isOpen={isDialogOpen}
        onClose={handleCloseDialog}
        voucher={selectedVoucher}
        onSubmit={handleSubmitVoucher}
        isSubmitting={isPending}
      />
    </div>
  );
}
