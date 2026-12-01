import { ApiError } from "@/libs/api";
import {
  AI_COPY,
  AI_STREAM_EVENTS,
  AI_UPSTREAM_ERROR_PREFIX,
  type OpsDomain,
} from "../constants/ai-assistant.constants";
import { adminAiService } from "../services/admin-ai.service";
import type {
  AiPendingApproval,
  AiStreamEventPayload,
} from "../types/ai-chat.types";
import type { AiChatAction } from "./ai-chat.reducer";
import { parseApprovalRequest } from "./parse-approval-request";
import { extractOpsToolCards } from "./parse-ops-tool-cards";

function isNetworkDisconnect(err: unknown): boolean {
  return (
    (err instanceof ApiError && err.code === "NETWORK") ||
    err instanceof TypeError
  );
}

function toFriendlyError(err: unknown): string {
  if (err instanceof ApiError) return err.userMessage;
  return AI_COPY.DEFAULT_ERROR;
}

/**
 * Xử lý frame `data-reply` từ Agents/core:
 * - Bỏ qua nếu text rỗng để tránh xóa mất nội dung đã stream.
 * - Map prefix lỗi upstream sang copy thân thiện thay vì lộ raw error.
 * - Đánh dấu đã nhận nội dung để reconnect guard không phát lại turn.
 */
function dispatchDataReply(
  ev: AiStreamEventPayload,
  assistantId: string,
  dispatch: (action: AiChatAction) => void,
  onReceivedContent: () => void,
): void {
  const text = typeof ev.data?.text === "string" ? ev.data.text : null;
  if (!text || text.trim().length === 0) {
    return;
  }
  if (text.trimStart().startsWith(AI_UPSTREAM_ERROR_PREFIX)) {
    dispatch({
      type: "SET_ERROR",
      assistantId,
      message: AI_COPY.STREAM_FALLBACK_ERROR,
    });
    return;
  }
  onReceivedContent();
  dispatch({
    type: "SET_TEXT",
    assistantId,
    text,
  });
}

function normalizeToolName(raw: unknown): string | undefined {
  if (typeof raw !== "string") return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  const colonIdx = trimmed.lastIndexOf(":");
  if (colonIdx >= 0 && colonIdx < trimmed.length - 1) {
    return trimmed.slice(colonIdx + 1).trim();
  }
  return trimmed;
}

function createEventHandler(params: {
  assistantId: string;
  sessionIdRef: { current: string | null };
  dispatch: (action: AiChatAction) => void;
  onActiveMessage?: (messageId: string) => void;
  onReceivedContent?: () => void;
}) {
  const toolNamesByCallId = new Map<string, string>();

  return (ev: AiStreamEventPayload) => {
    if (ev.type === AI_STREAM_EVENTS.START && ev.messageId) {
      params.onActiveMessage?.(ev.messageId);
      params.dispatch({ type: "SET_ACTIVE_MESSAGE", messageId: ev.messageId });
      return;
    }
    if (ev.type === AI_STREAM_EVENTS.TOOL_INPUT_AVAILABLE) {
      const toolName = normalizeToolName(ev.toolName);
      if (toolName) {
        if (typeof ev.toolCallId === "string" && ev.toolCallId) {
          toolNamesByCallId.set(ev.toolCallId, toolName);
        }
        params.dispatch({ type: "SET_ACTIVE_TOOL", toolName });
      }
      return;
    }
    if (
      ev.type === AI_STREAM_EVENTS.TEXT_DELTA &&
      typeof ev.delta === "string"
    ) {
      params.onReceivedContent?.();
      params.dispatch({
        type: "APPEND_TEXT",
        assistantId: params.assistantId,
        delta: ev.delta,
      });
      return;
    }
    if (ev.type === AI_STREAM_EVENTS.DATA_REPLY) {
      dispatchDataReply(ev, params.assistantId, params.dispatch, () => {
        params.onReceivedContent?.();
      });
      return;
    }
    if (ev.type === AI_STREAM_EVENTS.DATA_APPROVAL) {
      const approval = parseApprovalRequest(ev, params.sessionIdRef.current);
      if (approval) {
        params.dispatch({
          type: "SET_APPROVAL",
          assistantId: params.assistantId,
          approval,
        });
      }
      return;
    }
    if (ev.type === AI_STREAM_EVENTS.TOOL_OUTPUT_AVAILABLE) {
      const resolvedToolName =
        normalizeToolName(ev.toolName) ??
        (typeof ev.toolCallId === "string"
          ? toolNamesByCallId.get(ev.toolCallId)
          : undefined);
      const bundle = extractOpsToolCards(resolvedToolName, ev.output);
      if (bundle) {
        params.dispatch({
          type: "MERGE_CARDS",
          assistantId: params.assistantId,
          bundle,
        });
      } else {
        params.dispatch({ type: "SET_ACTIVE_TOOL", toolName: null });
      }
      return;
    }
    if (ev.type === AI_STREAM_EVENTS.ERROR) {
      params.dispatch({
        type: "SET_ERROR",
        assistantId: params.assistantId,
        message: ev.errorText || AI_COPY.STREAM_FALLBACK_ERROR,
      });
    }
  };
}

