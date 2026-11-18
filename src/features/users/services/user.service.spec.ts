import { describe, it, expect, vi, beforeEach } from "vitest";
import { api } from "@/libs/api";
import { userService } from "./user.service";
import type { User } from "../types/user.types";

describe("userService (Pure Admin API)", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  const mockUser: User = {
    id: "usr-001",
    name: "Nguyễn Văn Admin",
    email: "admin@example.com",
    phone: "0901234567",
    role: "ADMIN",
    status: "ACTIVE",
    orderCount: 5,
    createdAt: "2026-01-01T00:00:00.000Z",
  };

  it("getUsers: calls GET /admin/customers with default parameters", async () => {
    const getSpy = vi.spyOn(api, "get").mockResolvedValueOnce({
      data: [mockUser],
      meta: { page: 1, limit: 10, total: 25, totalPages: 3, hasMore: true },
      replayed: false,
    });

    const result = await userService.getUsers();

    expect(getSpy).toHaveBeenCalledWith("/admin/customers", {
      query: {
        page: undefined,
        limit: undefined,
        status: undefined,
        role: undefined,
        q: undefined,
      },
    });
    expect(result).toEqual({
      items: [mockUser],
      page: 1,
      limit: 10,
      total: 25,
      totalPages: 3,
    });
  });

  it("getStatusCounts: counts all, active and suspended users with one small request each", async () => {
    const total = (n: number) => ({
      data: [],
      meta: { page: 1, limit: 1, total: n, totalPages: n, hasMore: false },
      replayed: false,
    });
    const getSpy = vi
      .spyOn(api, "get")
      .mockResolvedValueOnce(total(120))
      .mockResolvedValueOnce(total(115))
      .mockResolvedValueOnce(total(5));

    const counts = await userService.getStatusCounts();

    expect(counts).toEqual({ "": 120, ACTIVE: 115, SUSPENDED: 5 });
    expect(getSpy).toHaveBeenCalledTimes(3);
    expect(getSpy).toHaveBeenCalledWith(
      "/admin/customers",
      expect.objectContaining({
        query: expect.objectContaining({ limit: 1, status: "SUSPENDED" }),
      }),
    );
  });

  it("getUsers: passes filter options to query parameters", async () => {
    const getSpy = vi.spyOn(api, "get").mockResolvedValueOnce({
      data: [mockUser],
      meta: { page: 1, limit: 10, total: 25, totalPages: 3, hasMore: true },
      replayed: false,
    });

    await userService.getUsers({
      status: "ACTIVE",
      role: "CUSTOMER",
      query: "admin@example.com",
      page: 1,
      limit: 10,
    });

    expect(getSpy).toHaveBeenCalledWith("/admin/customers", {
      query: {
        page: 1,
        limit: 10,
        status: "ACTIVE",
        role: "CUSTOMER",
        q: "admin@example.com",
      },
    });
  });

  it("getUserDetail: calls GET /admin/users/{id}", async () => {
    const getSpy = vi.spyOn(api, "get").mockResolvedValueOnce({
      data: mockUser,
      replayed: false,
    });

    const result = await userService.getUserDetail("usr-001");

    expect(getSpy).toHaveBeenCalledWith("/admin/users/{id}", {
      params: { id: "usr-001" },
    });
    expect(result).toEqual(mockUser);
  });

  it("suspendUser: calls POST /admin/users/{id}/suspend", async () => {
    const postSpy = vi.spyOn(api, "post").mockResolvedValueOnce({
      data: null,
      replayed: false,
    });

    const result = await userService.suspendUser("usr-001", "Nguyễn Văn Admin");

    expect(postSpy).toHaveBeenCalledWith("/admin/users/{id}/suspend", {
      params: { id: "usr-001" },
    });
    expect(result).toEqual({ id: "usr-001", name: "Nguyễn Văn Admin" });
  });

  it("reinstateUser: calls POST /admin/users/{id}/reinstate", async () => {
    const postSpy = vi.spyOn(api, "post").mockResolvedValueOnce({
      data: null,
      replayed: false,
    });

    const result = await userService.reinstateUser("usr-001", "Nguyễn Văn Admin");

    expect(postSpy).toHaveBeenCalledWith("/admin/users/{id}/reinstate", {
      params: { id: "usr-001" },
    });
    expect(result).toEqual({ id: "usr-001", name: "Nguyễn Văn Admin" });
  });

  it("bulkSuspend and bulkReinstate execute for all IDs", async () => {
    const postSpy = vi.spyOn(api, "post").mockResolvedValue({
      data: null,
      replayed: false,
    });

    const suspendCount = await userService.bulkSuspend(["u1", "u2"]);
    expect(suspendCount).toBe(2);

    const reinstateCount = await userService.bulkReinstate(["u1", "u2", "u3"]);
    expect(reinstateCount).toBe(3);

    expect(postSpy).toHaveBeenCalledTimes(5);
  });
});
