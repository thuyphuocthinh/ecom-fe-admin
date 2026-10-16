export type UserRole = "CUSTOMER" | "ADMIN";
export type UserStatus = "ACTIVE" | "SUSPENDED";

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  status: UserStatus;
  phone: string;
  createdAt: string;
}

export type ProductStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";

export interface Sku {
  id: string;
  skuCode: string;
  price: number;
  compareAtPrice: number | null;
  barcode: string | null;
  totalStock: number;
  reserved: number;
}

export interface Product {
  id: string;
  name: string;
  categoryId: string;
  status: ProductStatus;
  thumbnail: string;
  description: string;
  createdAt: string;
  skus: Sku[];
}

export interface Category {
  id: string;
  name: string;
  parentId: string | null;
  isActive?: boolean;
  count?: number;
}

export type OrderStatus = "CONFIRMED" | "SHIPPING" | "DELIVERED" | "CANCELLED";

export interface OrderItem {
  name: string;
  sku: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: string;
  shortCode: string;
  customerName: string;
  customerPhone: string;
  shippingAddress: string;
  items: OrderItem[];
  totalAmount: number;
  paymentMethod: "COD" | "BANKING" | "MOMO";
  status: OrderStatus;
  createdAt: string;
}
