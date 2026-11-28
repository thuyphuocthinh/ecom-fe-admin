import {
  OPS_DOMAIN_MAP,
  type OpsDomain,
} from "../constants/ai-assistant.constants";
import type { AiChatMessage, OpsResultBundle } from "../types/ai-chat.types";

export interface AiChatState {
  domain: OpsDomain;
  messages: AiChatMessage[];
  isStreaming: boolean;
  isReconnecting: boolean;
  reconnectNotice: string | null;
}

export type AiChatAction =
  | { type: "RESET"; domain: OpsDomain }
  | { type: "START_TURN"; userMsg: AiChatMessage; assistantId: string }
  | { type: "APPEND_TEXT"; assistantId: string; delta: string }
  | { type: "SET_TEXT"; assistantId: string; text: string }
  | { type: "MERGE_CARDS"; assistantId: string; bundle: OpsResultBundle }
  | { type: "SET_RECONNECTING"; value: boolean; notice: string | null }
  | { type: "SET_ERROR"; assistantId: string; message: string }
  | { type: "FINISH_TURN" };

export function createGreetingMessage(domain: OpsDomain): AiChatMessage {
  return {
    id: `greeting-${domain}-${Date.now()}`,
    role: "assistant",
    content: OPS_DOMAIN_MAP[domain].greeting,
    showStarters: true,
  };
}

export function createInitialChatState(domain: OpsDomain): AiChatState {
  return {
    domain,
    messages: [createGreetingMessage(domain)],
    isStreaming: false,
    isReconnecting: false,
    reconnectNotice: null,
  };
}

function updateAssistant(
  messages: AiChatMessage[],
  assistantId: string,
  updater: (msg: AiChatMessage) => AiChatMessage,
): AiChatMessage[] {
  return messages.map((m) => (m.id === assistantId ? updater(m) : m));
}

export function aiChatReducer(
  state: AiChatState,
  action: AiChatAction,
): AiChatState {
  switch (action.type) {
    case "RESET":
      return createInitialChatState(action.domain);

    case "START_TURN":
      return {
        ...state,
        isStreaming: true,
        isReconnecting: false,
        reconnectNotice: null,
        messages: [
          ...state.messages.map((m) =>
            m.showStarters ? { ...m, showStarters: false } : m,
          ),
          action.userMsg,
          { id: action.assistantId, role: "assistant", content: "" },
        ],
      };

    case "APPEND_TEXT":
      return {
        ...state,
        messages: updateAssistant(state.messages, action.assistantId, (m) => ({
          ...m,
          content: m.content + action.delta,
        })),
      };

    case "SET_TEXT":
      return {
        ...state,
        messages: updateAssistant(state.messages, action.assistantId, (m) => ({
          ...m,
          content: action.text,
        })),
      };

    case "MERGE_CARDS":
      return {
        ...state,
        messages: updateAssistant(state.messages, action.assistantId, (m) => ({
          ...m,
          resultCards: {
            ...m.resultCards,
            ...action.bundle,
          },
        })),
      };

    case "SET_RECONNECTING":
      return {
        ...state,
        isReconnecting: action.value,
        reconnectNotice: action.notice,
      };

    case "SET_ERROR":
      return {
        ...state,
        messages: updateAssistant(state.messages, action.assistantId, (m) => ({
          ...m,
          errorMessage: action.message,
        })),
      };

    case "FINISH_TURN":
      return {
        ...state,
        isStreaming: false,
        isReconnecting: false,
        reconnectNotice: null,
      };

    default:
      return state;
  }
}
