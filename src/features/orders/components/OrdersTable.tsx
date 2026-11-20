import { PERMISSIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import { Icon } from "@/components/common/Icon";
import {
  Button,
  DropdownMenu,
  Pagination,
  Table,
  type DropdownMenuItem,
} from "@/components/ui";
import { formatCurrency, formatDateTime } from "@/utils/format";
import { PAYMENT_LABELS, type Order } from "../types/order.types";
import { OrderStatusBadge } from "./OrderStatusBadge";

export interface OrdersTableProps {
  orders: Order[];
  isLoading?: boolean;
  onSelectOrder: (order: Order) => void;
  onShipOrder: (order: Order) => void;
  onDeliverOrder: (order: Order) => void;
  onBulkDispatch: (ids: string[], targetStatus: "SHIPPING" | "DELIVERED") => void;
  isPending?: boolean;
  /** Rows of all pages that match: the backend counts them */
  total: number;
  page: number;
  limit: number;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
}

export function OrdersTable({
  orders,
  isLoading,
  onSelectOrder,
  onShipOrder,
  onDeliverOrder,
  onBulkDispatch,
  isPending = false,
  total,
  page,
  limit,
  onPageChange,
  onLimitChange,
}: OrdersTableProps) {
  const { hasPermission } = usePermission();
  const canUpdateStatus = hasPermission(PERMISSIONS.orders.updateStatus);

  const handleBulkAction = (
    selectedIds: string[],
    clearSelection: () => void,
    targetStatus: "SHIPPING" | "DELIVERED"
  ) => {
    const validIds = orders
      .filter((o) => selectedIds.includes(o.id))
      .filter((o) =>
        targetStatus === "SHIPPING"
          ? o.status === "CONFIRMED"
          : o.status === "SHIPPING"
      )
      .map((o) => o.id);

    if (validIds.length === 0) return;
    onBulkDispatch(validIds, targetStatus);
    clearSelection();
  };

  return (
    <Table items={orders} key={`${page}-${limit}`} className="flex-1 min-h-0">
      {/* Bulk Action Bar */}
      <Table.BulkBar>
        {({ selectedIds, selectedCount, clearSelection }) => (
          <>
            <span className="font-semibold text-[var(--accent-text)]">
              Đã chọn {selectedCount} đơn hàng
            </span>
            {canUpdateStatus && (
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={isPending}
                  onClick={() =>
                    handleBulkAction(selectedIds, clearSelection, "SHIPPING")
                  }
                >
                  Giao hàng loạt
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={isPending}
                  onClick={() =>
                    handleBulkAction(selectedIds, clearSelection, "DELIVERED")
                  }
                >
                  Xác nhận đã giao hàng loạt
                </Button>
              </div>
            )}
          </>
        )}
      </Table.BulkBar>

      {/* Table Container */}
      <Table.Container>
        <Table.Header>
          <Table.Head type="select" ariaLabel="Chọn tất cả đơn hàng" />
          <Table.Head className="font-semibold text-[var(--fg)]">
            Mã đơn
          </Table.Head>
          <Table.Head>Khách hàng</Table.Head>
          <Table.Head>Sản phẩm</Table.Head>
          <Table.Head className="text-right">Tổng tiền</Table.Head>
          <Table.Head>Thanh toán</Table.Head>
          <Table.Head>Trạng thái</Table.Head>
          <Table.Head>Thời gian</Table.Head>
          <Table.Head className="text-right">Thao tác</Table.Head>
        </Table.Header>

        <Table.Body
          isLoading={isLoading}
          loadingMessage="Đang tải danh sách đơn hàng…"
          emptyMessage="Không tìm thấy đơn hàng nào phù hợp."
          colSpan={9}
        >
          {(o: Order) => {
            const itemCount = o.items.reduce(
              (sum, it) => sum + it.quantity,
              0
            );
            const primaryItem = o.items[0];

            const menuItems: DropdownMenuItem[] = [
              {
                key: "detail",
                label: "Xem chi tiết",
                icon: (
                  <Icon
                    name="orders"
                    size={14}
                    className="text-[var(--muted)]"
                  />
                ),
                onClick: () => onSelectOrder(o),
              },
              ...(canUpdateStatus && o.status === "CONFIRMED"
                ? [
                    {
                      key: "ship",
                      label: "Giao hàng",
                      icon: <Icon name="truck" size={14} />,
                      dividerBefore: true,
                      onClick: () => onShipOrder(o),
                    },
                  ]
                : []),
              ...(canUpdateStatus && o.status === "SHIPPING"
                ? [
                    {
                      key: "deliver",
                      label: "Xác nhận đã giao",
                      icon: (
                        <Icon
                          name="check"
                          size={14}
                          className="text-[var(--ok)]"
                        />
                      ),
                      dividerBefore: true,
                      onClick: () => onDeliverOrder(o),
                    },
                  ]
                : []),
            ];

            return (
              <Table.Row
                key={o.id}
                id={o.id}
                onClick={() => onSelectOrder(o)}
                className="cursor-pointer"
              >
                <Table.Cell
                  type="select"
                  itemId={o.id}
                  ariaLabel={`Chọn đơn hàng #${o.shortCode}`}
                />
                <Table.Cell className="font-mono font-medium text-[var(--fg)]">
                  #{o.shortCode}
                </Table.Cell>
                <Table.Cell>
                  <div>
                    <p className="font-semibold text-[var(--fg)]">
                      {o.customerName}
                    </p>
                    {o.customerPhone && (
                      <p className="text-[11px] text-[var(--muted)]">
                        {o.customerPhone}
                      </p>
                    )}
                  </div>
                </Table.Cell>
                <Table.Cell>
                  <div className="max-w-[220px]">
                    <p className="truncate text-[var(--fg)] font-medium">
                      {primaryItem?.name || "Chi tiết đơn hàng"}
                    </p>
                    <p className="text-[11px] text-[var(--muted)]">
                      {itemCount} sản phẩm
                    </p>
                  </div>
                </Table.Cell>
                <Table.Cell className="text-right font-medium text-[var(--fg)] whitespace-nowrap tabular-nums">
                  {formatCurrency(o.totalAmount)}
                </Table.Cell>
                <Table.Cell className="whitespace-nowrap">
                  <span className="text-[11px] text-[var(--muted)] font-medium">
                    {PAYMENT_LABELS[o.paymentMethod] || o.paymentMethod}
                  </span>
                </Table.Cell>
                <Table.Cell className="whitespace-nowrap">
                  <OrderStatusBadge status={o.status} />
                </Table.Cell>
                <Table.Cell className="text-[var(--muted)] whitespace-nowrap tabular-nums">
                  {formatDateTime(o.createdAt)}
                </Table.Cell>

                {/* Actions Menu */}
                <Table.Cell
                  className="text-right"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="inline-flex items-center gap-1">
                    {canUpdateStatus && o.status === "CONFIRMED" && (
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={isPending}
                        onClick={() => onShipOrder(o)}
                        title="Chuyển sang đang giao"
                      >
                        <Icon name="truck" size={14} />
                        <span>Giao hàng</span>
                      </Button>
                    )}

                    {canUpdateStatus && o.status === "SHIPPING" && (
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={isPending}
                        onClick={() => onDeliverOrder(o)}
                        title="Xác nhận đã giao hàng thành công"
                      >
                        <Icon name="check" size={14} />
                        <span>Đã giao</span>
                      </Button>
                    )}

                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onSelectOrder(o)}
                      title="Xem chi tiết đơn"
                    >
                      <span>Chi tiết</span>
                    </Button>

                    <DropdownMenu
                      placement="auto"
                      align="right"
                      items={menuItems}
                      trigger={
                        <Button
                          variant="icon"
                          size="sm"
                          aria-label={`Thao tác khác cho #${o.shortCode}`}
                          className="!w-7 !h-7 text-[var(--muted)] hover:text-[var(--fg)] hover:bg-[var(--subtle)] rounded-md cursor-pointer"
                        >
                          <Icon name="ellipsis" size={14} />
                        </Button>
                      }
                    />
                  </div>
                </Table.Cell>
              </Table.Row>
            );
          }}
        </Table.Body>
      </Table.Container>

      {/* Pagination Footer */}
      <Pagination
        page={page}
        limit={limit}
        total={total}
        onPageChange={onPageChange}
        onLimitChange={onLimitChange}
      />
    </Table>
  );
}
