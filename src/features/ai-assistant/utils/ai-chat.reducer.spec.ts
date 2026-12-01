import { describe, expect, it } from "vitest";
import { OPS_DOMAIN_MAP } from "../constants/ai-assistant.constants";
import { aiChatReducer, createInitialChatState } from "./ai-chat.reducer";

describe("aiChatReducer (admin)", () => {
  it("creates domain-specific greeting with starters and hides starters on START_TURN", () => {
    const initial = createInitialChatState("orders");
    expect(initial.domain).toBe("orders");
    expect(initial.messages).toHaveLength(1);
    expect(initial.messages[0].content).toBe(OPS_DOMAIN_MAP.orders.greeting);
    expect(initial.messages[0].showStarters).toBe(true);

    const started = aiChatReducer(initial, {
      type: "START_TURN",
      userMsg: { id: "u-1", role: "user", content: "Đơn chờ giao?" },
      assistantId: "a-1",
    });

    expect(started.isStreaming).toBe(true);
    expect(started.messages[0].showStarters).toBe(false);
    expect(started.messages).toHaveLength(3);

    const streamed = aiChatReducer(started, {
      type: "APPEND_TEXT",
      assistantId: "a-1",
      delta: "Có 2 đơn",
    });
    expect(streamed.messages[2].content).toBe("Có 2 đơn");

    const withCards = aiChatReducer(streamed, {
      type: "MERGE_CARDS",
      assistantId: "a-1",
      bundle: {
        orders: [{ id: "1", orderNumber: "ORD-1", status: "CONFIRMED" }],
      },
    });
    expect(withCards.messages[2].resultCards?.orders).toHaveLength(1);

    const finished = aiChatReducer(withCards, { type: "FINISH_TURN" });
    expect(finished.isStreaming).toBe(false);
    expect(finished.isReconnecting).toBe(false);
  });

  it("replaces streamed content cleanly on SET_TEXT without duplication", () => {
    const started = aiChatReducer(createInitialChatState("orders"), {
      type: "START_TURN",
      userMsg: { id: "u-1", role: "user", content: "Kiểm tra đơn" },
      assistantId: "a-1",
    });

    const partial = aiChatReducer(started, {
      type: "APPEND_TEXT",
      assistantId: "a-1",
      delta: "Có 2 ",
    });
    const replaced = aiChatReducer(partial, {
      type: "SET_TEXT",
      assistantId: "a-1",
      text: "Có 2 đơn chờ xử lý.",
    });

    expect(replaced.messages[2].content).toBe("Có 2 đơn chờ xử lý.");
  });

  it("resets conversation cleanly when switching ops domain", () => {
    const initial = createInitialChatState("orders");
    const resetInv = aiChatReducer(initial, {
      type: "RESET",
      domain: "inventory",
    });

    expect(resetInv.domain).toBe("inventory");
    expect(resetInv.messages).toHaveLength(1);
    expect(resetInv.messages[0].content).toBe(OPS_DOMAIN_MAP.inventory.greeting);
    expect(resetInv.messages[0].showStarters).toBe(true);
  });

  it("tracks activeToolName, retries failed prompt without wiping prior turns, and hydrates history", () => {
    let state = aiChatReducer(createInitialChatState("all"), {
      type: "START_TURN",
      userMsg: { id: "u-1", role: "user", content: "Kiểm tra tồn kho" },
      assistantId: "a-1",
    });
    state = aiChatReducer(state, {
      type: "SET_ACTIVE_TOOL",
      toolName: "admin_pending_orders_stock_risk",
    });
    expect(state.activeToolName).toBe("admin_pending_orders_stock_risk");

    state = aiChatReducer(state, {
      type: "SET_TEXT",
      assistantId: "a-1",
      text: "Có 2 SKU rủi ro.",
    });
    expect(state.activeToolName).toBeNull();
    state = aiChatReducer(state, { type: "FINISH_TURN" });

    state = aiChatReducer(state, {
      type: "START_TURN",
      userMsg: { id: "u-2", role: "user", content: "Doanh thu 7 ngày?" },
      assistantId: "a-2",
    });
    state = aiChatReducer(state, {
      type: "SET_ERROR",
      assistantId: "a-2",
      message: "Lỗi tạm thời",
    });
    expect(state.lastFailedPrompt).toBe("Doanh thu 7 ngày?");

    state = aiChatReducer(state, {
      type: "RETRY_TURN",
      userMsg: { id: "u-3", role: "user", content: "Doanh thu 7 ngày?" },
      assistantId: "a-3",
    });
    expect(state.messages).toHaveLength(5);
    expect(state.messages[2].content).toBe("Có 2 SKU rủi ro.");
    expect(state.messages[4].errorMessage).toBeUndefined();

    const hydrated = aiChatReducer(createInitialChatState("orders"), {
      type: "HYDRATE_HISTORY",
      messages: [
        { id: "h-1", role: "user", content: "Đơn chờ giao" },
        { id: "h-2", role: "assistant", content: "Có 3 đơn." },
      ],
    });
    expect(hydrated.messages).toHaveLength(3);
    expect(hydrated.messages[0].showStarters).toBe(false);
  });

  it("handles HITL approval lifecycle and preserves attached images on failed turn", () => {
    let state = aiChatReducer(createInitialChatState("orders"), {
      type: "START_TURN",
      userMsg: {
        id: "u-img",
        role: "user",
        content: "Hủy đơn theo ảnh biên bản này",
        images: ["https://cdn.example.com/damage.webp"],
      },
      assistantId: "a-img",
    });
    expect(state.messages[1].images).toEqual([
      "https://cdn.example.com/damage.webp",
    ]);

    state = aiChatReducer(state, {
      type: "SET_APPROVAL",
      assistantId: "a-img",
      approval: {
        sessionId: "sess-admin-1",
        messageId: "ckpt-1",
        toolName: "admin_cancel_order",
        summary: "Hủy đơn #ORD-1",
        status: "pending",
      },
    });
    expect(state.messages[2].approval?.status).toBe("pending");

    state = aiChatReducer(state, {
      type: "APPROVAL_SUBMITTING",
      assistantId: "a-img",
    });
    expect(state.isStreaming).toBe(true);
    expect(state.messages[2].approval?.status).toBe("submitting");

    state = aiChatReducer(state, {
      type: "APPROVAL_SETTLED",
      assistantId: "a-img",
      status: "approved",
    });
    expect(state.messages[2].approval?.status).toBe("approved");

    state = aiChatReducer(state, {
      type: "SET_ERROR",
      assistantId: "a-img",
      message: "Lỗi mạng",
    });
    expect(state.lastFailedImages).toEqual([
      "https://cdn.example.com/damage.webp",
    ]);
  });
});
