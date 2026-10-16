import { useState } from "react";
import { useSearchParams } from "react-router";
import {
  OrdersFilterBar,
  OrdersTable,
  OrderDrawer,
  useOrdersQuery,
  useOrderCountsQuery,
  useOrderMutations,
  type Order,
} from "@/features/orders";

import { useDebounce } from "@/hooks/useDebounce";

export function OrdersPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const currentStatus = searchParams.get("status") || "";

  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebounce(searchQuery, 250);
  const [selectedPayment, setSelectedPayment] = useState("");
  const [selectedPeriod, setSelectedPeriod] = useState(0);

  // Drawer state
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // Queries
  const { data: orders = [], isLoading } = useOrdersQuery({
    status: currentStatus,
    query: debouncedSearch,
    paymentMethod: selectedPayment,
    periodDays: selectedPeriod,
  });

  const {
    data: statusCounts = {
      "": 0,
      CONFIRMED: 0,
      SHIPPING: 0,
      DELIVERED: 0,
      CANCELLED: 0,
    },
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
        isLoading={isLoading}
        onSelectOrder={setSelectedOrder}
        onShipOrder={handleShipOrder}
        onDeliverOrder={handleDeliverOrder}
        onBulkDispatch={handleBulkDispatch}
        isPending={isPending}
      />

      {/* Order Drawer (Off-canvas) */}
      <OrderDrawer
        isOpen={!!selectedOrder}
        onClose={() => setSelectedOrder(null)}
        order={selectedOrder}
        onShipOrder={handleShipOrder}
        onDeliverOrder={handleDeliverOrder}
        isPending={isPending}
      />
    </div>
  );
}
