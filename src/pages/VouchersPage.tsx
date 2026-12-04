import { useState, useEffect } from "react";
import { PERMISSIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import { usePagination } from "@/hooks/usePagination";
import { useUrlFilters } from "@/hooks/useUrlFilters";
import { useUrlSelection } from "@/hooks/useUrlSelection";
import { StatusTabs } from "@/components/ui";
import {
  VoucherKpiCards,
  VouchersFilterBar,
  VouchersTable,
  VoucherDialog,
  useVouchersQuery,
  useVoucherKpisQuery,
  useVoucherCountsQuery,
  useVoucherDetailQuery,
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
  const { hasPermission } = usePermission();
  const canCreate = hasPermission(PERMISSIONS.vouchers.create);

  const { filters, setFilter } = useUrlFilters<{
    status: string;
    discountType: string;
    q: string;
  }>({
    defaultValues: { status: "", discountType: "", q: "" },
  });

  // Dialog State (create modal or ?voucherId= deep-link edit)
  const [voucherIdFromUrl, setVoucherIdParam] = useUrlSelection("voucherId");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

  // Queries
  const pagination = usePagination(
    JSON.stringify([filters.status, filters.discountType, filters.q]),
  );
  const { data: vouchersPage, isLoading: isVouchersLoading } = useVouchersQuery({
    status: filters.status,
    discountType: filters.discountType,
    query: filters.q,
    page: pagination.page,
    limit: pagination.limit,
  });

  useEffect(() => {
    pagination.fit(vouchersPage?.totalPages);
  }, [pagination.fit, vouchersPage?.totalPages]);

  const vouchers = vouchersPage?.items ?? [];
  const matchedVoucher = voucherIdFromUrl
    ? vouchers.find((v) => v.id === voucherIdFromUrl) ?? null
    : null;

  const { data: fetchedVoucher, isError: isVoucherDetailError } =
    useVoucherDetailQuery(voucherIdFromUrl, {
      enabled: Boolean(voucherIdFromUrl) && !matchedVoucher,
    });
  const selectedVoucher = matchedVoucher ?? fetchedVoucher ?? null;
  const isDialogOpen = isCreateDialogOpen || Boolean(voucherIdFromUrl && selectedVoucher);

  useEffect(() => {
    if (voucherIdFromUrl && !matchedVoucher && isVoucherDetailError) {
      setVoucherIdParam(null);
    }
  }, [voucherIdFromUrl, matchedVoucher, isVoucherDetailError, setVoucherIdParam]);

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
  const {
    createVoucher,
    updateVoucher,
    toggleStatus,
    deleteVoucher,
    notifyVoucher,
    isPending,
  } = useVoucherMutations();

  // Dialog & Actions
  const handleOpenCreateDialog = () => {
    setVoucherIdParam(null);
    setIsCreateDialogOpen(true);
  };

  const handleEditVoucher = (voucher: Voucher) => {
    setIsCreateDialogOpen(false);
    setVoucherIdParam(voucher.id);
  };

  const handleCloseDialog = () => {
    setIsCreateDialogOpen(false);
    setVoucherIdParam(null);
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

  const handleNotifyVoucher = async (voucher: Voucher) => {
    await notifyVoucher.mutateAsync(voucher.id);
  };

  return (
    <div className="flex-1 flex flex-col space-y-4 min-h-0">
      {/* Page Header */}
      <div className="shrink-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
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
      <div className="shrink-0">
        <VoucherKpiCards kpis={kpis} isLoading={isKpisLoading} />
      </div>

      {/* Status Tabs & Filters Card */}
      <div className="shrink-0 space-y-3">
        {/* Status Tabs */}
        <StatusTabs
          tabs={STATUS_TABS}
          activeKey={filters.status}
          onTabChange={(status) => setFilter("status", status)}
          getBadgeCount={(k) => statusCounts[k]}
          ariaLabel="Lọc voucher theo trạng thái"
        />

        {/* Filter Bar (Search, Select & CTA) */}
        <VouchersFilterBar
          query={filters.q}
          onQueryChange={(q) => setFilter("q", q)}
          discountType={filters.discountType}
          onDiscountTypeChange={(discountType) => setFilter("discountType", discountType)}
          onCreateClick={canCreate ? handleOpenCreateDialog : undefined}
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
        isNotifying={notifyVoucher.isPending}
        onEditVoucher={handleEditVoucher}
        onToggleStatus={handleToggleStatus}
        onDeleteVoucher={handleDeleteVoucher}
        onNotifyVoucher={handleNotifyVoucher}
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
