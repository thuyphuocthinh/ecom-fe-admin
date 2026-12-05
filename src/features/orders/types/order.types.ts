/** Every status an order can have in the backend, in the order of its life. */
export const ORDER_STATUSES = [
  "PENDING",
  "PAYMENT_PROCESSING",
  "CONFIRMED",
  "SHIPPING",
  "DELIVERED",
  "CANCELLED",
  "EXPIRED",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

/** How the customer pays: when the parcel arrives (COD) or online before it is sent. */
export const PAYMENT_METHODS = ["COD", "ONLINE"] as const;

export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export interface OrderItem {
  id?: string;
  skuId?: string;
  thumbnail?: string;
  name: string;
  sku: string;
  price: number;
  quantity: number;
  subtotal?: number;
}

export interface Order {
  id: string;
  shortCode: string;
  userId?: string;
  customerName: string;
  customerPhone: string;
  shippingAddress: string;
  items: OrderItem[];
  totalAmount: number;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  createdAt: string;
}

export interface OrderCustomerInfo {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
}

export interface OrderShippingAddress {
  recipientName: string;
  phone: string;
  street: string;
  wardName: string;
  provinceName: string;
}

export interface OrderTimeline {
  createdAt: string;
  confirmedAt?: string | null;
  shippedAt?: string | null;
  deliveredAt?: string | null;
  cancelledAt?: string | null;
  cancellationReason?: string | null;
}

export interface Shipment {
  carrier: string;
  trackingCode: string;
  trackingUrl?: string | null;
  shippingFee: number;
  codAmount: number;
  weightInGrams: number;
  printToken?: string | null;
  printA5Url?: string | null;
  expectedDeliveryAt?: string | null;
  dispatchedAt?: string | null;
}

export interface AdminOrderDetail {
  id: string;
  shortCode: string;
  userId: string;
  customer: OrderCustomerInfo;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  subtotal: number;
  discountAmount: number;
  shippingFee?: number;
  voucherCode: string | null;
  total: number;
  items: OrderItem[];
  shippingAddress: OrderShippingAddress;
  shipment?: Shipment | null;
  timeline: OrderTimeline;
  createdAt: string;
  updatedAt: string;
}

export interface OrderFilterParams {
  status?: string;
  query?: string;
  paymentMethod?: string;
  periodDays?: number;
  page?: number;
  limit?: number;
}

export const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  COD: "Thanh toán khi nhận hàng",
  ONLINE: "Thanh toán online",
};
