import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Modal } from "./Modal";
import { Badge } from "./Badge";

describe("Modal Primitive Component", () => {
  it("renders null when isOpen is false", () => {
    const { container } = render(
      <Modal isOpen={false} onClose={vi.fn()} title="Test Modal">
        <p>Modal Content</p>
      </Modal>
    );
    expect(container.firstChild).toBeNull();
  });

  it("renders title, subtitle, badge, content, and footer when open", () => {
    render(
      <Modal
        isOpen={true}
        onClose={vi.fn()}
        title="Tiêu đề Modal"
        subtitle="Mô tả phụ"
        badge={<Badge tone="ok">Hoạt động</Badge>}
        footer={<button type="button">Hành động</button>}
      >
        <p>Nội dung thân modal</p>
      </Modal>
    );

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText("Tiêu đề Modal")).toBeInTheDocument();
    expect(screen.getByText("Mô tả phụ")).toBeInTheDocument();
    expect(screen.getByText("Hoạt động")).toBeInTheDocument();
    expect(screen.getByText("Nội dung thân modal")).toBeInTheDocument();
    expect(screen.getByText("Hành động")).toBeInTheDocument();
  });

  it("calls onClose when clicking close button", async () => {
    const user = userEvent.setup();
    const handleClose = vi.fn();

    render(
      <Modal isOpen={true} onClose={handleClose} title="Tiêu đề">
        <p>Content</p>
      </Modal>
    );

    const closeBtn = screen.getByRole("button", { name: "Đóng hộp thoại" });
    await user.click(closeBtn);
    expect(handleClose).toHaveBeenCalledTimes(1);
  });

  it("calls onClose when pressing Escape key", () => {
    const handleClose = vi.fn();

    render(
      <Modal isOpen={true} onClose={handleClose} title="Tiêu đề">
        <p>Content</p>
      </Modal>
    );

    fireEvent.keyDown(window, { key: "Escape" });
    expect(handleClose).toHaveBeenCalledTimes(1);
  });

  it("calls onClose when clicking backdrop", () => {
    const handleClose = vi.fn();

    render(
      <Modal isOpen={true} onClose={handleClose} title="Tiêu đề">
        <p>Content</p>
      </Modal>
    );

    const backdrop = screen.getByRole("dialog");
    fireEvent.click(backdrop);
    expect(handleClose).toHaveBeenCalledTimes(1);
  });
});
