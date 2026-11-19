import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { ResetStaffPasswordDialog } from "./ResetStaffPasswordDialog";

describe("ResetStaffPasswordDialog Component", () => {
  const targetStaff = {
    id: "staff_1",
    name: "Hoàng Văn Quản Lý",
    email: "nhanvien@ecom.vn",
    phone: "",
    role: "OPS_MANAGER" as any,
    roleName: "Quản lý Vận hành",
    status: "ACTIVE" as const,
    createdAt: "",
  };

  it("hiển thị thông tin nhân viên cần reset và cho phép sinh mật khẩu ngẫu nhiên", async () => {
    const handleReset = vi.fn().mockResolvedValue(undefined);

    render(
      <ResetStaffPasswordDialog
        isOpen={true}
        targetStaff={targetStaff}
        onClose={vi.fn()}
        onReset={handleReset}
      />,
    );

    expect(screen.getByText(/Hoàng Văn Quản Lý/i)).toBeInTheDocument();
    expect(screen.getByText(/nhanvien@ecom.vn/i)).toBeInTheDocument();

    const passInput = screen.getByPlaceholderText(
      "Nhập mật khẩu mới...",
    ) as HTMLInputElement;
    expect(passInput.value).toBe("");

    // Click nút "Tạo ngẫu nhiên"
    const genBtn = screen.getByRole("button", { name: "Tạo ngẫu nhiên" });
    fireEvent.click(genBtn);

    expect(passInput.value.length).toBeGreaterThanOrEqual(16);

    // Submit form
    const saveBtn = screen.getByRole("button", { name: "Lưu mật khẩu mới" });
    fireEvent.click(saveBtn);

    await waitFor(() => {
      expect(handleReset).toHaveBeenCalledWith({
        staffId: "staff_1",
        newPassword: passInput.value,
      });
    });
  });
});
