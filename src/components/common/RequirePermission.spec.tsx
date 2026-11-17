import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import * as UsePermissionModule from "@/hooks/usePermission";
import { RequirePermission } from "./RequirePermission";

describe("RequirePermission component", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("renders children when user has the required permission", () => {
    vi.spyOn(UsePermissionModule, "usePermission").mockReturnValue({
      hasPermission: vi.fn().mockReturnValue(true),
      hasAllPermissions: vi.fn(),
      isSuperAdmin: false,
      roles: [],
      permissions: ["products:write"],
    });

    render(
      <RequirePermission permission="products:write">
        <button type="button">Xóa sản phẩm</button>
      </RequirePermission>
    );

    expect(
      screen.getByRole("button", { name: "Xóa sản phẩm" })
    ).toBeInTheDocument();
  });

  it("hides children (mode='hide') when user lacks permission", () => {
    vi.spyOn(UsePermissionModule, "usePermission").mockReturnValue({
      hasPermission: vi.fn().mockReturnValue(false),
      hasAllPermissions: vi.fn(),
      isSuperAdmin: false,
      roles: [],
      permissions: [],
    });

    render(
      <RequirePermission permission="products:delete" mode="hide">
        <button type="button">Xóa vĩnh viễn</button>
      </RequirePermission>
    );

    expect(
      screen.queryByRole("button", { name: "Xóa vĩnh viễn" })
    ).not.toBeInTheDocument();
  });

  it("renders custom fallback when user lacks permission", () => {
    vi.spyOn(UsePermissionModule, "usePermission").mockReturnValue({
      hasPermission: vi.fn().mockReturnValue(false),
      hasAllPermissions: vi.fn(),
      isSuperAdmin: false,
      roles: [],
      permissions: [],
    });

    render(
      <RequirePermission
        permission="orders:export"
        fallback={<span>Bạn không có quyền xuất file</span>}
      >
        <button type="button">Xuất Excel</button>
      </RequirePermission>
    );

    expect(
      screen.queryByRole("button", { name: "Xuất Excel" })
    ).not.toBeInTheDocument();
    expect(
      screen.getByText("Bạn không có quyền xuất file")
    ).toBeInTheDocument();
  });

  it("disables element and wraps with Tooltip when mode='disable'", () => {
    vi.spyOn(UsePermissionModule, "usePermission").mockReturnValue({
      hasPermission: vi.fn().mockReturnValue(false),
      hasAllPermissions: vi.fn(),
      isSuperAdmin: false,
      roles: [],
      permissions: [],
    });

    render(
      <RequirePermission
        permission="system:settings:write"
        mode="disable"
        tooltip="Cần quyền quản trị hệ thống"
      >
        <button type="button">Lưu Cấu Hình</button>
      </RequirePermission>
    );

    const button = screen.getByRole("button", { name: "Lưu Cấu Hình" });
    expect(button).toBeInTheDocument();
    expect(button).toBeDisabled();
    expect(button.className).toContain("pointer-events-none");
    expect(button.className).toContain("opacity-50");
  });
});
