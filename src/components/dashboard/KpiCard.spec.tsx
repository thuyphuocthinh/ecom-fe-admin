import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { DollarSign } from "lucide-react";
import { KpiCard } from "./KpiCard";

describe("KpiCard Component", () => {
  it("renders title, formatted value and subtitle correctly", () => {
    render(
      <KpiCard
        title="Tổng doanh thu"
        value="₫145,280,000"
        icon={DollarSign}
        subtitle="Dữ liệu hôm nay"
        testId="test-kpi"
      />
    );

    expect(screen.getByText("Tổng doanh thu")).toBeInTheDocument();
    expect(screen.getByText("₫145,280,000")).toBeInTheDocument();
    expect(screen.getByText("Dữ liệu hôm nay")).toBeInTheDocument();
  });

  it("renders positive trend indicator with percentage", () => {
    render(
      <KpiCard
        title="Doanh thu tuần"
        value="₫50,000,000"
        icon={DollarSign}
        trend={{
          percent: 12.5,
          isUp: true,
          note: "so với tuần trước",
        }}
      />
    );

    expect(screen.getByText("+12.5%")).toBeInTheDocument();
    expect(screen.getByText("so với tuần trước")).toBeInTheDocument();
  });
});
