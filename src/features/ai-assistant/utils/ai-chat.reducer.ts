import {
  OPS_DOMAIN_MAP,
  type OpsDomain,
} from "../constants/ai-assistant.constants";
import type {
  AiChatMessage,
  AiPendingApproval,
  OpsResultBundle,
} from "../types/ai-chat.types";

export interface AiChatState {
  domain: OpsDomain;
  sessionId: string | null;
  messages: AiChatMessage[];
  isStreaming: boolean;
  activeMessageId: string | null;
  activeTurnPrompt: string | null;
  activeTurnImages: string[];
  activeToolName: string | null;
  lastFailedPrompt: string | null;
  lastFailedImages: string[];
  isReconnecting: boolean;
  reconnectNotice: string | null;
}

export type AiChatAction =
  | { type: "RESET"; domain: OpsDomain }
  | { type: "SET_SESSION_ID"; sessionId: string | null }
  | {
      type: "HYDRATE_HISTORY";
      sessionId?: string | null;
      domain?: OpsDomain;
      messages: AiChatMessage[];
    }
  | { type: "START_TURN"; userMsg: AiChatMessage; assistantId: string }
  | { type: "RETRY_TURN"; userMsg: AiChatMessage; assistantId: string }
  | { type: "SET_ACTIVE_MESSAGE"; messageId: string }
  | { type: "SET_ACTIVE_TOOL"; toolName: string | null }
  | { type: "APPEND_TEXT"; assistantId: string; delta: string }
  | { type: "SET_TEXT"; assistantId: string; text: string }
  | { type: "MERGE_CARDS"; assistantId: string; bundle: OpsResultBundle }
  | { type: "SET_APPROVAL"; assistantId: string; approval: AiPendingApproval }
  | { type: "APPROVAL_SUBMITTING"; assistantId: string }
  | {
      type: "APPROVAL_SETTLED";
      assistantId: string;
      status: "approved" | "rejected" | "pending";
    }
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
    sessionId: null,
    messages: [createGreetingMessage(domain)],
    isStreaming: false,
    activeMessageId: null,
    activeTurnPrompt: null,
    activeTurnImages: [],
    activeToolName: null,
    lastFailedPrompt: null,
    lastFailedImages: [],
    isReconnecting: false,
    reconnectNotice: null,
  };
}

function dropTrailingFailedTurn(messages: AiChatMessage[]): AiChatMessage[] {
  const last = messages[messages.length - 1];
  if (!last || last.role !== "assistant" || !last.errorMessage) {
    return messages;
  }
  const prev = messages[messages.length - 2];
  if (prev && prev.role === "user") {
    return messages.slice(0, -2);
  }
  return messages.slice(0, -1);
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

    case "SET_SESSION_ID":
      return {
        ...state,
        sessionId: action.sessionId,
      };

    case "HYDRATE_HISTORY": {
      const nextDomain = action.domain ?? state.domain;
      const hasMessages = action.messages.length > 0;
      const baseGreeting =
        nextDomain === state.domain && state.messages[0]
          ? state.messages[0]
          : createGreetingMessage(nextDomain);
      const greeting = { ...baseGreeting, showStarters: !hasMessages };
      return {
        ...state,
        domain: nextDomain,
        sessionId:
          action.sessionId !== undefined ? action.sessionId : state.sessionId,
        isStreaming: false,
        activeMessageId: null,
        activeTurnPrompt: null,
        activeTurnImages: [],
        activeToolName: null,
        isReconnecting: false,
        reconnectNotice: null,
        lastFailedPrompt: null,
        lastFailedImages: [],
        messages: hasMessages ? [greeting, ...action.messages] : [greeting],
      };
    }

    case "START_TURN":
      return {
        ...state,
        isStreaming: true,
        activeMessageId: null,
        activeTurnPrompt: action.userMsg.content,
        activeTurnImages: action.userMsg.images ?? [],
        activeToolName: null,
        lastFailedPrompt: null,
        lastFailedImages: [],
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

    case "RETRY_TURN": {
      const cleaned = dropTrailingFailedTurn(state.messages);
      return {
        ...state,
        isStreaming: true,
        activeMessageId: null,
        activeTurnPrompt: action.userMsg.content,
        activeTurnImages: action.userMsg.images ?? [],
        activeToolName: null,
        lastFailedPrompt: null,
        lastFailedImages: [],
        isReconnecting: false,
        reconnectNotice: null,
        messages: [
          ...cleaned.map((m) =>
            m.showStarters ? { ...m, showStarters: false } : m,
          ),
          action.userMsg,
          { id: action.assistantId, role: "assistant", content: "" },
        ],
      };
    }

    case "SET_ACTIVE_MESSAGE":
      return {
        ...state,
        activeMessageId: action.messageId,
      };

    case "SET_ACTIVE_TOOL":
      return {
        ...state,
        activeToolName: action.toolName,
      };

    case "APPEND_TEXT":
      return {
        ...state,
        activeToolName: null,
        messages: updateAssistant(state.messages, action.assistantId, (m) => ({
          ...m,
          content: m.content + action.delta,
        })),
      };

    case "SET_TEXT":
      return {
        ...state,
        activeToolName: null,
        messages: updateAssistant(state.messages, action.assistantId, (m) => ({
          ...m,
          content: action.text,
        })),
      };

    case "MERGE_CARDS":
      return {
        ...state,
        activeToolName: null,
        messages: updateAssistant(state.messages, action.assistantId, (m) => ({
          ...m,
          resultCards: {
            ...m.resultCards,
            ...action.bundle,
          },
        })),
      };

    case "SET_APPROVAL":
      return {
        ...state,
        activeToolName: null,
        messages: updateAssistant(state.messages, action.assistantId, (m) => ({
          ...m,
          approval: action.approval,
        })),
      };

    case "APPROVAL_SUBMITTING":
      return {
        ...state,
        isStreaming: true,
        activeToolName: null,
        isReconnecting: false,
        reconnectNotice: null,
        messages: updateAssistant(state.messages, action.assistantId, (m) => ({
          ...m,
          errorMessage: undefined,
          approval: m.approval
            ? { ...m.approval, status: "submitting" }
            : m.approval,
        })),
      };

    case "APPROVAL_SETTLED":
      return {
        ...state,
        messages: updateAssistant(state.messages, action.assistantId, (m) => ({
          ...m,
          approval: m.approval
            ? { ...m.approval, status: action.status }
            : m.approval,
        })),
      };

    case "SET_RECONNECTING":
      return {
        ...state,
        activeToolName: null,
        isReconnecting: action.value,
        reconnectNotice: action.notice,
      };

    case "SET_ERROR":
      return {
        ...state,
        activeToolName: null,
        lastFailedPrompt: state.activeTurnPrompt,
        lastFailedImages: state.activeTurnImages,
        messages: updateAssistant(state.messages, action.assistantId, (m) => ({
          ...m,
          errorMessage: action.message,
        })),
      };

    case "FINISH_TURN":
      return {
        ...state,
        isStreaming: false,
        activeMessageId: null,
        activeToolName: null,
        isReconnecting: false,
        reconnectNotice: null,
      };

    default:
      return state;
  }
}
