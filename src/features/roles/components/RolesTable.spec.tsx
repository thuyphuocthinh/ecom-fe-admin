import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import * as UsePermissionModule from "@/hooks/usePermission";
import { RolesTable } from "./RolesTable";
import type { RoleItem } from "../types/role.types";

describe("RolesTable component", () => {
  const mockRoles: RoleItem[] = [
    {
      id: "role-1",
      code: "SUPER_ADMIN",
      name: "Quản trị cấp cao",
      description: "Toàn quyền quản trị hệ thống",
      isSystem: true,
      permissionsCount: 25,
      usersCount: 2,
      createdAt: "2026-01-01T00:00:00Z",
      updatedAt: "2026-01-01T00:00:00Z",
    },
    {
      id: "role-2",
      code: "ORDER_SPECIALIST",
      name: "Chuyên viên đơn hàng",
      description: "Chỉ xử lý đơn hàng",
      isSystem: false,
      permissionsCount: 4,
      usersCount: 5,
      createdAt: "2026-02-01T00:00:00Z",
      updatedAt: "2026-02-01T00:00:00Z",
    },
  ];

  it("renders table with role details and badges", () => {
    vi.spyOn(UsePermissionModule, "usePermission").mockReturnValue({
      hasPermission: vi.fn().mockReturnValue(true),
      hasAllPermissions: vi.fn(),
      isSuperAdmin: true,
      roles: [],
      permissions: [],
    });

    render(
      <RolesTable
        roles={mockRoles}
        isLoading={false}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />
    );

    expect(screen.getByText("Quản trị cấp cao")).toBeInTheDocument();
    expect(screen.getByText("SUPER_ADMIN")).toBeInTheDocument();
    expect(screen.getByText("Hệ thống")).toBeInTheDocument();

    expect(screen.getByText("Chuyên viên đơn hàng")).toBeInTheDocument();
    expect(screen.getByText("ORDER_SPECIALIST")).toBeInTheDocument();
    expect(screen.getByText("Tùy biến")).toBeInTheDocument();
  });

  it("calls onEdit when clicking Sửa button", () => {
    vi.spyOn(UsePermissionModule, "usePermission").mockReturnValue({
      hasPermission: vi.fn().mockReturnValue(true),
      hasAllPermissions: vi.fn(),
      isSuperAdmin: true,
      roles: [],
      permissions: [],
    });

    const handleEdit = vi.fn();
    render(
      <RolesTable
        roles={mockRoles}
        isLoading={false}
        onEdit={handleEdit}
        onDelete={vi.fn()}
      />
    );

    const editButtons = screen.getAllByRole("button", { name: /Sửa/i });
    fireEvent.click(editButtons[0]);

    expect(handleEdit).toHaveBeenCalledWith(mockRoles[0]);
  });

  it("shows Xóa button only for non-system roles and calls onDelete", () => {
    vi.spyOn(UsePermissionModule, "usePermission").mockReturnValue({
      hasPermission: vi.fn().mockReturnValue(true),
      hasAllPermissions: vi.fn(),
      isSuperAdmin: true,
      roles: [],
      permissions: [],
    });

    const handleDelete = vi.fn();
    render(
      <RolesTable
        roles={mockRoles}
        isLoading={false}
        onEdit={vi.fn()}
        onDelete={handleDelete}
      />
    );

    const deleteButtons = screen.getAllByRole("button", { name: /Xóa/i });
    expect(deleteButtons).toHaveLength(1); // Only for ORDER_SPECIALIST

    fireEvent.click(deleteButtons[0]);
    expect(handleDelete).toHaveBeenCalledWith(mockRoles[1]);
  });
});
