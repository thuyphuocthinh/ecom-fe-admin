import { useEffect, lazy, Suspense } from "react";
import {
  OrdersFilterBar,
  OrdersTable,
  useOrdersQuery,
  useOrderCountsQuery,
  useOrderMutations,
} from "@/features/orders";

import { usePagination } from "@/hooks/usePagination";
import { useUrlFilters } from "@/hooks/useUrlFilters";
import { useUrlSelection } from "@/hooks/useUrlSelection";

const OrderDrawer = lazy(() =>
  import("@/features/orders/components/OrderDrawer").then((m) => ({
    default: m.OrderDrawer,
  }))
);

export function OrdersPage() {
  const { filters, setFilter } = useUrlFilters({
    defaultValues: {
      status: "",
      query: "",
      payment: "",
      period: 0,
    },
    aliasMap: {
      query: ["q"],
    },
  });

  // Drawer state synced with ?orderId= deep-link
  const [selectedOrderId, setSelectedOrderId] = useUrlSelection("orderId");

  // Queries
  const pagination = usePagination(
    JSON.stringify([filters.status, filters.query, filters.payment, filters.period]),
  );
  const { data: ordersPage, isLoading } = useOrdersQuery({
    status: filters.status,
    query: filters.query,
    paymentMethod: filters.payment,
    periodDays: filters.period,
    page: pagination.page,
    limit: pagination.limit,
  });

  useEffect(() => {
    pagination.fit(ordersPage?.totalPages);
  }, [pagination.fit, ordersPage?.totalPages]);

  const orders = ordersPage?.items ?? [];

  const {
    data: statusCounts = {},
  } = useOrderCountsQuery();

  // Mutations
  const { shipOrder, deliverOrder, bulkDispatch, cancelOrder, isPending } =
    useOrderMutations();

  const handleShipOrder = async (orderId: string, payload?: any) => {
    await shipOrder.mutateAsync(payload ? { id: orderId, payload } : orderId);
  };

  const handleDeliverOrder = async (orderId: string) => {
    await deliverOrder.mutateAsync(orderId);
  };

  const handleCancelOrder = async (orderId: string, reason: string) => {
    await cancelOrder.mutateAsync({ id: orderId, reason });
  };

  const handleBulkDispatch = async (
    ids: string[],
    targetStatus: "SHIPPING" | "DELIVERED"
  ) => {
    await bulkDispatch.mutateAsync({ ids, targetStatus });
  };

  return (
    <div className="flex-1 flex flex-col space-y-4 min-h-0">
      {/* Page Header */}
      <div className="shrink-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <nav className="text-xs text-[var(--muted)] flex items-center gap-1.5 mb-1">
            <span>Bán hàng</span>
            <span>/</span>
            <span className="text-[var(--fg)] font-medium">Đơn hàng</span>
          </nav>
          <h1 className="text-lg font-semibold tracking-tight text-[var(--fg)]">
            Quản lý Đơn hàng
          </h1>
          <p className="text-xs text-[var(--muted)] mt-0.5">
            Theo dõi đơn hàng, trạng thái thanh toán và điều phối vận chuyển
          </p>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="shrink-0">
        <OrdersFilterBar
          currentStatus={filters.status}
          onStatusChange={(status) => setFilter("status", status)}
          statusCounts={statusCounts}
          searchQuery={filters.query}
          onSearchChange={(query) => setFilter("query", query)}
          selectedPayment={filters.payment}
          onPaymentChange={(payment) => setFilter("payment", payment)}
          selectedPeriod={filters.period}
          onPeriodChange={(period) => setFilter("period", period)}
        />
      </div>

      {/* Orders Table */}
      <OrdersTable
        orders={orders}
        total={ordersPage?.total ?? 0}
        page={pagination.page}
        limit={pagination.limit}
        onPageChange={pagination.setPage}
        onLimitChange={pagination.setLimit}
        isLoading={isLoading}
        onSelectOrder={(ord) => setSelectedOrderId(ord.id)}
        onShipOrder={(ord) => handleShipOrder(ord.id)}
        onDeliverOrder={(ord) => handleDeliverOrder(ord.id)}
        onBulkDispatch={handleBulkDispatch}
        isPending={isPending}
      />

      {/* Order Drawer (Off-canvas) */}
      {Boolean(selectedOrderId) && (
        <Suspense fallback={null}>
          <OrderDrawer
            isOpen={Boolean(selectedOrderId)}
            onClose={() => setSelectedOrderId(null)}
            orderId={selectedOrderId}
            onShipOrder={handleShipOrder}
            onDeliverOrder={handleDeliverOrder}
            onCancelOrder={handleCancelOrder}
            isPending={isPending}
          />
        </Suspense>
      )}
    </div>
  );
}
