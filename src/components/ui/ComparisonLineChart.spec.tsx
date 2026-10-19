import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { ComparisonLineChart } from "./ComparisonLineChart";

const DATA = [
  { label: "T2", current: 1000000, previous: 800000 },
  { label: "T3", current: 2500000, previous: 1200000 },
  { label: "T4", current: 1800000, previous: 2000000 },
];

describe("ComparisonLineChart", () => {
  it("draws the two lines, one point and one label per day, and is labelled for a screen reader", () => {
    const { container } = render(
      <ComparisonLineChart
        data={DATA}
        ariaLabel="Biểu đồ thử"
        activeIndex={null}
        onActiveIndexChange={vi.fn()}
      />,
    );

    expect(screen.getByRole("img", { name: "Biểu đồ thử" })).toBeInTheDocument();
    expect(screen.getByText("T2")).toBeInTheDocument();
    expect(screen.getByText("T4")).toBeInTheDocument();
    expect(screen.getAllByTestId(/^chart-point-/)).toHaveLength(3);
    // area + previous line + current line
    expect(container.querySelectorAll("path")).toHaveLength(3);
  });

  it("tells the page which point the pointer is on, and when it leaves", () => {
    const onActiveIndexChange = vi.fn();
    render(
      <ComparisonLineChart
        data={DATA}
        ariaLabel="Biểu đồ thử"
        activeIndex={null}
        onActiveIndexChange={onActiveIndexChange}
      />,
    );

    fireEvent.mouseEnter(screen.getByTestId("chart-point-1"));
    fireEvent.mouseLeave(screen.getByTestId("chart-point-1"));

    expect(onActiveIndexChange).toHaveBeenNthCalledWith(1, 1);
    expect(onActiveIndexChange).toHaveBeenNthCalledWith(2, null);
  });

  it("makes the active point bigger", () => {
    render(
      <ComparisonLineChart
        data={DATA}
        ariaLabel="Biểu đồ thử"
        activeIndex={2}
        onActiveIndexChange={vi.fn()}
      />,
    );

    expect(screen.getByTestId("chart-point-2").getAttribute("r")).toBe("5");
    expect(screen.getByTestId("chart-point-0").getAttribute("r")).toBe("3.5");
  });

  it("draws a single day without a broken (NaN) path", () => {
    const { container } = render(
      <ComparisonLineChart
        data={[DATA[0]]}
        ariaLabel="Một ngày"
        activeIndex={null}
        onActiveIndexChange={vi.fn()}
      />,
    );

    for (const path of Array.from(container.querySelectorAll("path"))) {
      expect(path.getAttribute("d")).not.toContain("NaN");
    }
  });
});