export async function executeAdminChatTurn(params: {
  domain: OpsDomain;
  prompt: string;
  images?: string[];
  assistantId: string;
  sessionIdRef: { current: string | null };
  onSessionBound?: (sessionId: string) => void;
  signal: AbortSignal;
  dispatch: (action: AiChatAction) => void;
}): Promise<void> {
  let activeMessageId: string | null = null;
  let receivedAnyDelta = false;

  const handleEvent = createEventHandler({
    assistantId: params.assistantId,
    sessionIdRef: params.sessionIdRef,
    dispatch: params.dispatch,
    onActiveMessage: (id) => {
      activeMessageId = id;
    },
    onReceivedContent: () => {
      receivedAnyDelta = true;
    },
  });

  try {
    await adminAiService.sendMessageStream({
      domain: params.domain,
      prompt: params.prompt,
      sessionId: params.sessionIdRef.current ?? undefined,
      images: params.images,
      signal: params.signal,
      onSessionId: (sid) => {
        params.sessionIdRef.current = sid;
        params.onSessionBound?.(sid);
      },
      onEvent: handleEvent,
    });
  } catch (err) {
    if (params.signal.aborted) return;

    const canReconnect =
      isNetworkDisconnect(err) &&
      params.sessionIdRef.current &&
      activeMessageId &&
      !receivedAnyDelta;

    if (canReconnect) {
      params.dispatch({
        type: "SET_RECONNECTING",
        value: true,
        notice: AI_COPY.RECONNECTING_BANNER,
      });
      try {
        await adminAiService.reconnectStream({
          sessionId: params.sessionIdRef.current!,
          messageId: activeMessageId!,
          signal: params.signal,
          onEvent: handleEvent,
        });
        return;
      } catch (reconnectErr) {
        if (params.signal.aborted) return;
        params.dispatch({
          type: "SET_ERROR",
          assistantId: params.assistantId,
          message: toFriendlyError(reconnectErr),
        });
        return;
      }
    }

    params.dispatch({
      type: "SET_ERROR",
      assistantId: params.assistantId,
      message: toFriendlyError(err),
    });
  } finally {
    if (!params.signal.aborted) {
      params.dispatch({ type: "FINISH_TURN" });
    }
  }
}

export async function executeAdminApprovalDecision(params: {
  assistantId: string;
  approval: AiPendingApproval;
  action: "approve" | "reject";
  sessionIdRef: { current: string | null };
  signal: AbortSignal;
  dispatch: (action: AiChatAction) => void;
}): Promise<void> {
  params.dispatch({
    type: "APPROVAL_SUBMITTING",
    assistantId: params.assistantId,
  });

  const handleEvent = createEventHandler({
    assistantId: params.assistantId,
    sessionIdRef: params.sessionIdRef,
    dispatch: params.dispatch,
  });

  try {
    await adminAiService.approveAction({
      sessionId: params.approval.sessionId,
      messageId: params.approval.messageId,
      action: params.action,
      signal: params.signal,
      onEvent: handleEvent,
    });
    params.dispatch({
      type: "APPROVAL_SETTLED",
      assistantId: params.assistantId,
      status: params.action === "approve" ? "approved" : "rejected",
    });
  } catch (err) {
    if (params.signal.aborted) return;
    params.dispatch({
      type: "APPROVAL_SETTLED",
      assistantId: params.assistantId,
      status: "pending",
    });
    params.dispatch({
      type: "SET_ERROR",
      assistantId: params.assistantId,
      message: toFriendlyError(err),
    });
  } finally {
    if (!params.signal.aborted) {
      params.dispatch({ type: "FINISH_TURN" });
    }
  }
}
