import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Pagination } from "./Pagination";

describe("Pagination Component", () => {
  it("renders pagination summary and navigation buttons correctly", () => {
    render(
      <Pagination
        page={1}
        limit={10}
        total={45}
        onPageChange={vi.fn()}
      />
    );

    expect(screen.getByText(/Hiển thị/i)).toBeInTheDocument();
    expect(screen.getByText("1 – 10")).toBeInTheDocument();
    expect(screen.getByText("45")).toBeInTheDocument();

    const prevBtn = screen.getByRole("button", { name: "Trang trước" });
    const nextBtn = screen.getByRole("button", { name: "Trang sau" });

    expect(prevBtn).toBeDisabled();
    expect(nextBtn).toBeEnabled();
  });

  it("calls onPageChange when clicking next and page numbers", async () => {
    const user = userEvent.setup();
    const handlePageChange = vi.fn();

    render(
      <Pagination
        page={1}
        limit={10}
        total={45}
        onPageChange={handlePageChange}
      />
    );

    const nextBtn = screen.getByRole("button", { name: "Trang sau" });
    await user.click(nextBtn);
    expect(handlePageChange).toHaveBeenCalledWith(2);

    const page3Btn = screen.getByRole("button", { name: "3" });
    await user.click(page3Btn);
    expect(handlePageChange).toHaveBeenCalledWith(3);
  });

  it("calls onLimitChange when selecting page size", async () => {
    const user = userEvent.setup();
    const handleLimitChange = vi.fn();

    render(
      <Pagination
        page={1}
        limit={10}
        total={100}
        onPageChange={vi.fn()}
        onLimitChange={handleLimitChange}
      />
    );

    const select = screen.getByRole("combobox", {
      name: "Số bản ghi trên mỗi trang",
    });
    await user.selectOptions(select, "20");
    expect(handleLimitChange).toHaveBeenCalledWith(20);
  });
});
