import { describe, it, expect, vi, beforeEach } from "vitest";
import { api } from "@/libs/api";
import { staffService } from "./staff.service";
import type { StaffUser } from "../types/staff.types";

describe("staffService (Backoffice Staff API)", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  const mockStaff: StaffUser = {
    id: "staff-001",
    name: "Nguyễn Văn Quản Lý",
    email: "ops@ecom.local",
    phone: "0901234567",
    role: "OPS_MANAGER",
    roleName: "Quản lý Vận hành",
    status: "ACTIVE",
    createdAt: "2026-01-01T00:00:00.000Z",
  };

  it("getStaffList: calls GET /admin/staff with filters", async () => {
    const getSpy = vi.spyOn(api, "get").mockResolvedValueOnce({
      data: [mockStaff],
      meta: { page: 1, limit: 10, total: 15, totalPages: 2, hasMore: true },
      replayed: false,
    });

    const result = await staffService.getStaffList({
      page: 1,
      limit: 10,
      status: "ACTIVE",
      query: "ops",
    });

    expect(getSpy).toHaveBeenCalledWith("/admin/staff", {
      query: {
        page: 1,
        limit: 10,
        status: "ACTIVE",
        role: undefined,
        q: "ops",
      },
    });
    expect(result.items).toEqual([mockStaff]);
    expect(result.total).toBe(15);
  });

  it("getStaffDetail: calls GET /admin/staff/{id}", async () => {
    const getSpy = vi.spyOn(api, "get").mockResolvedValueOnce({
      data: {
        ...mockStaff,
        roles: [{ id: "r1", code: "OPS_MANAGER", name: "Quản lý Vận hành" }],
        permissions: ["orders:read", "inventory:read"],
        sessions: [],
      },
      replayed: false,
    });

    const detail = await staffService.getStaffDetail("staff-001");

    expect(getSpy).toHaveBeenCalledWith("/admin/staff/{id}", {
      params: { id: "staff-001" },
    });
    expect(detail.permissions).toContain("orders:read");
  });

  it("updateStaffRole: calls PATCH /admin/users/{id}/role", async () => {
    const patchSpy = vi.spyOn(api, "patch").mockResolvedValueOnce({
      data: null,
      replayed: false,
    });

    await staffService.updateStaffRole("staff-001", "SUPER_ADMIN");

    expect(patchSpy).toHaveBeenCalledWith("/admin/users/{id}/role", {
      params: { id: "staff-001" },
      body: { role: "SUPER_ADMIN" },
    });
  });

  it("suspendStaff and reinstateStaff call correct endpoints", async () => {
    const postSpy = vi.spyOn(api, "post").mockResolvedValue({
      data: null,
      replayed: false,
    });

    await staffService.suspendStaff("staff-001", "Ops User");
    expect(postSpy).toHaveBeenCalledWith("/admin/users/{id}/suspend", {
      params: { id: "staff-001" },
    });

    await staffService.reinstateStaff("staff-001", "Ops User");
    expect(postSpy).toHaveBeenCalledWith("/admin/users/{id}/reinstate", {
      params: { id: "staff-001" },
    });
  });
});
