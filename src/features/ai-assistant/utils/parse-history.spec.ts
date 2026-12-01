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
});
