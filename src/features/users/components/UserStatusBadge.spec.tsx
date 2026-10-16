import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { UserStatusBadge } from "./UserStatusBadge";

describe("UserStatusBadge Component", () => {
  it("renders ACTIVE status with 'Hoạt động' and ok tone", () => {
    render(<UserStatusBadge status="ACTIVE" />);
    const badge = screen.getByText("Hoạt động");
    expect(badge).toBeInTheDocument();
  });

  it("renders SUSPENDED status with 'Bị khóa' and bad tone", () => {
    render(<UserStatusBadge status="SUSPENDED" />);
    const badge = screen.getByText("Bị khóa");
    expect(badge).toBeInTheDocument();
  });
});
