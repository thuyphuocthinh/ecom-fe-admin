import { describe, expect, it } from "vitest";
import { AI_STREAM_EVENTS, AI_TOOL_NAMES } from "../constants/ai-assistant.constants";
import { parseApprovalRequest } from "./parse-approval-request";

describe("parseApprovalRequest (admin)", () => {
  it("extracts checkpoint messageId, tool, friendlySummary, and preview from data-approval event", () => {
    const result = parseApprovalRequest(
      {
        type: AI_STREAM_EVENTS.DATA_APPROVAL,
        data: {
          messageId: "ckpt-admin-1",
          tool: AI_TOOL_NAMES.ADMIN_CANCEL_ORDER,
          friendlySummary: "Hủy đơn hàng #ORD-9001 do hết hàng",
          preview: "orderId: ord-9001\nreason: Hết hàng",
        },
      },
      "sess-admin-1",
    );

    expect(result).toEqual({
      sessionId: "sess-admin-1",
      messageId: "ckpt-admin-1",
      toolName: AI_TOOL_NAMES.ADMIN_CANCEL_ORDER,
      summary: "Hủy đơn hàng #ORD-9001 do hết hàng",
      preview: "orderId: ord-9001\nreason: Hết hàng",
      status: "pending",
    });
  });

  it("returns null when required fields are missing or blank", () => {
    expect(
      parseApprovalRequest(
        { data: { messageId: " ", tool: AI_TOOL_NAMES.ADMIN_CANCEL_ORDER } },
        "sess-1",
      ),
    ).toBeNull();
    expect(
      parseApprovalRequest({ data: { messageId: "m-1", tool: "" } }, "sess-1"),
    ).toBeNull();
    expect(
      parseApprovalRequest(
        { data: { messageId: "m-1", tool: AI_TOOL_NAMES.ADMIN_CANCEL_ORDER } },
        null,
      ),
    ).toBeNull();
  });

  it("extracts tool.name from real Agents pendingTool object payload", () => {
    const result = parseApprovalRequest(
      {
        type: AI_STREAM_EVENTS.DATA_APPROVAL,
        data: {
          messageId: "ckpt-admin-obj",
          tool: {
            provider: "ecom_ops_orders",
            name: AI_TOOL_NAMES.ADMIN_CANCEL_ORDER,
            args: { orderId: "ord-5" },
          },
          friendlySummary: "Hủy đơn hàng #ord-5",
        },
      },
      "sess-admin-obj",
    );

    expect(result).toEqual({
      sessionId: "sess-admin-obj",
      messageId: "ckpt-admin-obj",
      toolName: AI_TOOL_NAMES.ADMIN_CANCEL_ORDER,
      summary: "Hủy đơn hàng #ord-5",
      preview: undefined,
      status: "pending",
    });
  });
});
