import { describe, expect, it } from "vitest";
import { parseHistoryMessages } from "./parse-history";

describe("parseHistoryMessages (admin)", () => {
  it("maps Agents EMessageRole.MODEL ('model') and user attachments cleanly", () => {
    const messages = parseHistoryMessages({
      turns: [
        {
          id: "t-1",
          role: "user",
          text: "Kiểm tra đơn #ORD-1",
          attachments: [
            { type: "image", url: "https://cdn.example.com/box.webp" },
          ],
        },
        {
          id: "t-2",
          role: "model",
          text: "Đơn #ORD-1 đang ở trạng thái CONFIRMED.",
        },
      ],
    });

    expect(messages).toEqual([
      {
        id: "t-1",
        role: "user",
        content: "Kiểm tra đơn #ORD-1",
        images: ["https://cdn.example.com/box.webp"],
      },
      {
        id: "t-2",
        role: "assistant",
        content: "Đơn #ORD-1 đang ở trạng thái CONFIRMED.",
      },
    ]);
  });

  it("hydrates Ops resultCards and pendingApproval from history metadata and root payload", () => {
    const messages = parseHistoryMessages(
      {
        pendingApproval: {
          messageId: "t-2",
          toolName: "admin_cancel_order",
          summary: "Xác nhận hủy đơn #ORD-1",
        },
        turns: [
          {
            id: "t-2",
            role: "assistant",
            text: "Đã thống kê đơn hàng.",
            metadata: {
              toolCalls: [
                {
                  tool: "admin_order_counts",
                  result: { OPEN: 4, CONFIRMED: 2 },
                },
              ],
            },
          },
        ],
      },
      "admin-sess-1",
    );

    expect(messages).toHaveLength(1);
    expect(messages[0].resultCards?.orderCounts).toEqual([
      { status: "OPEN", count: 4 },
      { status: "CONFIRMED", count: 2 },
    ]);
    expect(messages[0].approval).toMatchObject({
      sessionId: "admin-sess-1",
      messageId: "t-2",
      toolName: "admin_cancel_order",
      status: "pending",
    });
  });
});
