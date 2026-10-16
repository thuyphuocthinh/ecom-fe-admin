import type { TopProduct } from "../services/dashboard.service";
import { formatCurrency, formatNumber } from "@/utils/format";

export interface TopProductsCardProps {
  products: TopProduct[];
}

export function TopProductsCard({ products }: TopProductsCardProps) {
  return (
    <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[var(--fg)] p-4 flex flex-col justify-between space-y-3">
      <div>
        <h2 className="text-sm font-semibold text-[var(--fg)]">Sản phẩm bán chạy</h2>
        <p className="text-xs text-[var(--muted)]">Theo sản lượng tiêu thụ trong kỳ</p>
      </div>

      <div className="divide-y divide-[var(--line)]">
        {products.map((p, idx) => (
          <div key={p.id} className="py-2.5 flex items-center justify-between text-xs gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-5 h-5 rounded-full bg-[var(--subtle)] text-[var(--muted)] grid place-items-center text-[10px] font-bold shrink-0">
                {idx + 1}
              </span>
              <div className="min-w-0">
                <div className="font-medium text-[var(--fg)] truncate">{p.name}</div>
                <div className="text-[10px] text-[var(--muted)]">{p.category}</div>
              </div>
            </div>

            <div className="text-right shrink-0">
              <div className="font-semibold text-[var(--fg)] tabular-nums">
                {formatCurrency(p.revenue)}
              </div>
              <div className="text-[10px] text-[var(--muted)] tabular-nums">
                {formatNumber(p.soldCount)} đã bán
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
