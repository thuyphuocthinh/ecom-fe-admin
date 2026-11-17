import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { Forbidden403Page } from "./Forbidden403Page";

describe("Forbidden403Page component", () => {
  it("renders 403 status title and return button", () => {
    render(
      <MemoryRouter>
        <Forbidden403Page />
      </MemoryRouter>
    );

    expect(
      screen.getByText("403 - Không Có Quyền Truy Cập")
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Trở về Trang chủ" })
    ).toBeInTheDocument();
  });
});
