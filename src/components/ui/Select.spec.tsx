import { createRef } from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Select } from "./Select";

describe("Select Component", () => {
  const mockOptions = [
    { value: "cat-1", label: "Áo sơ mi" },
    { value: "cat-2", label: "Quần tây" },
    { value: "cat-3", label: "Phụ kiện", disabled: true },
  ];

  it("renders with label and options array", () => {
    render(<Select label="Danh mục" options={mockOptions} defaultValue="cat-1" />);

    expect(screen.getByText("Danh mục")).toBeInTheDocument();
    expect(screen.getByRole("combobox")).toBeInTheDocument();
    expect(screen.getByText("Áo sơ mi")).toBeInTheDocument();
    expect(screen.getByText("Quần tây")).toBeInTheDocument();

    const disabledOption = screen.getByText("Phụ kiện");
    expect(disabledOption).toBeDisabled();
  });

  it("renders with children option elements", () => {
    render(
      <Select label="Trạng thái" defaultValue="active">
        <option value="active">Hoạt động</option>
        <option value="inactive">Tạm ngưng</option>
      </Select>
    );

    expect(screen.getByText("Hoạt động")).toBeInTheDocument();
    expect(screen.getByText("Tạm ngưng")).toBeInTheDocument();
  });

  it("renders error message and applies error styles", () => {
    render(<Select error="Vui lòng chọn danh mục" options={mockOptions} />);

    expect(screen.getByText("Vui lòng chọn danh mục")).toBeInTheDocument();
    const select = screen.getByRole("combobox");
    expect(select.className).toContain("border-[var(--bad)]");
  });

  it("renders hint message when error is absent", () => {
    render(<Select hint="Chọn danh mục cha" options={mockOptions} />);
    expect(screen.getByText("Chọn danh mục cha")).toBeInTheDocument();
  });

  it("forwards ref to select element and handles change", () => {
    const ref = createRef<HTMLSelectElement>();
    const handleChange = vi.fn();

    render(
      <Select
        ref={ref}
        options={mockOptions}
        defaultValue="cat-1"
        onChange={handleChange}
      />
    );

    expect(ref.current).toBeInstanceOf(HTMLSelectElement);
    const select = screen.getByRole("combobox");
    fireEvent.change(select, { target: { value: "cat-2" } });

    expect(handleChange).toHaveBeenCalledTimes(1);
    expect(ref.current?.value).toBe("cat-2");
  });

  it("disables select when disabled is true", () => {
    render(<Select disabled options={mockOptions} />);
    expect(screen.getByRole("combobox")).toBeDisabled();
  });
});
