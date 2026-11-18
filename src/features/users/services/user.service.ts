import { api, toPagedList, type PagedList } from "@/libs/api";
import type { User, UserFilterParams, AdminUserDetail } from "../types/user.types";

/**
 * Pure User Admin API Service:
 * Directly communicates with backend /admin/users endpoints with zero mock fallback.
 */
export const userService = {
  async getUsers(filters: UserFilterParams = {}): Promise<PagedList<User>> {
    const res = await api.get("/admin/customers", {
      query: {
        page: filters.page,
        limit: filters.limit,
        status: filters.status || undefined,
        role: filters.role || undefined,
        q: filters.query || undefined,
      },
    });

    return toPagedList(res, filters);
  },

  /**
   * How many users there are in total and in each status. The backend counts them: asking for one
   * row of each status costs one small answer each and `meta.total` is the real count.
   */
  async getStatusCounts(): Promise<Record<string, number>> {
    const [all, active, suspended] = await Promise.all([
      this.getUsers({ limit: 1 }),
      this.getUsers({ status: "ACTIVE", limit: 1 }),
      this.getUsers({ status: "SUSPENDED", limit: 1 }),
    ]);
    return {
      "": all.total,
      ACTIVE: active.total,
      SUSPENDED: suspended.total,
    };
  },

  async getUserDetail(id: string): Promise<AdminUserDetail> {
    const res = await api.get("/admin/users/{id}", {
      params: { id },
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
