import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { AiMessageBubble } from "./AiMessageBubble";

describe("AiMessageBubble (admin)", () => {
  it("renders assistant message with markdown table, internal link navigation, and OpsResultCards", async () => {
    const onNavigate = vi.fn();

    render(
      <MemoryRouter>
        <AiMessageBubble
          message={{
            id: "a-1",
            role: "assistant",
            content:
              "| Mã | Trạng thái |\n| --- | --- |\n| #ORD-2026-0412 | [Mở đơn](/orders/o-1) |\n\nĐây là danh sách đơn chờ giao:",
            resultCards: {
              orders: [
                {
                  id: "o-1",
                  orderNumber: "ORD-2026-0412",
                  customerName: "Nguyễn Minh Anh",
                  paymentMethod: "COD",
                  status: "CONFIRMED",
                  totalAmount: 1250000,
                },
              ],
              inventory: [
                {
                  id: "sku-1",
                  skuCode: "SKU-BL-15",
                  productName: "Balo Laptop 15",
                  available: 0,
                  stockStatus: "OUT",
                },
              ],
            },
          }}
          domain="orders"
          isLast={false}
          isStreaming={false}
          onSelectStarter={vi.fn()}
          onRetryReset={vi.fn()}
          onNavigate={onNavigate}
        />
      </MemoryRouter>,
    );

    expect(screen.getByRole("table")).toBeInTheDocument();
    const orderLink = screen.getByRole("link", { name: "Mở đơn" });
    expect(orderLink).toHaveAttribute("href", "/orders/o-1");
    await userEvent.click(orderLink);
    expect(onNavigate).toHaveBeenCalledTimes(1);

    expect(screen.getByText("Chờ giao")).toBeInTheDocument();
    expect(screen.getByText("Balo Laptop 15")).toBeInTheDocument();
    expect(screen.getByText("Hết (0)")).toBeInTheDocument();
  });

  it("renders compact circular retry icon button with hover tooltip on error messages", async () => {
    const onRetryReset = vi.fn();

    render(
      <AiMessageBubble
        message={{
          id: "err-1",
          role: "assistant",
          content: "",
          errorMessage: "Hệ thống đang bận, hãy thử lại sau.",
        }}
        domain="orders"
        isLast
        isStreaming={false}
        onSelectStarter={vi.fn()}
        onRetryReset={onRetryReset}
      />,
    );

    expect(screen.getByText("Chưa gửi được tin nhắn")).toBeInTheDocument();
    expect(screen.queryByText("Bắt đầu lại")).not.toBeInTheDocument();

    const retryButton = screen.getByRole("button", { name: "Thử lại" });
    expect(retryButton.className).toContain("w-8");
    expect(retryButton.className).toContain("rounded-full");
    expect(retryButton.querySelector("svg")).toBeInTheDocument();

    await userEvent.hover(retryButton);
    await waitFor(() => {
      expect(screen.getByRole("tooltip")).toHaveTextContent("Thử lại");
    });

    await userEvent.click(retryButton);
    expect(onRetryReset).toHaveBeenCalledTimes(1);
  });

  it("renders user attached images and admin HITL approval card actions", async () => {
    const onApprovalDecision = vi.fn();
    const approval = {
      sessionId: "sess-admin-1",
      messageId: "ckpt-admin-1",
      toolName: "admin_cancel_order",
      summary: "Hủy đơn hàng #ORD-444 do khách yêu cầu",
      preview: "orderId: ord-444",
      status: "pending" as const,
    };

    const { rerender } = render(
      <AiMessageBubble
        message={{
          id: "u-img",
          role: "user",
          content: "Kiểm tra ảnh kiện hàng lỗi",
          images: ["https://cdn.example.com/box.webp"],
        }}
        domain="orders"
        isLast={false}
        isStreaming={false}
        onSelectStarter={vi.fn()}
        onRetryReset={vi.fn()}
      />,
    );

    const img = screen.getByRole("img", { name: "Ảnh đính kèm" });
    expect(img).toHaveAttribute("src", "https://cdn.example.com/box.webp");

    rerender(
      <AiMessageBubble
        message={{
          id: "a-hitl",
          role: "assistant",
          content: "Vui lòng xác nhận trước khi hủy đơn.",
          approval,
        }}
        domain="orders"
        isLast
        isStreaming={false}
        onSelectStarter={vi.fn()}
        onRetryReset={vi.fn()}
        onApprovalDecision={onApprovalDecision}
      />,
    );

    expect(
      screen.getByText("Xác nhận hủy đơn hàng (Admin)"),
    ).toBeInTheDocument();
    expect(screen.getByText("Chờ xác nhận")).toBeInTheDocument();

    await userEvent.click(
      screen.getByRole("button", { name: "Xác nhận thực thi" }),
    );
    expect(onApprovalDecision).toHaveBeenCalledWith(
      "a-hitl",
      approval,
      "approve",
    );

    await userEvent.click(screen.getByRole("button", { name: "Từ chối" }));
    expect(onApprovalDecision).toHaveBeenCalledWith(
      "a-hitl",
      approval,
      "reject",
    );
  });
});
