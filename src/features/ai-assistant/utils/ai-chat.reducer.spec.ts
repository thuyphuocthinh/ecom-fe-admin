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
});
