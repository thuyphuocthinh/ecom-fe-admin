import { useState, lazy, Suspense } from "react";
import { useSearchParams } from "react-router";
import {
  OrdersFilterBar,
  OrdersTable,
  useOrdersQuery,
  useOrderCountsQuery,
  useOrderMutations,
  type Order,
} from "@/features/orders";

import { usePagination } from "@/hooks/usePagination";

const OrderDrawer = lazy(() =>
  import("@/features/orders/components/OrderDrawer").then((m) => ({
    default: m.OrderDrawer,
  }))
);

export function OrdersPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const currentStatus = searchParams.get("status") || "";

  // "View orders" of the users page arrives with ?query=<customer name>
  const [searchQuery, setSearchQuery] = useState(searchParams.get("query") ?? "");
  const [selectedPayment, setSelectedPayment] = useState("");
  const [selectedPeriod, setSelectedPeriod] = useState(0);

  // Drawer state
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // Queries
  const pagination = usePagination(
    JSON.stringify([currentStatus, searchQuery, selectedPayment, selectedPeriod]),
  );
  const { data: ordersPage, isLoading } = useOrdersQuery({
    status: currentStatus,
    query: searchQuery,
    paymentMethod: selectedPayment,
    periodDays: selectedPeriod,
    page: pagination.page,
    limit: pagination.limit,
  });
  pagination.fit(ordersPage?.totalPages);
  const orders = ordersPage?.items ?? [];

  const {
    data: statusCounts = {},
  } = useOrderCountsQuery();

  // Mutations
  const { shipOrder, deliverOrder, bulkDispatch, isPending } = useOrderMutations();

  const handleStatusChange = (status: string) => {
    setSearchParams(status ? { status } : {});
  };

  const handleShipOrder = async (order: Order) => {
    await shipOrder.mutateAsync(order.id);
    if (selectedOrder?.id === order.id) {
      setSelectedOrder((prev) => (prev ? { ...prev, status: "SHIPPING" } : null));
    }
  };

  const handleDeliverOrder = async (order: Order) => {
    await deliverOrder.mutateAsync(order.id);
    if (selectedOrder?.id === order.id) {
      setSelectedOrder((prev) => (prev ? { ...prev, status: "DELIVERED" } : null));
    }
  };

  const handleBulkDispatch = async (
    ids: string[],
    targetStatus: "SHIPPING" | "DELIVERED"
  ) => {
    await bulkDispatch.mutateAsync({ ids, targetStatus });
  };

  return (
    <div className="space-y-4 max-w-[1200px] mx-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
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
      <OrdersFilterBar
        currentStatus={currentStatus}
        onStatusChange={handleStatusChange}
        statusCounts={statusCounts}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedPayment={selectedPayment}
        onPaymentChange={setSelectedPayment}
        selectedPeriod={selectedPeriod}
        onPeriodChange={setSelectedPeriod}
      />

      {/* Orders Table */}
      <OrdersTable
        orders={orders}
        total={ordersPage?.total ?? 0}
        page={pagination.page}
        limit={pagination.limit}
        onPageChange={pagination.setPage}
        onLimitChange={pagination.setLimit}
        isLoading={isLoading}
        onSelectOrder={setSelectedOrder}
        onShipOrder={handleShipOrder}
        onDeliverOrder={handleDeliverOrder}
        onBulkDispatch={handleBulkDispatch}
        isPending={isPending}
      />

      {/* Order Drawer (Off-canvas) */}
      {Boolean(selectedOrder) && (
        <Suspense fallback={null}>
          <OrderDrawer
            isOpen={!!selectedOrder}
            onClose={() => setSelectedOrder(null)}
            order={selectedOrder}
            onShipOrder={handleShipOrder}
            onDeliverOrder={handleDeliverOrder}
            isPending={isPending}
          />
        </Suspense>
      )}
    </div>
  );
}
