import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError, CLIENT_ERROR_CODES } from "@/libs/api";
import {
  AI_COPY,
  AI_STREAM_EVENTS,
  AI_UPSTREAM_ERROR_PREFIX,
} from "../constants/ai-assistant.constants";
import { adminAiService } from "../services/admin-ai.service";
import type { AiStreamEventPayload } from "../types/ai-chat.types";
import type { AiChatAction } from "./ai-chat.reducer";
import {
  executeAdminApprovalDecision,
  executeAdminChatTurn,
} from "./execute-chat-turn";

async function runTurnWithStreamEvents(events: AiStreamEventPayload[]) {
  const actions: AiChatAction[] = [];
  const sessionIdRef = { current: null as string | null };

  vi.spyOn(adminAiService, "sendMessageStream").mockImplementation(
    async ({ onEvent, onSessionId }) => {
      onSessionId("sess-admin-1");
      for (const ev of events) {
        onEvent(ev);
      }
    },
  );

  await executeAdminChatTurn({
    domain: "orders",
    prompt: "Kiểm tra đơn hôm nay",
    assistantId: "a-1",
    sessionIdRef,
    signal: new AbortController().signal,
    dispatch: (action) => actions.push(action),
  });

  return { actions, sessionIdRef };
}

describe("executeAdminChatTurn", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("handles standalone data-reply frame without text-delta", async () => {
    const { actions, sessionIdRef } = await runTurnWithStreamEvents([
      { type: AI_STREAM_EVENTS.START, messageId: "msg-1" },
      {
        type: AI_STREAM_EVENTS.DATA_REPLY,
        data: { messageId: "msg-1", text: "Hiện có 5 đơn chờ xác nhận." },
      },
    ]);

    expect(sessionIdRef.current).toBe("sess-admin-1");
    expect(actions).toEqual([
      { type: "SET_ACTIVE_MESSAGE", messageId: "msg-1" },
      {
        type: "SET_TEXT",
        assistantId: "a-1",
        text: "Hiện có 5 đơn chờ xác nhận.",
      },
      { type: "FINISH_TURN" },
    ]);
  });

  it("replaces partial deltas when final data-reply arrives after text-delta", async () => {
    const { actions } = await runTurnWithStreamEvents([
      { type: AI_STREAM_EVENTS.START, messageId: "msg-2" },
      { type: AI_STREAM_EVENTS.TEXT_DELTA, delta: "Hiện có " },
      {
        type: AI_STREAM_EVENTS.DATA_REPLY,
        data: { messageId: "msg-2", text: "Hiện có 5 đơn." },
      },
    ]);

    expect(actions).toEqual([
      { type: "SET_ACTIVE_MESSAGE", messageId: "msg-2" },
      { type: "APPEND_TEXT", assistantId: "a-1", delta: "Hiện có " },
      { type: "SET_TEXT", assistantId: "a-1", text: "Hiện có 5 đơn." },
      { type: "FINISH_TURN" },
    ]);
  });

  it("maps upstream error prefix in data-reply to friendly error copy", async () => {
    const { actions } = await runTurnWithStreamEvents([
      { type: AI_STREAM_EVENTS.START, messageId: "msg-3" },
      {
        type: AI_STREAM_EVENTS.DATA_REPLY,
        data: {
          messageId: "msg-3",
          text: `${AI_UPSTREAM_ERROR_PREFIX}: 429 You have no credits remaining`,
        },
      },
    ]);

    expect(actions).toEqual([
      { type: "SET_ACTIVE_MESSAGE", messageId: "msg-3" },
      {
        type: "SET_ERROR",
        assistantId: "a-1",
        message: AI_COPY.STREAM_FALLBACK_ERROR,
      },
      { type: "FINISH_TURN" },
    ]);
  });

  it("ignores empty or malformed data-reply frames and preserves reconnect skip on valid data-reply", async () => {
    const { actions: emptyActions } = await runTurnWithStreamEvents([
      { type: AI_STREAM_EVENTS.START, messageId: "msg-4" },
      { type: AI_STREAM_EVENTS.TEXT_DELTA, delta: "Giữ nguyên" },
      { type: AI_STREAM_EVENTS.DATA_REPLY, data: { messageId: "msg-4", text: "   " } },
      { type: AI_STREAM_EVENTS.DATA_REPLY },
    ]);

    expect(emptyActions).toEqual([
      { type: "SET_ACTIVE_MESSAGE", messageId: "msg-4" },
      { type: "APPEND_TEXT", assistantId: "a-1", delta: "Giữ nguyên" },
      { type: "FINISH_TURN" },
    ]);

    const actions: AiChatAction[] = [];
    const reconnectSpy = vi.spyOn(adminAiService, "reconnectStream");
    vi.spyOn(adminAiService, "sendMessageStream").mockImplementation(
      async ({ onEvent, onSessionId }) => {
        onSessionId("sess-admin-2");
        onEvent({ type: AI_STREAM_EVENTS.START, messageId: "msg-5" });
        onEvent({
          type: AI_STREAM_EVENTS.DATA_REPLY,
          data: { messageId: "msg-5", text: "Đã nhận đủ nội dung." },
        });
        throw new ApiError({
          status: 0,
          code: CLIENT_ERROR_CODES.NETWORK,
          message: "Connection lost",
        });
      },
    );

    await executeAdminChatTurn({
      domain: "orders",
      prompt: "Test reconnect guard",
      assistantId: "a-1",
      sessionIdRef: { current: null },
      signal: new AbortController().signal,
      dispatch: (a) => actions.push(a),
    });

    expect(reconnectSpy).not.toHaveBeenCalled();
    expect(actions).toContainEqual({
      type: "SET_TEXT",
      assistantId: "a-1",
      text: "Đã nhận đủ nội dung.",
    });
  });

  it("dispatches SET_APPROVAL on data-approval frame and streams approveAction decision", async () => {
    const { actions } = await runTurnWithStreamEvents([
      { type: AI_STREAM_EVENTS.START, messageId: "start-msg-1" },
      {
        type: AI_STREAM_EVENTS.DATA_APPROVAL,
        data: {
          messageId: "ckpt-cancel-1",
          tool: "admin_cancel_order",
          friendlySummary: "Hủy đơn hàng #ORD-99",
          preview: "orderId: ord-99",
        },
      },
    ]);

    expect(actions).toContainEqual({
      type: "SET_APPROVAL",
      assistantId: "a-1",
      approval: {
        sessionId: "sess-admin-1",
        messageId: "ckpt-cancel-1",
        toolName: "admin_cancel_order",
        summary: "Hủy đơn hàng #ORD-99",
        preview: "orderId: ord-99",
        status: "pending",
      },
    });

    const decisionActions: AiChatAction[] = [];
    const approveSpy = vi
      .spyOn(adminAiService, "approveAction")
      .mockImplementationOnce(async ({ onEvent }) => {
        onEvent({
          type: AI_STREAM_EVENTS.TEXT_DELTA,
          delta: "Đã hủy đơn #ORD-99.",
        });
      });

    await executeAdminApprovalDecision({
      assistantId: "a-1",
      approval: {
        sessionId: "sess-admin-1",
        messageId: "ckpt-cancel-1",
        toolName: "admin_cancel_order",
        summary: "Hủy đơn hàng #ORD-99",
        status: "pending",
      },
      action: "approve",
      sessionIdRef: { current: "sess-admin-1" },
      signal: new AbortController().signal,
      dispatch: (a) => decisionActions.push(a),
    });

    expect(approveSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        sessionId: "sess-admin-1",
        messageId: "ckpt-cancel-1",
        action: "approve",
      }),
    );
    expect(decisionActions).toEqual([
      { type: "APPROVAL_SUBMITTING", assistantId: "a-1" },
      {
        type: "APPEND_TEXT",
        assistantId: "a-1",
        delta: "Đã hủy đơn #ORD-99.",
      },
      { type: "APPROVAL_SETTLED", assistantId: "a-1", status: "approved" },
      { type: "FINISH_TURN" },
    ]);
  });

  it("resolves tool-output-available via toolCallId when toolName is omitted and strips provider prefix", async () => {
    const { actions } = await runTurnWithStreamEvents([
      {
        type: AI_STREAM_EVENTS.TOOL_INPUT_AVAILABLE,
        toolCallId: "tc-ops-1",
        toolName: "ecom_ops_orders:admin_list_orders",
      },
      {
        type: AI_STREAM_EVENTS.TOOL_OUTPUT_AVAILABLE,
        toolCallId: "tc-ops-1",
        output: {
          items: [
            { id: "o-1", orderNumber: "ORD-1", status: "CONFIRMED" },
          ],
        },
      },
    ]);

    expect(actions).toContainEqual({
      type: "SET_ACTIVE_TOOL",
      toolName: "admin_list_orders",
    });
    expect(actions).toContainEqual({
      type: "MERGE_CARDS",
      assistantId: "a-1",
      bundle: {
        orders: [{ id: "o-1", orderNumber: "ORD-1", status: "CONFIRMED" }],
      },
    });
  });
});
