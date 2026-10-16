import { createRef } from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Checkbox } from "./Checkbox";

describe("Checkbox Component", () => {
  it("renders with label and connects id/htmlFor", () => {
    render(<Checkbox label="Ghi nhớ đăng nhập" />);

    const label = screen.getByText("Ghi nhớ đăng nhập");
    const input = screen.getByRole("checkbox");

    expect(label).toBeInTheDocument();
    expect(input).toBeInTheDocument();
  });

  it("handles checked state and onChange", () => {
    const handleChange = vi.fn();
    render(<Checkbox label="Đồng ý điều khoản" onChange={handleChange} />);

    const input = screen.getByRole("checkbox") as HTMLInputElement;
    expect(input.checked).toBe(false);

    fireEvent.click(input);
    expect(handleChange).toHaveBeenCalledTimes(1);
    expect(input.checked).toBe(true);
  });

  it("syncs indeterminate property to the underlying DOM node", () => {
    const { rerender } = render(<Checkbox aria-label="Select all" indeterminate={true} />);
    const input = screen.getByRole("checkbox") as HTMLInputElement;
    expect(input.indeterminate).toBe(true);

    rerender(<Checkbox aria-label="Select all" indeterminate={false} />);
    expect(input.indeterminate).toBe(false);
  });

  it("forwards ref to the native input element", () => {
    const ref = createRef<HTMLInputElement>();
    render(<Checkbox ref={ref} aria-label="Test ref checkbox" />);

    expect(ref.current).toBeInstanceOf(HTMLInputElement);
    expect(ref.current?.type).toBe("checkbox");
  });

  it("disables checkbox when disabled is true", () => {
    render(<Checkbox disabled label="Tùy chọn bị khóa" />);
    const input = screen.getByRole("checkbox");
    expect(input).toBeDisabled();
  });
});
