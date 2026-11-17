import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { RoleFormDialog } from "./RoleFormDialog";
import type { PermissionItem } from "../types/role.types";

describe("RoleFormDialog component", () => {
  const mockPermissions: Record<string, PermissionItem[]> = {
    Orders: [
      {
        id: "p1",
        code: "orders:read",
        name: "Xem đơn hàng",
        module: "Orders",
      },
      {
        id: "p2",
        code: "orders:write",
        name: "Xử lý đơn hàng",
        module: "Orders",
      },
    ],
  };

  it("renders create form when initialData is null", () => {
    render(
      <RoleFormDialog
        isOpen={true}
        onClose={vi.fn()}
        onSubmit={vi.fn()}
        initialData={null}
        permissionGroups={mockPermissions}
        isLoadingPermissions={false}
        isSubmitting={false}
      />
    );

    expect(screen.getByText("Tạo vai trò mới")).toBeInTheDocument();
    expect(screen.getByLabelText(/Mã vai trò/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Tên vai trò/i)).toBeInTheDocument();
    expect(screen.getByText("Xem đơn hàng")).toBeInTheDocument();
  });

  it("pre-fills form when editing role and disables code input", () => {
    render(
      <RoleFormDialog
        isOpen={true}
        onClose={vi.fn()}
        onSubmit={vi.fn()}
        initialData={{
          id: "role-1",
          code: "ORDER_SPECIALIST",
          name: "Chuyên viên đơn",
          description: "Mô tả vai trò",
          isSystem: false,
          createdAt: "2026-01-01",
          updatedAt: "2026-01-01",
          permissions: [mockPermissions.Orders[0]],
        }}
        permissionGroups={mockPermissions}
        isLoadingPermissions={false}
        isSubmitting={false}
      />
    );

    expect(screen.getByText(/Chỉnh sửa vai trò: Chuyên viên đơn/i)).toBeInTheDocument();
    const codeInput = screen.getByLabelText(/Mã vai trò/i) as HTMLInputElement;
    expect(codeInput.value).toBe("ORDER_SPECIALIST");
    expect(codeInput).toBeDisabled();

    const nameInput = screen.getByLabelText(/Tên vai trò/i) as HTMLInputElement;
    expect(nameInput.value).toBe("Chuyên viên đơn");
  });

  it("submits valid form data", async () => {
    const handleSubmit = vi.fn().mockResolvedValue(undefined);
    const handleClose = vi.fn();

    render(
      <RoleFormDialog
        isOpen={true}
        onClose={handleClose}
        onSubmit={handleSubmit}
        initialData={null}
        permissionGroups={mockPermissions}
        isLoadingPermissions={false}
        isSubmitting={false}
      />
    );

    fireEvent.change(screen.getByLabelText(/Mã vai trò/i), {
      target: { value: "WAREHOUSE_LEAD" },
    });
    fireEvent.change(screen.getByLabelText(/Tên vai trò/i), {
      target: { value: "Trưởng kho" },
    });

    // Check first permission checkbox
    const checkbox = screen.getByLabelText(/Xem đơn hàng/i);
    fireEvent.click(checkbox);

    fireEvent.click(screen.getByRole("button", { name: "Tạo vai trò" }));

    await waitFor(() => {
      expect(handleSubmit).toHaveBeenCalledWith({
        code: "WAREHOUSE_LEAD",
        name: "Trưởng kho",
        description: "",
        permissionIds: ["p1"],
      });
    });

    expect(handleClose).toHaveBeenCalled();
  });
});
