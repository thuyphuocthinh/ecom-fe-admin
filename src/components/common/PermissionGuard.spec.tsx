import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import * as UsePermissionModule from "@/hooks/usePermission";
import { PermissionGuard } from "./PermissionGuard";

describe("PermissionGuard component", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("renders protected content when user has required permission", () => {
    vi.spyOn(UsePermissionModule, "usePermission").mockReturnValue({
      hasPermission: vi.fn().mockReturnValue(true),
      hasAllPermissions: vi.fn(),
      isSuperAdmin: false,
      roles: [],
      permissions: ["orders:read"],
    });

    render(
      <PermissionGuard permission="orders:read">
        <div>Trang Quản Lý Đơn Hàng</div>
      </PermissionGuard>
    );

    expect(
      screen.getByText("Trang Quản Lý Đơn Hàng")
    ).toBeInTheDocument();
  });

  it("renders 403 Forbidden page by default when user lacks required permission", () => {
    vi.spyOn(UsePermissionModule, "usePermission").mockReturnValue({
      hasPermission: vi.fn().mockReturnValue(false),
      hasAllPermissions: vi.fn(),
      isSuperAdmin: false,
      roles: [],
      permissions: [],
    });

    render(
      <MemoryRouter>
        <PermissionGuard permission="system:roles:read">
          <div>Trang Quản Trị Vai Trò</div>
        </PermissionGuard>
      </MemoryRouter>
    );

    expect(
      screen.queryByText("Trang Quản Trị Vai Trò")
    ).not.toBeInTheDocument();
    expect(
      screen.getByText("403 - Không Có Quyền Truy Cập")
    ).toBeInTheDocument();
  });

  it("renders custom fallback when provided and permission is denied", () => {
    vi.spyOn(UsePermissionModule, "usePermission").mockReturnValue({
      hasPermission: vi.fn().mockReturnValue(false),
      hasAllPermissions: vi.fn(),
      isSuperAdmin: false,
      roles: [],
      permissions: [],
    });

    render(
      <PermissionGuard
        permission="system:roles:read"
        fallback={<div>Tài khoản của bạn không được phép xem trang này</div>}
      >
        <div>Trang Quản Trị Vai Trò</div>
      </PermissionGuard>
    );

    expect(
      screen.getByText("Tài khoản của bạn không được phép xem trang này")
    ).toBeInTheDocument();
  });
});
