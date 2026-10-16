import { Badge } from "@/components/ui/Badge";
import { LOW_STOCK_THRESHOLD } from "../services/inventory.service";

export interface StockStatusBadgeProps {
  available: number;
  lowStockThreshold?: number;
  className?: string;
}

export function StockStatusBadge({
  available,
  lowStockThreshold = LOW_STOCK_THRESHOLD,
  className = "ml-2",
}: StockStatusBadgeProps) {
  if (available === 0) {
    return (
      <Badge tone="bad" className={className} data-testid="stock-badge-out">
        Hết hàng
      </Badge>
    );
  }

  if (available > 0 && available <= lowStockThreshold) {
    return (
      <Badge tone="warn" className={className} data-testid="stock-badge-low">
        Sắp hết
      </Badge>
    );
  }

  return null;
}
