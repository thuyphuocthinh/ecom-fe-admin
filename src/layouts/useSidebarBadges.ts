import { PERMISSIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import { useOrderCountsQuery } from "@/features/orders/hooks/useOrdersQuery";
import { useProductCountsQuery } from "@/features/products/hooks/useProductsQuery";
import { useSupportCountsQuery } from "@/features/support/hooks/useSupportQueries";

/** What a menu item can show next to its name. */
export type SidebarBadgeKey =
  | "pendingOrders"
  | "products"
  | "openSupportTickets";

/**
 * The numbers beside some menu items, read from the backend (the same queries the pages use, so
 * they share the cache). A number that is not known yet, or is 0, shows no badge.
 */
export function useSidebarBadges(): Record<SidebarBadgeKey, number | undefined> {
  const { hasPermission } = usePermission();
  const canReadOrders = hasPermission(PERMISSIONS.orders.read);
  const canReadProducts = hasPermission(PERMISSIONS.products.read);
  const canReadSupport = hasPermission(PERMISSIONS.support.read);

  const { data: orderCounts } = useOrderCountsQuery({ enabled: canReadOrders });
  const { data: productCounts } = useProductCountsQuery({ enabled: canReadProducts });
  const { data: supportCounts } = useSupportCountsQuery({
    enabled: canReadSupport,
  });

  const positive = (n: number | undefined) => (n && n > 0 ? n : undefined);

  return {
    // Orders that are confirmed and waiting for the admin to ship them
    pendingOrders: positive(orderCounts?.CONFIRMED),
    products: positive(productCounts?.[""]),
    openSupportTickets: positive(supportCounts?.OPEN),
  };
}
