import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { CreateStaffDialog } from "./CreateStaffDialog";

describe("CreateStaffDialog Component", () => {
  const mockOnClose = vi.fn();
  const mockOnSubmit = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("không hiển thị khi isOpen = false", () => {
    render(
      <CreateStaffDialog
        isOpen={false}
        onClose={mockOnClose}
        onSubmit={mockOnSubmit}
      />,
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("hiển thị form tạo nhân viên và validate dữ liệu rỗng khi submit", async () => {
    render(
      <CreateStaffDialog
        isOpen={true}
        onClose={mockOnClose}
        onSubmit={mockOnSubmit}
      />,
    );

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText("Thêm nhân viên mới")).toBeInTheDocument();

    const submitBtn = screen.getByRole("button", { name: "Tạo tài khoản" });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(
        screen.getByText("Họ và tên nhân sự phải có ít nhất 2 ký tự"),
      ).toBeInTheDocument();
    });
    expect(mockOnSubmit).not.toHaveBeenCalled();
  });

  it("hiển thị popup thông báo mật khẩu tạm thời kèm nút Copy sau khi tạo thành công", async () => {
    const fakeCreatedResponse = {
      staff: {
        id: "s1",
        name: "Lê Kho",
        displayName: "Lê Kho",
        email: "staff1@ecom.vn",
        phone: "",
        role: "WAREHOUSE_STAFF" as any,
        roleName: "Thủ kho",
        status: "ACTIVE" as const,
        createdAt: "",
      },
      temporaryPassword: "GeneratedPass_XYZ123!",
    };

    render(
      <CreateStaffDialog
        isOpen={true}
        onClose={mockOnClose}
        onSubmit={mockOnSubmit}
        createdResult={fakeCreatedResponse}
      />,
    );

    expect(
      screen.getByText("Tài khoản đã được tạo thành công"),
    ).toBeInTheDocument();
    expect(
      screen.getByDisplayValue("GeneratedPass_XYZ123!"),
    ).toBeInTheDocument();

    const copyBtn = screen.getByRole("button", { name: /sao chép/i });
    expect(copyBtn).toBeInTheDocument();
  });
});
