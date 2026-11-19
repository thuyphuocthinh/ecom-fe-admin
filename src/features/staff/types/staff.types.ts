export type StaffRole =
  | "SUPER_ADMIN"
  | "ADMIN"
  | "OPS_MANAGER"
  | "CATALOG_MANAGER"
  | "WAREHOUSE_STAFF"
  | "ORDER_PROCESSOR"
  | "MARKETING_STAFF"
  | "CUSTOMER_SUPPORT";

export const AVAILABLE_STAFF_ROLES: readonly StaffRole[] = [
  "SUPER_ADMIN",
  "OPS_MANAGER",
  "CATALOG_MANAGER",
  "WAREHOUSE_STAFF",
  "ORDER_PROCESSOR",
  "MARKETING_STAFF",
  "CUSTOMER_SUPPORT",
] as const;

export type StaffStatus = "ACTIVE" | "SUSPENDED";

export interface StaffUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: StaffRole;
  roleName: string;
  status: StaffStatus;
  createdAt: string;
}

export interface StaffFilterParams {
  status?: string;
  query?: string;
  page?: number;
  limit?: number;
  role?: string;
}

export interface StaffRoleItem {
  id: string;
  code: string;
  name: string;
}

export interface StaffSession {
  id: string;
  userAgent: string | null;
  ipAddress: string | null;
  createdAt: string;
  expiresAt: string;
}

export interface StaffDetail {
  id: string;
  name: string;
  displayName: string | null;
  avatarUrl: string | null;
  email: string;
  phone: string;
  role: StaffRole;
  roleName: string;
  status: StaffStatus;
  roles: StaffRoleItem[];
  permissions: string[];
  sessions: StaffSession[];
  createdAt: string;
  updatedAt: string;
}

export const STAFF_ROLE_LABELS: Record<string, string> = {
  SUPER_ADMIN: "Quản trị viên Cấp cao",
  ADMIN: "Quản trị viên (Legacy)",
  OPS_MANAGER: "Quản lý Vận hành",
  CATALOG_MANAGER: "Quản lý Catalog",
  WAREHOUSE_STAFF: "Thủ kho",
  ORDER_PROCESSOR: "Nhân viên Xử lý đơn",
  MARKETING_STAFF: "Nhân viên Marketing",
  CUSTOMER_SUPPORT: "Chăm sóc Khách hàng",
};
