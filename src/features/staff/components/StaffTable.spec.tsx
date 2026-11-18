import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { StaffTable } from "./StaffTable";
import type { StaffUser } from "../types/staff.types";

const mockStaffList: StaffUser[] = [
  {
    id: "staff-1",
    name: "Trần Super Admin",
    email: "superadmin@ecom.local",
    phone: "0900000001",
    role: "SUPER_ADMIN",
    roleName: "Quản trị viên Cấp cao",
    status: "ACTIVE",
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "staff-2",
    name: "Nguyễn Vận Hành",
    email: "ops@ecom.local",
    phone: "0900000002",
    role: "OPS_MANAGER",
    roleName: "Quản lý Vận hành",
    status: "ACTIVE",
    createdAt: "2026-01-02T00:00:00.000Z",
  },
];

describe("StaffTable Component", () => {
  it("renders staff rows and role labels with Vietnamese badges", () => {
    render(
      <StaffTable
        staffList={mockStaffList}
        total={2}
        page={1}
        limit={10}
        onPageChange={vi.fn()}
        onLimitChange={vi.fn()}
        onRequestSuspend={vi.fn()}
        onReinstate={vi.fn()}
        onBulkSuspend={vi.fn()}
        onBulkReinstate={vi.fn()}
      />,
    );

    expect(screen.getByText("Trần Super Admin")).toBeInTheDocument();
    expect(screen.getByText("superadmin@ecom.local")).toBeInTheDocument();
    expect(screen.getByText("Nguyễn Vận Hành")).toBeInTheDocument();
    expect(screen.getByText("ops@ecom.local")).toBeInTheDocument();
    expect(screen.getByText("Quản lý Vận hành")).toBeInTheDocument();
    expect(screen.getByText("Quản trị viên Cấp cao")).toBeInTheDocument();
  });

  it("protects SUPER_ADMIN: hide checkbox and disallow suspension", () => {
    render(
      <StaffTable
        staffList={mockStaffList}
        total={2}
        page={1}
        limit={10}
        onPageChange={vi.fn()}
        onLimitChange={vi.fn()}
        onRequestSuspend={vi.fn()}
        onReinstate={vi.fn()}
        onBulkSuspend={vi.fn()}
        onBulkReinstate={vi.fn()}
      />,
    );

    // Super Admin should not have a selectable checkbox
    expect(
      screen.queryByLabelText("Chọn nhân viên Trần Super Admin"),
    ).not.toBeInTheDocument();

    // Normal staff should have a selectable checkbox
    expect(
      screen.getByLabelText("Chọn nhân viên Nguyễn Vận Hành"),
    ).toBeInTheDocument();
  });
});
