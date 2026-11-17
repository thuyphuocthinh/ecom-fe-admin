import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import * as UsePermissionModule from "@/hooks/usePermission";
import { roleService } from "@/features/roles/services/role.service";
import { RolesPage } from "./RolesPage";

describe("RolesPage Integration", () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  const mockRoles = [
    {
      id: "role-1",
      code: "SUPER_ADMIN",
      name: "Quản trị viên cấp cao",
      description: "Quyền quản trị tối cao",
      isSystem: true,
      permissionsCount: 20,
      usersCount: 1,
      createdAt: "2026-01-01",
      updatedAt: "2026-01-01",
    },
    {
      id: "role-2",
      code: "MARKETING_STAFF",
      name: "Nhân viên Marketing",
      description: "Quản lý voucher",
      isSystem: false,
      permissionsCount: 5,
      usersCount: 3,
      createdAt: "2026-01-01",
      updatedAt: "2026-01-01",
    },
  ];

  beforeEach(() => {
    vi.restoreAllMocks();
    queryClient.clear();

    vi.spyOn(UsePermissionModule, "usePermission").mockReturnValue({
      hasPermission: vi.fn().mockReturnValue(true),
      hasAllPermissions: vi.fn().mockReturnValue(true),
      isSuperAdmin: true,
      roles: [],
      permissions: [],
    });

    vi.spyOn(roleService, "listRoles").mockResolvedValue(mockRoles);
    vi.spyOn(roleService, "listPermissions").mockResolvedValue({
      Vouchers: [
        { id: "v1", code: "vouchers:read", name: "Xem voucher", module: "Vouchers" },
      ],
    });
  });

  it("renders page header and list of roles", async () => {
    render(
      <QueryClientProvider client={queryClient}>
        <RolesPage />
      </QueryClientProvider>
    );

    expect(screen.getByText("Vai trò & Phân quyền")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Tạo vai trò mới/i })
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText("Quản trị viên cấp cao")).toBeInTheDocument();
      expect(screen.getByText("Nhân viên Marketing")).toBeInTheDocument();
    });
  });

  it("opens create dialog when clicking Tạo vai trò mới", async () => {
    render(
      <QueryClientProvider client={queryClient}>
        <RolesPage />
      </QueryClientProvider>
    );

    await waitFor(() => {
      expect(screen.getByText("Quản trị viên cấp cao")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /Tạo vai trò mới/i }));

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Tạo vai trò mới" })
    ).toBeInTheDocument();
  });
});
