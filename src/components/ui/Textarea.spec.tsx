import { createRef } from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Textarea } from "./Textarea";

describe("Textarea Component", () => {
  it("renders with label, placeholder and default rows", () => {
    render(
      <Textarea
        label="Mô tả sản phẩm"
        placeholder="Nhập mô tả chi tiết"
      />
    );

    expect(screen.getByText("Mô tả sản phẩm")).toBeInTheDocument();
    const textarea = screen.getByPlaceholderText("Nhập mô tả chi tiết");
    expect(textarea).toBeInTheDocument();
    expect(textarea).toHaveAttribute("rows", "3");
  });

  it("renders custom rows and required indicator", () => {
    render(<Textarea label="Ghi chú" required rows={5} placeholder="Ghi chú..." />);

    expect(screen.getByText("*")).toBeInTheDocument();
    const textarea = screen.getByPlaceholderText("Ghi chú...");
    expect(textarea).toHaveAttribute("rows", "5");
  });

  it("renders error message and applies error styles", () => {
    render(<Textarea error="Mô tả quá dài" placeholder="Desc" />);

    expect(screen.getByText("Mô tả quá dài")).toBeInTheDocument();
    const textarea = screen.getByPlaceholderText("Desc");
    expect(textarea.className).toContain("border-[var(--bad)]");
  });

  it("renders hint message when error is absent", () => {
    render(<Textarea hint="Tối đa 500 ký tự" placeholder="Desc" />);
    expect(screen.getByText("Tối đa 500 ký tự")).toBeInTheDocument();
  });

  it("forwards ref and handles text changes", () => {
    const ref = createRef<HTMLTextAreaElement>();
    const handleChange = vi.fn();

    render(
      <Textarea
        ref={ref}
        placeholder="Nhập ghi chú"
        onChange={handleChange}
      />
    );

    expect(ref.current).toBeInstanceOf(HTMLTextAreaElement);
    const textarea = screen.getByPlaceholderText("Nhập ghi chú");
    fireEvent.change(textarea, { target: { value: "Nội dung mẫu" } });

    expect(handleChange).toHaveBeenCalledTimes(1);
    expect(ref.current?.value).toBe("Nội dung mẫu");
  });

  it("disables textarea when disabled is true and uses block display without baseline gap", () => {
    render(<Textarea disabled placeholder="Vô hiệu hóa" />);
    const textarea = screen.getByPlaceholderText("Vô hiệu hóa");
    expect(textarea).toBeDisabled();
    expect(textarea.className).toContain("block");
  });
});
