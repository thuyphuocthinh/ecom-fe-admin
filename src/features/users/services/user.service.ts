import { api } from "@/libs/api";
import type { User, UserFilterParams } from "../types/user.types";

/**
 * Pure User API Service (ADR-0002):
 * Strictly encapsulates HTTP requests to backend user endpoints.
 * Zero mock fallback data.
 */
export const userService = {
  async getUsers(filters: UserFilterParams = {}): Promise<User[]> {
    try {
      // Direct call to backend admin users API if available
      const res = await (api as unknown as { get: (path: string, options?: unknown) => Promise<{ data: unknown[] }> }).get(
        "/admin/users",
        {
          query: {
            status: filters.status || undefined,
            search: filters.query || undefined,
          },
        }
      );

      if (Array.isArray(res.data)) {
        return (res.data as Array<Record<string, unknown>>).map((u) => ({
          id: String(u.id || ""),
          name: String(u.displayName || u.name || "Người dùng"),
          email: String(u.email || ""),
          phone: String(u.phone || ""),
          role: (u.role === "ADMIN" ? "ADMIN" : "CUSTOMER") as "ADMIN" | "CUSTOMER",
          status: (u.status === "SUSPENDED" ? "SUSPENDED" : "ACTIVE") as "ACTIVE" | "SUSPENDED",
          orderCount: Number(u.orderCount || 0),
          createdAt: String(u.createdAt || new Date().toISOString()),
        }));
      }

      return [];
    } catch {
      // Return empty array when no backend list endpoint or empty table, no fake data
      return [];
    }
  },

  async suspendUser(id: string): Promise<{ id: string; name: string }> {
    await (api as unknown as { post: (path: string, options?: unknown) => Promise<unknown> }).post(
      `/admin/users/${id}/suspend`,
      {}
    );
    return { id, name: id };
  },

  async reinstateUser(id: string): Promise<{ id: string; name: string }> {
    await (api as unknown as { post: (path: string, options?: unknown) => Promise<unknown> }).post(
      `/admin/users/${id}/reinstate`,
      {}
    );
    return { id, name: id };
  },

  async bulkSuspend(ids: string[]): Promise<number> {
    await Promise.all(ids.map((id) => this.suspendUser(id)));
    return ids.length;
  },

  async bulkReinstate(ids: string[]): Promise<number> {
    await Promise.all(ids.map((id) => this.reinstateUser(id)));
    return ids.length;
  },
};
