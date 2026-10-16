import { api } from "@/libs/api";
import type { User, UserFilterParams } from "../types/user.types";

export const INITIAL_USERS: User[] = [
  {
    id: "usr-000",
    name: "Quản trị viên",
    email: "admin@ecom.com",
    phone: "0900 000 001",
    role: "ADMIN",
    status: "ACTIVE",
    orderCount: 0,
    createdAt: "2026-03-20T08:00:00.000Z",
  },
  {
    id: "usr-001",
    name: "Nguyễn Văn An",
    email: "an.nguyen11@gmail.com",
    phone: "0901 234 567",
    role: "CUSTOMER",
    status: "ACTIVE",
    orderCount: 3,
    createdAt: "2026-08-15T09:30:00.000Z",
  },
  {
    id: "usr-002",
    name: "Trần Thị Mai",
    email: "mai.tran12@outlook.com",
    phone: "0912 345 678",
    role: "CUSTOMER",
    status: "ACTIVE",
    orderCount: 1,
    createdAt: "2026-09-01T14:15:00.000Z",
  },
  {
    id: "usr-003",
    name: "Lê Hoàng Long",
    email: "long.le13@yahoo.com",
    phone: "0988 776 655",
    role: "CUSTOMER",
    status: "ACTIVE",
    orderCount: 2,
    createdAt: "2026-09-12T11:00:00.000Z",
  },
  {
    id: "usr-004",
    name: "Phạm Minh Đức",
    email: "duc.pham14@gmail.com",
    phone: "0934 112 233",
    role: "CUSTOMER",
    status: "SUSPENDED",
    orderCount: 1,
    createdAt: "2026-09-18T16:45:00.000Z",
  },
  {
    id: "usr-005",
    name: "Đỗ Bích Thảo",
    email: "thao.do15@gmail.com",
    phone: "0977 445 566",
    role: "CUSTOMER",
    status: "ACTIVE",
    orderCount: 4,
    createdAt: "2026-09-25T10:20:00.000Z",
  },
  {
    id: "usr-006",
    name: "Vũ Hải Đăng",
    email: "dang.vu16@outlook.com",
    phone: "0909 889 900",
    role: "CUSTOMER",
    status: "SUSPENDED",
    orderCount: 2,
    createdAt: "2026-10-02T13:10:00.000Z",
  },
  {
    id: "usr-007",
    name: "Hoàng Thu Trang",
    email: "trang.hoang17@gmail.com",
    phone: "0922 334 455",
    role: "CUSTOMER",
    status: "ACTIVE",
    orderCount: 0,
    createdAt: "2026-10-10T15:00:00.000Z",
  },
];

// In-memory fallback store for demo / mock mode
let fallbackUsers: User[] = [...INITIAL_USERS];

export const userService = {
  async getUsers(filters: UserFilterParams = {}): Promise<User[]> {
    let result = [...fallbackUsers];

    if (filters.status) {
      result = result.filter((u) => u.status === filters.status);
    }

    if (filters.query) {
      const q = filters.query.toLowerCase().trim();
      const rawQ = q.replace(/\s+/g, "");
      result = result.filter(
        (u) =>
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.phone.replace(/\s+/g, "").includes(rawQ)
      );
    }

    return result;
  },

  async suspendUser(id: string): Promise<User> {
    const user = fallbackUsers.find((u) => u.id === id);
    if (!user) {
      throw new Error("Không tìm thấy người dùng.");
    }

    // Admin Protection Guard
    if (user.role === "ADMIN") {
      throw new Error("Tài khoản quản trị viên không thể bị khóa.");
    }

    try {
      await api.post("/admin/users/{id}/suspend", { params: { id } });
    } catch {
      // Dev demo fallback
    }

    user.status = "SUSPENDED";
    return { ...user };
  },

  async reinstateUser(id: string): Promise<User> {
    const user = fallbackUsers.find((u) => u.id === id);
    if (!user) {
      throw new Error("Không tìm thấy người dùng.");
    }

    try {
      await api.post("/admin/users/{id}/reinstate", { params: { id } });
    } catch {
      // Dev demo fallback
    }

    user.status = "ACTIVE";
    return { ...user };
  },

  async bulkSuspend(ids: string[]): Promise<number> {
    const eligible = fallbackUsers.filter(
      (u) => ids.includes(u.id) && u.role !== "ADMIN" && u.status === "ACTIVE"
    );

    if (eligible.length === 0) {
      throw new Error(
        "Không có tài khoản nào có thể khóa trong số đã chọn. Tài khoản quản trị viên không thể bị khóa."
      );
    }

    for (const u of eligible) {
      await this.suspendUser(u.id);
    }

    return eligible.length;
  },

  async bulkReinstate(ids: string[]): Promise<number> {
    const eligible = fallbackUsers.filter(
      (u) => ids.includes(u.id) && u.status === "SUSPENDED"
    );

    if (eligible.length === 0) {
      throw new Error("Không có tài khoản nào đang bị khóa trong số đã chọn.");
    }

    for (const u of eligible) {
      await this.reinstateUser(u.id);
    }

    return eligible.length;
  },
};
