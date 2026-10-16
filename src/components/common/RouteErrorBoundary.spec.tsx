import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { RouteErrorBoundary } from "./RouteErrorBoundary";

function ProblematicComponent({ shouldThrow }: { shouldThrow: boolean }) {
  if (shouldThrow) {
    throw new Error("Lỗi giả lập render thất bại");
  }
  return <div>Nội dung an toàn</div>;
}

describe("RouteErrorBoundary", () => {
  let consoleSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    consoleSpy.mockRestore();
  });

  it("renders children when no error occurs", () => {
    render(
      <RouteErrorBoundary>
        <ProblematicComponent shouldThrow={false} />
      </RouteErrorBoundary>
    );

    expect(screen.getByText("Nội dung an toàn")).toBeInTheDocument();
  });

  it("renders error alert fallback when child throws an error", () => {
    render(
      <RouteErrorBoundary>
        <ProblematicComponent shouldThrow={true} />
      </RouteErrorBoundary>
    );

    expect(
      screen.getByRole("heading", { name: "Đã xảy ra sự cố khi tải trang này" })
    ).toBeInTheDocument();
    expect(
      screen.getByText("Lỗi giả lập render thất bại")
    ).toBeInTheDocument();
  });

  it("resets error state when clicking 'Thử lại'", async () => {
    const user = userEvent.setup();
    let shouldThrow = true;

    const { rerender } = render(
      <RouteErrorBoundary>
        <ProblematicComponent shouldThrow={shouldThrow} />
      </RouteErrorBoundary>
    );

    expect(
      screen.getByText("Đã xảy ra sự cố khi tải trang này")
    ).toBeInTheDocument();

    shouldThrow = false;
    rerender(
      <RouteErrorBoundary>
        <ProblematicComponent shouldThrow={shouldThrow} />
      </RouteErrorBoundary>
    );

    const retryBtn = screen.getByRole("button", { name: "Thử lại" });
    await user.click(retryBtn);

    expect(screen.getByText("Nội dung an toàn")).toBeInTheDocument();
  });
});
