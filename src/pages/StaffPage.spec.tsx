import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { BrowserRouter } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import * as UsePermissionModule from "@/hooks/usePermission";
import { StaffPage } from "./StaffPage";
import { staffService } from "@/features/staff";
import type { StaffUser } from "@/features/staff/types/staff.types";
import { pagedOf } from "@/test-utils/paged";

const MOCK_STAFF: StaffUser[] = [
  {
    id: "staff-001",
    name: "Trần Super Admin",
    email: "superadmin@ecom.local",
    phone: "0900 000 001",
    role: "SUPER_ADMIN",
    roleName: "Quản trị viên Cấp cao",
    status: "ACTIVE",
    createdAt: "2026-03-20T08:00:00.000Z",
  },
  {
    id: "staff-002",
    name: "Lê Vận Hành",
    email: "ops@ecom.local",
    phone: "0901 234 567",
    role: "OPS_MANAGER",
    roleName: "Quản lý Vận hành",
    status: "ACTIVE",
    createdAt: "2026-08-15T09:30:00.000Z",
  },
  {
    id: "staff-003",
    name: "Nhân viên Kho Khóa",
    email: "warehouse.locked@ecom.local",
    phone: "0934 112 233",
    role: "WAREHOUSE_STAFF",
    roleName: "Thủ kho",
    status: "SUSPENDED",
    createdAt: "2026-09-18T16:45:00.000Z",
  },
];

function renderWithProviders() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <StaffPage />
      </BrowserRouter>
    </QueryClientProvider>,
  );
}

describe("StaffPage Integration", () => {
  beforeEach(() => {
    window.history.pushState({}, "", "/");
    vi.restoreAllMocks();
    vi.spyOn(UsePermissionModule, "usePermission").mockReturnValue({
      hasPermission: vi.fn().mockReturnValue(true),
      hasAllPermissions: vi.fn().mockReturnValue(true),
      isSuperAdmin: true,
    } as any);

    vi.spyOn(staffService, "getStaffList").mockResolvedValue(
      pagedOf(MOCK_STAFF),
    );
    vi.spyOn(staffService, "getStatusCounts").mockResolvedValue({
      "": 3,
      ACTIVE: 2,
      SUSPENDED: 1,
    });
  });

  it("renders page header, status tabs, and staff rows", async () => {
    renderWithProviders();

    expect(
      screen.getByRole("heading", {
        name: "Tài khoản Nhân viên & Phân quyền",
        level: 1,
      }),
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText("Trần Super Admin")).toBeInTheDocument();
      expect(screen.getByText("Lê Vận Hành")).toBeInTheDocument();
      expect(screen.getByText("Nhân viên Kho Khóa")).toBeInTheDocument();
    });
  });

  it("filters staff list by search input", async () => {
    const user = userEvent.setup();
    renderWithProviders();

    const searchInput = screen.getByPlaceholderText(
      "Tìm theo tên, email, SĐT nhân viên…",
    );
    await user.type(searchInput, "ops");

    await waitFor(() => {
      expect(staffService.getStaffList).toHaveBeenCalledWith(
        expect.objectContaining({
          query: "ops",
        }),
      );
    });
  });
});
