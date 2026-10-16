import { createRef } from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Input } from "./Input";

describe("Input Component", () => {
  it("renders with label and connects id/htmlFor", () => {
    render(<Input label="Tên người dùng" placeholder="Nhập tên" />);

    const input = screen.getByPlaceholderText("Nhập tên");
    const label = screen.getByText("Tên người dùng");

    expect(input).toBeInTheDocument();
    expect(label).toBeInTheDocument();
    expect(label).toHaveAttribute("for", input.getAttribute("id"));
  });

  it("renders required indicator when required is true", () => {
    render(<Input label="Email" required />);
    expect(screen.getByText("*")).toBeInTheDocument();
  });

  it("renders error message and applies error styling", () => {
    render(<Input label="Mã SKU" error="Mã SKU không hợp lệ" placeholder="SKU-1" />);

    expect(screen.getByText("Mã SKU không hợp lệ")).toBeInTheDocument();
    const input = screen.getByPlaceholderText("SKU-1");
    expect(input.className).toContain("border-[var(--bad)]");
  });

  it("renders hint message when error is absent", () => {
    render(<Input label="Mã SKU" hint="Ví dụ: AO-OXF-M" />);
    expect(screen.getByText("Ví dụ: AO-OXF-M")).toBeInTheDocument();
  });

  it("renders left and right icons", () => {
    render(
      <Input
        leftIcon={<span data-testid="left-icon">L</span>}
        rightIcon={<span data-testid="right-icon">R</span>}
        placeholder="Search"
      />
    );

    expect(screen.getByTestId("left-icon")).toBeInTheDocument();
    expect(screen.getByTestId("right-icon")).toBeInTheDocument();
  });

  it("forwards ref to the native input element", () => {
    const ref = createRef<HTMLInputElement>();
    render(<Input ref={ref} placeholder="Test ref" />);

    expect(ref.current).toBeInstanceOf(HTMLInputElement);
    expect(ref.current?.placeholder).toBe("Test ref");
  });

  it("handles user typing and triggers onChange", () => {
    const handleChange = vi.fn();
    render(<Input placeholder="Type here" onChange={handleChange} />);

    const input = screen.getByPlaceholderText("Type here");
    fireEvent.change(input, { target: { value: "Hello" } });

    expect(handleChange).toHaveBeenCalledTimes(1);
    expect((input as HTMLInputElement).value).toBe("Hello");
  });

  it("disables input when disabled is true", () => {
    render(<Input placeholder="Disabled input" disabled />);
    const input = screen.getByPlaceholderText("Disabled input");
    expect(input).toBeDisabled();
  });
});
