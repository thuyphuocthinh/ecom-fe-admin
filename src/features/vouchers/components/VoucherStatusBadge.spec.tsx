import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { VoucherStatusBadge } from "./VoucherStatusBadge";

describe("VoucherStatusBadge", () => {
  it("renders correct labels for each voucher status", () => {
    const { rerender } = render(<VoucherStatusBadge status="ACTIVE" />);
    expect(screen.getByText("Đang diễn ra")).toBeInTheDocument();

    rerender(<VoucherStatusBadge status="UPCOMING" />);
    expect(screen.getByText("Sắp diễn ra")).toBeInTheDocument();

    rerender(<VoucherStatusBadge status="EXPIRED" />);
    expect(screen.getByText("Đã hết hạn")).toBeInTheDocument();

    rerender(<VoucherStatusBadge status="DISABLED" />);
    expect(screen.getByText("Tạm ngưng")).toBeInTheDocument();
  });
});
