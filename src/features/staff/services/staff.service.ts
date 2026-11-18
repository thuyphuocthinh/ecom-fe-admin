import { api, toPagedList, type PagedList } from "@/libs/api";
import type {
  StaffUser,
  StaffFilterParams,
  StaffDetail,
  StaffRole,
} from "../types/staff.types";

export const staffService = {
  async getStaffList(
    filters: StaffFilterParams = {},
  ): Promise<PagedList<StaffUser>> {
    const res = await api.get("/admin/staff", {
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

  async getStatusCounts(): Promise<Record<string, number>> {
    const [all, active, suspended] = await Promise.all([
      this.getStaffList({ limit: 1 }),
      this.getStaffList({ status: "ACTIVE", limit: 1 }),
      this.getStaffList({ status: "SUSPENDED", limit: 1 }),
    ]);
    return {
      "": all.total,
      ACTIVE: active.total,
      SUSPENDED: suspended.total,
    };
  },

  async getStaffDetail(id: string): Promise<StaffDetail> {
    const res = await api.get("/admin/staff/{id}", {
      params: { id },
    });
    return res.data;
  },

  async updateStaffRole(id: string, role: StaffRole): Promise<void> {
    await api.patch("/admin/users/{id}/role", {
      params: { id },
      body: { role },
    });
  },

  async suspendStaff(
    id: string,
    name?: string,
  ): Promise<{ id: string; name: string }> {
    await api.post("/admin/users/{id}/suspend", {
      params: { id },
    });
    return { id, name: name || id };
  },

  async reinstateStaff(
    id: string,
    name?: string,
  ): Promise<{ id: string; name: string }> {
    await api.post("/admin/users/{id}/reinstate", {
      params: { id },
    });
    return { id, name: name || id };
  },

  async bulkSuspend(ids: string[]): Promise<number> {
    for (const id of ids) {
      await this.suspendStaff(id);
    }
    return ids.length;
  },

  async bulkReinstate(ids: string[]): Promise<number> {
    for (const id of ids) {
      await this.reinstateStaff(id);
    }
    return ids.length;
  },
};
