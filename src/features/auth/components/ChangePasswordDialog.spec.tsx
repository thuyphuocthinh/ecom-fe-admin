import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { ChangePasswordDialog } from "./ChangePasswordDialog";
import * as mutationHook from "../hooks/useChangePasswordMutation";

vi.mock("../hooks/useChangePasswordMutation", () => ({
  useChangePasswordMutation: vi.fn(),
}));

describe("ChangePasswordDialog Component", () => {
  it("không hiển thị khi isOpen = false", () => {
    vi.spyOn(mutationHook, "useChangePasswordMutation").mockReturnValue({
      mutateAsync: vi.fn(),
      isPending: false,
    } as any);

    const { container } = render(
      <ChangePasswordDialog isOpen={false} onClose={vi.fn()} />
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("hiển thị form đổi mật khẩu với đầy đủ 3 trường", () => {
    vi.spyOn(mutationHook, "useChangePasswordMutation").mockReturnValue({
      mutateAsync: vi.fn(),
      isPending: false,
    } as any);

    render(<ChangePasswordDialog isOpen={true} onClose={vi.fn()} />);

    expect(screen.getByText("Đổi mật khẩu cá nhân")).toBeInTheDocument();
    expect(screen.getByLabelText(/Mật khẩu hiện tại/)).toBeInTheDocument();
    expect(screen.getByLabelText(/^Mật khẩu mới/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Xác nhận mật khẩu mới/)).toBeInTheDocument();
  });

  it("báo lỗi validate khi xác nhận mật khẩu không khớp", async () => {
    vi.spyOn(mutationHook, "useChangePasswordMutation").mockReturnValue({
      mutateAsync: vi.fn(),
      isPending: false,
    } as any);

    render(<ChangePasswordDialog isOpen={true} onClose={vi.fn()} />);

    fireEvent.change(screen.getByLabelText(/Mật khẩu hiện tại/), {
      target: { value: "OldPassword123!" },
    });
    fireEvent.change(screen.getByLabelText(/^Mật khẩu mới/), {
      target: { value: "NewPassword456@" },
    });
    fireEvent.change(screen.getByLabelText(/Xác nhận mật khẩu mới/), {
      target: { value: "WrongMatch789#" },
    });

    fireEvent.click(screen.getByText("Lưu thay đổi"));

    await waitFor(() => {
      expect(
        screen.getByText("Xác nhận mật khẩu mới không khớp")
      ).toBeInTheDocument();
    });
  });

  it("báo lỗi validate khi gõ onChange không đủ độ dài", async () => {
    vi.spyOn(mutationHook, "useChangePasswordMutation").mockReturnValue({
      mutateAsync: vi.fn(),
      isPending: false,
    } as any);

    render(<ChangePasswordDialog isOpen={true} onClose={vi.fn()} />);

    fireEvent.change(screen.getByLabelText(/Mật khẩu hiện tại/), {
      target: { value: "123" },
    });

    await waitFor(() => {
      expect(
        screen.getByText("Mật khẩu hiện tại phải có ít nhất 8 ký tự")
      ).toBeInTheDocument();
    });
  });

  it("báo lỗi validate khi submit form trống", async () => {
    vi.spyOn(mutationHook, "useChangePasswordMutation").mockReturnValue({
      mutateAsync: vi.fn(),
      isPending: false,
    } as any);

    render(<ChangePasswordDialog isOpen={true} onClose={vi.fn()} />);

    fireEvent.click(screen.getByText("Lưu thay đổi"));

    await waitFor(() => {
      expect(
        screen.getByText("Mật khẩu hiện tại phải có ít nhất 8 ký tự")
      ).toBeInTheDocument();
      expect(
        screen.getByText("Mật khẩu mới phải có ít nhất 8 ký tự")
      ).toBeInTheDocument();
      expect(
        screen.getByText("Vui lòng xác nhận lại mật khẩu mới")
      ).toBeInTheDocument();
    });
  });

  it("gọi mutateAsync khi form hợp lệ", async () => {
    const mutateAsync = vi.fn().mockResolvedValue(undefined);
    vi.spyOn(mutationHook, "useChangePasswordMutation").mockReturnValue({
      mutateAsync,
      isPending: false,
    } as any);

    render(<ChangePasswordDialog isOpen={true} onClose={vi.fn()} />);

    fireEvent.change(screen.getByLabelText(/Mật khẩu hiện tại/), {
      target: { value: "OldPassword123!" },
    });
    fireEvent.change(screen.getByLabelText(/^Mật khẩu mới/), {
      target: { value: "NewPassword456@" },
    });
    fireEvent.change(screen.getByLabelText(/Xác nhận mật khẩu mới/), {
      target: { value: "NewPassword456@" },
    });

    fireEvent.click(screen.getByText("Lưu thay đổi"));

    await waitFor(() => {
      expect(mutateAsync).toHaveBeenCalledWith({
        currentPassword: "OldPassword123!",
        newPassword: "NewPassword456@",
      });
    });
  });
});
