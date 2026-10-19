import { useState } from "react";
import { useSearchParams } from "react-router";
import { Icon } from "@/components/common/Icon";
import { Button } from "@/components/ui/Button";
import {
  InventoryStatsGrid,
  InventoryFilterBar,
  InventoryTable,
  AdjustStockDialog,
  useInventoryQuery,
  useInventoryStatsQuery,
  useAdjustStockMutation,
  exportInventoryToCsv,
  type InventoryItem,
  type InventoryStatusFilter,
} from "@/features/inventory";

import { useDebounce } from "@/hooks/useDebounce";
import { usePagination } from "@/hooks/usePagination";

export function InventoryPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const currentStatus = (searchParams.get("status") || "") as InventoryStatusFilter;

  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebounce(searchQuery, 250);
  const [adjustItem, setAdjustItem] = useState<InventoryItem | null>(null);

  // Queries
  const pagination = usePagination(JSON.stringify([currentStatus, debouncedSearch]));
  const { data: itemsPage, isLoading } = useInventoryQuery({
    status: currentStatus,
    query: debouncedSearch,
    page: pagination.page,
    limit: pagination.limit,
  });
  pagination.fit(itemsPage?.totalPages);
  const items = itemsPage?.items ?? [];

  const {
    data: stats = {
      totalSkus: 0,
      totalStock: 0,
      lowStockCount: 0,
      outOfStockCount: 0,
    },
    isLoading: isStatsLoading,
  } = useInventoryStatsQuery();

  // Mutation
  const adjustStockMutation = useAdjustStockMutation();

  const handleStatusChange = (status: InventoryStatusFilter) => {
    setSearchParams(status ? { status } : {});
  };

  const handleAdjustClick = (item: InventoryItem) => {
    setAdjustItem(item);
  };

  const handleConfirmAdjust = async (totalStock: number) => {
    if (!adjustItem) return;
    await adjustStockMutation.mutateAsync({
      skuId: adjustItem.id,
      totalStock,
    });
    setAdjustItem(null);
  };

  const handleExportCsv = () => {
    exportInventoryToCsv(items);
  };

  return (
    <div className="space-y-4 max-w-[1400px] mx-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <nav className="text-xs text-[var(--muted)] flex items-center gap-1.5 mb-1">
            <span>Catalog</span>
            <span>/</span>
            <span className="text-[var(--fg)] font-medium">Tồn kho</span>
          </nav>
          <h1 className="text-lg font-semibold tracking-tight text-[var(--fg)]">
            Tồn kho
          </h1>
          <p className="text-xs text-[var(--muted)] mt-0.5">
            Số lượng thực tế, đang giữ chỗ và có thể bán theo từng SKU.
          </p>
        </div>

        <div>
          <Button
            variant="secondary"
            size="sm"
            onClick={handleExportCsv}
            disabled={items.length === 0}
            className="flex items-center gap-1.5"
            aria-label="Xuất CSV tồn kho"
          >
            <Icon name="download" size={14} />
            <span>Xuất CSV</span>
          </Button>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <InventoryStatsGrid stats={stats} isLoading={isStatsLoading} />

      {/* Filter Bar (Tabs & Search) */}
      <InventoryFilterBar
        currentStatus={currentStatus}
        onStatusChange={handleStatusChange}
        statusCounts={{
          all: stats.totalSkus,
          low: stats.lowStockCount,
          out: stats.outOfStockCount,
        }}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      {/* Inventory Table */}
      <InventoryTable
        items={items}
        total={itemsPage?.total ?? 0}
        page={pagination.page}
        limit={pagination.limit}
        onPageChange={pagination.setPage}
        onLimitChange={pagination.setLimit}
        isLoading={isLoading}
        onAdjust={handleAdjustClick}
      />

      {/* Adjust Stock Dialog */}
      <AdjustStockDialog
        isOpen={!!adjustItem}
        onClose={() => setAdjustItem(null)}
        item={adjustItem}
        onConfirm={handleConfirmAdjust}
        isPending={adjustStockMutation.isPending}
      />
    </div>
  );
}
