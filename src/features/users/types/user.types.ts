export type UserRole = "CUSTOMER" | "ADMIN";

export type UserStatus = "ACTIVE" | "SUSPENDED";

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  status: UserStatus;
  orderCount: number;
  createdAt: string;
}

export interface UserFilterParams {
  status?: string;
  query?: string;
  page?: number;
  limit?: number;
  role?: string;
}

export interface AdminUserAddress {
  id: string;
  recipientName: string;
  phone: string;
  street: string;
  wardName: string;
  provinceName: string;
  isDefault: boolean;
}

export interface AdminUserRecentOrder {
  id: string;
  shortCode: string;
  total: number;
  status: string;
  createdAt: string;
}

export interface AdminUserSession {
  id: string;
  userAgent: string | null;
  ipAddress: string | null;
  createdAt: string;
  expiresAt: string;
}

export interface AdminUserDetail {
  id: string;
  name: string;
  displayName: string | null;
  avatarUrl: string | null;
  email: string;
  phone: string;
  role: UserRole;
  status: UserStatus;
  orderCount: number;
  totalSpent: number;
  createdAt: string;
  updatedAt: string;
  addresses: AdminUserAddress[];
  recentOrders: AdminUserRecentOrder[];
  activeSessions: AdminUserSession[];
}

export const ROLE_LABELS: Record<UserRole, string> = {
  CUSTOMER: "Khách hàng",
  ADMIN: "Quản trị viên",
};
