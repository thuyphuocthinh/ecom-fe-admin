import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook } from "@testing-library/react";
import * as AuthModule from "@/features/auth";
import { usePermission } from "./usePermission";

describe("usePermission hook", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("returns false for all permissions when user is null (unauthenticated)", () => {
    vi.spyOn(AuthModule, "useAuth").mockReturnValue({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      login: vi.fn(),
      logout: vi.fn(),
      isLoggingIn: false,
      isLoggingOut: false,
    });

    const { result } = renderHook(() => usePermission());

    expect(result.current.isSuperAdmin).toBe(false);
    expect(result.current.hasPermission("orders:read")).toBe(false);
    expect(result.current.hasPermission(["orders:read", "products:read"])).toBe(
      false
    );
    expect(result.current.hasAllPermissions(["orders:read"])).toBe(false);
  });

  it("grants all permissions unconditionally if user has SUPER_ADMIN role", () => {
    vi.spyOn(AuthModule, "useAuth").mockReturnValue({
      user: {
        id: "super-1",
        email: "root@ecom.local",
        roles: [{ id: "r-super", name: "SUPER_ADMIN" }],
        permissions: [], // Even with empty explicit permissions
      },
      isAuthenticated: true,
      isLoading: false,
      login: vi.fn(),
      logout: vi.fn(),
      isLoggingIn: false,
      isLoggingOut: false,
    });

    const { result } = renderHook(() => usePermission());

    expect(result.current.isSuperAdmin).toBe(true);
    expect(result.current.hasPermission("any:arbitrary:permission")).toBe(true);
    expect(
      result.current.hasAllPermissions([
        "products:write",
        "orders:delete",
        "system:roles:write",
      ])
    ).toBe(true);
  });

  it("grants all permissions unconditionally if user has SUPERADMIN alias role", () => {
    vi.spyOn(AuthModule, "useAuth").mockReturnValue({
      user: {
        id: "super-2",
        email: "root2@ecom.local",
        roles: [{ id: "r-super2", name: "SUPERADMIN" }],
        permissions: [],
      },
      isAuthenticated: true,
      isLoading: false,
      login: vi.fn(),
      logout: vi.fn(),
      isLoggingIn: false,
      isLoggingOut: false,
    });

    const { result } = renderHook(() => usePermission());

    expect(result.current.isSuperAdmin).toBe(true);
    expect(result.current.hasPermission("system:roles:read")).toBe(true);
  });

  it("checks single permission accurately for standard staff user", () => {
    vi.spyOn(AuthModule, "useAuth").mockReturnValue({
      user: {
        id: "staff-1",
        email: "staff@ecom.local",
        roles: [{ id: "r-staff", name: "ORDER_MANAGER" }],
        permissions: ["orders:read", "orders:write"],
      },
      isAuthenticated: true,
      isLoading: false,
      login: vi.fn(),
      logout: vi.fn(),
      isLoggingIn: false,
      isLoggingOut: false,
    });

    const { result } = renderHook(() => usePermission());

    expect(result.current.isSuperAdmin).toBe(false);
    expect(result.current.hasPermission("orders:read")).toBe(true);
    expect(result.current.hasPermission("orders:write")).toBe(true);
    expect(result.current.hasPermission("orders:delete")).toBe(false);
    expect(result.current.hasPermission("products:read")).toBe(false);
  });

  it("evaluates permission array with OR logic using hasPermission", () => {
    vi.spyOn(AuthModule, "useAuth").mockReturnValue({
      user: {
        id: "staff-2",
        email: "editor@ecom.local",
        roles: [{ id: "r-editor", name: "CONTENT_CREATOR" }],
        permissions: ["products:read"],
      },
      isAuthenticated: true,
      isLoading: false,
      login: vi.fn(),
      logout: vi.fn(),
      isLoggingIn: false,
      isLoggingOut: false,
    });

    const { result } = renderHook(() => usePermission());

    // products:read matches -> true
    expect(
      result.current.hasPermission(["products:read", "products:write"])
    ).toBe(true);
    // Neither matches -> false
    expect(
      result.current.hasPermission(["orders:read", "orders:write"])
    ).toBe(false);
  });

  it("evaluates permission array with AND logic using hasAllPermissions", () => {
    vi.spyOn(AuthModule, "useAuth").mockReturnValue({
      user: {
        id: "staff-3",
        email: "lead@ecom.local",
        roles: [{ id: "r-lead", name: "PRODUCT_LEAD" }],
        permissions: ["products:read", "products:write"],
      },
      isAuthenticated: true,
      isLoading: false,
      login: vi.fn(),
      logout: vi.fn(),
      isLoggingIn: false,
      isLoggingOut: false,
    });

    const { result } = renderHook(() => usePermission());

    // Both match -> true
    expect(
      result.current.hasAllPermissions(["products:read", "products:write"])
    ).toBe(true);
    // Missing products:delete -> false
    expect(
      result.current.hasAllPermissions([
        "products:read",
        "products:write",
        "products:delete",
      ])
    ).toBe(false);
  });
});
