export type OrderStatus = "CONFIRMED" | "SHIPPING" | "DELIVERED" | "CANCELLED";

export type PaymentMethod = "COD" | "BANKING" | "MOMO";

export interface OrderItem {
  id?: string;
  name: string;
  sku: string;
  price: number;
  quantity: number;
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
  BANKING: "Chuyển khoản ngân hàng",
  MOMO: "Ví MoMo",
};
