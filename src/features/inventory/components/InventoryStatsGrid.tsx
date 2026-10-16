import type { InventoryStats } from "../types/inventory.types";

export interface InventoryStatsGridProps {
  stats: InventoryStats;
  isLoading?: boolean;
}

export function InventoryStatsGrid({ stats, isLoading }: InventoryStatsGridProps) {
  const cards = [
    {
      label: "Biến thể (SKU)",
      value: stats.totalSkus.toLocaleString("vi-VN"),
    },
    {
      label: "Tổng tồn kho",
      value: stats.totalStock.toLocaleString("vi-VN"),
    },
    {
      label: "Sắp hết hàng",
      value: stats.lowStockCount.toLocaleString("vi-VN"),
    },
    {
      label: "Hết hàng",
      value: stats.outOfStockCount.toLocaleString("vi-VN"),
    },
  ];

  return (
    <div
      data-testid="inventory-stats-grid"
      className="grid grid-cols-2 xl:grid-cols-4 gap-3 mb-3"
    >
      {cards.map((card, idx) => (
        <div
          key={idx}
          className="bg-[var(--surface)] border border-[var(--line)] rounded-lg p-3.5 transition-all"
        >
          <p className="text-[13px] text-[var(--muted)] font-medium">{card.label}</p>
          <p className="mt-1 text-xl font-semibold tabular-nums text-[var(--fg)]">
            {isLoading ? "..." : card.value}
          </p>
        </div>
      ))}
    </div>
  );
}
