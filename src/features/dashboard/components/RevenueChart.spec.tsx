import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { RevenueChart } from "./RevenueChart";

const DATA = [
  { label: "T2", current: 1000000, previous: 800000 },
  { label: "T3", current: 2500000, previous: 1200000 },
];

describe("RevenueChart", () => {
  it("says there is nothing to draw when the backend sent no days", () => {
    render(<RevenueChart data={[]} />);

    expect(screen.getByText("Không có dữ liệu biểu đồ")).toBeInTheDocument();
  });

  it("shows the title, the legend and the chart", () => {
    render(<RevenueChart data={DATA} />);

    expect(screen.getByRole("heading", { level: 2, name: /doanh thu theo ngày/i })).toBeInTheDocument();
    expect(screen.getByText("Kỳ này")).toBeInTheDocument();
    expect(screen.getByText("Kỳ trước")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: /biểu đồ doanh thu/i })).toBeInTheDocument();
  });

  it("shows both periods' revenue of a day while the pointer is on its point", () => {
    render(<RevenueChart data={DATA} />);

    fireEvent.mouseEnter(screen.getByTestId("chart-point-1"));

    expect(screen.getByText(/Kỳ này: .*2\.500\.000/)).toBeInTheDocument();
    expect(screen.getByText(/Kỳ trước: .*1\.200\.000/)).toBeInTheDocument();

    fireEvent.mouseLeave(screen.getByTestId("chart-point-1"));

    expect(screen.queryByText(/Kỳ này: /)).toBeNull();
  });
});
