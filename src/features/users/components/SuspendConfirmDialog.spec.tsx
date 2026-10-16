import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SuspendConfirmDialog } from "./SuspendConfirmDialog";

describe("SuspendConfirmDialog Component", () => {
  it("does not render when isOpen is false", () => {
    const { container } = render(
      <SuspendConfirmDialog
        isOpen={false}
        onClose={vi.fn()}
        onConfirm={vi.fn()}
        userEmail="test@example.com"
      />
    );
    expect(container.firstChild).toBeNull();
  });

  it("renders single user suspend confirmation dialog", () => {
    render(
      <SuspendConfirmDialog
        isOpen={true}
        onClose={vi.fn()}
        onConfirm={vi.fn()}
        userEmail="an.nguyen@gmail.com"
      />
    );

    expect(
      screen.getByRole("heading", { name: /khóa tài khoản an\.nguyen@gmail\.com\?/i })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/họ sẽ bị đăng xuất khỏi mọi thiết bị/i)
    ).toBeInTheDocument();
  });

  it("renders bulk suspend confirmation when count > 1", () => {
    render(
      <SuspendConfirmDialog
        isOpen={true}
        onClose={vi.fn()}
        onConfirm={vi.fn()}
        count={3}
      />
    );

    expect(
      screen.getByRole("heading", { name: "Khóa 3 tài khoản?" })
    ).toBeInTheDocument();
  });

  it("calls onConfirm when confirm button is clicked", async () => {
    const user = userEvent.setup();
    const handleConfirm = vi.fn();

    render(
      <SuspendConfirmDialog
        isOpen={true}
        onClose={vi.fn()}
        onConfirm={handleConfirm}
        userEmail="an.nguyen@gmail.com"
      />
    );

    const confirmBtn = screen.getByRole("button", { name: /khóa tài khoản/i });
    await user.click(confirmBtn);

    expect(handleConfirm).toHaveBeenCalledTimes(1);
  });

  it("calls onClose when Cancel button or Escape key is triggered", async () => {
    const user = userEvent.setup();
    const handleClose = vi.fn();

    render(
      <SuspendConfirmDialog
        isOpen={true}
        onClose={handleClose}
        onConfirm={vi.fn()}
        userEmail="an.nguyen@gmail.com"
      />
    );

    const cancelBtn = screen.getByRole("button", { name: "Hủy" });
    await user.click(cancelBtn);
    expect(handleClose).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(window, { key: "Escape" });
    expect(handleClose).toHaveBeenCalledTimes(2);
  });
});
