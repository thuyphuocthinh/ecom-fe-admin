import { describe, it, expect, vi, beforeEach } from "vitest";
import { api, ApiError } from "@/libs/api";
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

  it("getUsers: calls GET /admin/users with default parameters", async () => {
    const getSpy = vi.spyOn(api, "get").mockResolvedValueOnce({
      data: [mockUser],
      replayed: false,
    });

    const result = await userService.getUsers();

    expect(getSpy).toHaveBeenCalledWith("/admin/users", {
      query: {
        page: undefined,
        limit: undefined,
        status: undefined,
        role: undefined,
        q: undefined,
      },
    });
    expect(result).toEqual([mockUser]);
  });

  it("getUsers: passes filter options to query parameters", async () => {
    const getSpy = vi.spyOn(api, "get").mockResolvedValueOnce({
      data: [mockUser],
      replayed: false,
    });

    await userService.getUsers({
      status: "ACTIVE",
      role: "ADMIN",
      query: "admin@example.com",
      page: 1,
      limit: 10,
    });

    expect(getSpy).toHaveBeenCalledWith("/admin/users", {
      query: {
        page: 1,
        limit: 10,
        status: "ACTIVE",
        role: "ADMIN",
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

  it("updateUserRole: calls PATCH /admin/users/{id}/role", async () => {
    const updatedUser = { ...mockUser, role: "CUSTOMER" as const };
    const patchSpy = vi.spyOn(api, "patch").mockResolvedValueOnce({
      data: updatedUser,
      replayed: false,
    });

    const result = await userService.updateUserRole("usr-001", "CUSTOMER");

    expect(patchSpy).toHaveBeenCalledWith("/admin/users/{id}/role", {
      params: { id: "usr-001" },
      body: { role: "CUSTOMER" },
    });
    expect(result).toEqual(updatedUser);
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

  it("propagates AUTH-022 when attempting to demote self", async () => {
    vi.spyOn(api, "patch").mockRejectedValueOnce(
      new ApiError({
        status: 403,
        code: "AUTH-022",
        message: "Cannot demote self from ADMIN",
      })
    );

    await expect(userService.updateUserRole("usr-001", "CUSTOMER")).rejects.toThrow(
      ApiError
    );
  });
});
