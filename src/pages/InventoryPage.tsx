import { useState, useEffect } from "react";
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

import { usePagination } from "@/hooks/usePagination";
import { useUrlFilters } from "@/hooks/useUrlFilters";

export function InventoryPage() {
  const { filters, setFilter } = useUrlFilters<{
    status: InventoryStatusFilter;
    q: string;
  }>({
    defaultValues: { status: "", q: "" },
    aliasMap: { q: ["query"] },
  });

  const [adjustItem, setAdjustItem] = useState<InventoryItem | null>(null);

  // Queries
  const pagination = usePagination(JSON.stringify([filters.status, filters.q]));
  const { data: itemsPage, isLoading } = useInventoryQuery({
    status: filters.status,
    query: filters.q,
    page: pagination.page,
    limit: pagination.limit,
  });

  useEffect(() => {
    pagination.fit(itemsPage?.totalPages);
  }, [pagination.fit, itemsPage?.totalPages]);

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
    <div className="flex-1 flex flex-col space-y-4 min-h-0">
      {/* Page Header */}
      <div className="shrink-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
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
      <div className="shrink-0">
        <InventoryStatsGrid stats={stats} isLoading={isStatsLoading} />
      </div>

      {/* Filter Bar (Tabs & Search) */}
      <div className="shrink-0">
        <InventoryFilterBar
          currentStatus={filters.status}
          onStatusChange={(status) => setFilter("status", status)}
          statusCounts={{
            all: stats.totalSkus,
            low: stats.lowStockCount,
            out: stats.outOfStockCount,
          }}
          searchQuery={filters.q}
          onSearchChange={(q) => setFilter("q", q)}
        />
      </div>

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
