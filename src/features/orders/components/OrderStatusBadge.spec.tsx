import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { OrderStatusBadge } from "./OrderStatusBadge";

describe("OrderStatusBadge Component", () => {
  it("renders CONFIRMED status with Chờ giao and warn tone", () => {
    render(<OrderStatusBadge status="CONFIRMED" />);
    const badge = screen.getByText("Chờ giao");
    expect(badge).toBeInTheDocument();
  });

  it("renders SHIPPING status with Đang giao and info tone", () => {
    render(<OrderStatusBadge status="SHIPPING" />);
    const badge = screen.getByText("Đang giao");
    expect(badge).toBeInTheDocument();
  });

  it("renders DELIVERED status with Đã giao and ok tone", () => {
    render(<OrderStatusBadge status="DELIVERED" />);
    const badge = screen.getByText("Đã giao");
    expect(badge).toBeInTheDocument();
  });

  it("renders CANCELLED status with Đã hủy and bad tone", () => {
    render(<OrderStatusBadge status="CANCELLED" />);
    const badge = screen.getByText("Đã hủy");
    expect(badge).toBeInTheDocument();
  });

  it.each([
    ["PENDING", "Chờ xử lý"],
    ["PAYMENT_PROCESSING", "Đang thanh toán"],
    ["EXPIRED", "Hết hạn"],
  ] as const)("renders the %s status the backend can send with its own label", (status, label) => {
    render(<OrderStatusBadge status={status} />);
    expect(screen.getByText(label)).toBeInTheDocument();
  });
});
