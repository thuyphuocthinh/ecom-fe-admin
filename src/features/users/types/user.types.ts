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

export const ROLE_LABELS: Record<UserRole, string> = {
  CUSTOMER: "Khách hàng",
  ADMIN: "Quản trị viên",
};
