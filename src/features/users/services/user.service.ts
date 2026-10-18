import { api } from "@/libs/api";
import type { User, UserFilterParams, UserRole } from "../types/user.types";

/**
 * Pure User Admin API Service:
 * Directly communicates with backend /admin/users endpoints with zero mock fallback.
 */
export const userService = {
  async getUsers(filters: UserFilterParams = {}): Promise<User[]> {
    const res = await api.get("/admin/users", {
      query: {
        page: filters.page,
        limit: filters.limit,
        status: filters.status || undefined,
        role: filters.role || undefined,
        q: filters.query || undefined,
      },
    });

    return res.data;
  },

  async getUserDetail(id: string): Promise<User> {
    const res = await api.get("/admin/users/{id}", {
      params: { id },
    });
    return res.data;
  },

  async updateUserRole(id: string, role: UserRole): Promise<User> {
    const res = await api.patch("/admin/users/{id}/role", {
      params: { id },
      body: { role },
    });
    return res.data;
  },

  async suspendUser(id: string, name?: string): Promise<{ id: string; name: string }> {
    await api.post("/admin/users/{id}/suspend", {
      params: { id },
    });
    return { id, name: name || id };
  },

  async reinstateUser(id: string, name?: string): Promise<{ id: string; name: string }> {
    await api.post("/admin/users/{id}/reinstate", {
      params: { id },
    });
    return { id, name: name || id };
  },

  async bulkSuspend(ids: string[]): Promise<number> {
    for (const id of ids) {
      await this.suspendUser(id);
    }
    return ids.length;
  },

  async bulkReinstate(ids: string[]): Promise<number> {
    for (const id of ids) {
      await this.reinstateUser(id);
    }
    return ids.length;
  },
};
