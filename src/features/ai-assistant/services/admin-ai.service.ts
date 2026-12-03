import { api, type ApiResult } from "@/libs/api";
import { uploadService } from "@/services/upload.service";
import {
  AI_ADMIN_APPROVE_PATH,
  AI_ADMIN_HISTORY_PATH,
  AI_ADMIN_SESSION_BY_ID_PATH,
  AI_ADMIN_SESSIONS_PATH,
  AI_ADMIN_STOP_PATH,
  AI_RECONNECT_PATH,
  AI_SESSION_HEADER,
  OPS_DOMAIN_MAP,
  type OpsDomain,
} from "../constants/ai-assistant.constants";
import type {
  AdminAiChatSessionSummary,
  AdminAiStreamParams,
  AiChatMessage,
  AiStreamEventPayload,
  AiUploadedImage,
} from "../types/ai-chat.types";
import { parseHistoryMessages } from "../utils/parse-history";

function bindSessionHeader(onSessionId: (id: string) => void) {
  return (headers: Headers) => {
    const sid = headers.get(AI_SESSION_HEADER);
    if (sid) onSessionId(sid);
  };
}

export const adminAiService = {
  async sendMessageStream({
    domain,
    prompt,
    sessionId,
    images,
    signal,
    onEvent,
    onSessionId,
  }: AdminAiStreamParams): Promise<void> {
    const endpoint = OPS_DOMAIN_MAP[domain].chatPath;
    await api.postStream(endpoint, {
      body: {
        prompt,
        ...(sessionId ? { sessionId } : {}),
        ...(images?.length ? { images } : {}),
      },
      signal,
      silent: true,
      onEvent: (ev) => onEvent(ev as AiStreamEventPayload),
      onResponseHeaders: bindSessionHeader(onSessionId),
    });
  },

  async approveAction(params: {
    sessionId: string;
    messageId: string;
    action: "approve" | "reject";
    signal: AbortSignal;
    onEvent: (event: AiStreamEventPayload) => void;
  }): Promise<void> {
    await api.postStream(AI_ADMIN_APPROVE_PATH, {
      body: {
        sessionId: params.sessionId,
        messageId: params.messageId,
        action: params.action,
      },
      signal: params.signal,
      silent: true,
      onEvent: (ev) => params.onEvent(ev as AiStreamEventPayload),
    });
  },

  uploadImage(file: File): Promise<AiUploadedImage> {
    return uploadService.uploadImage(file, "ai-chat", { silent: true });
  },

  async reconnectStream(params: {
    sessionId: string;
    messageId: string;
    signal: AbortSignal;
    onEvent: (event: AiStreamEventPayload) => void;
  }): Promise<void> {
    await api.stream(AI_RECONNECT_PATH, {
      query: { sessionId: params.sessionId, messageId: params.messageId },
      signal: params.signal,
      silent: true,
      onEvent: (ev) => params.onEvent(ev as AiStreamEventPayload),
    });
  },

  stopTurn(params: { sessionId: string; messageId: string }): Promise<unknown> {
    return api.post(AI_ADMIN_STOP_PATH, {
      body: params,
      silent: true,
    });
  },

  async getHistory(params: {
    sessionId: string;
    limit?: number;
    signal?: AbortSignal;
  }): Promise<AiChatMessage[]> {
    const result = await api.get(AI_ADMIN_HISTORY_PATH, {
      query: {
        sessionId: params.sessionId,
        ...(params.limit !== undefined ? { limit: params.limit } : {}),
      },
      signal: params.signal,
      silent: true,
    });
    return parseHistoryMessages(result.data, params.sessionId);
  },

  listSessions(params?: {
    domain?: string;
    q?: string;
    page?: number;
    limit?: number;
  }): Promise<ApiResult<AdminAiChatSessionSummary[]>> {
    return api.get(AI_ADMIN_SESSIONS_PATH, {
      query: {
        ...(params?.domain ? { domain: params.domain } : {}),
        ...(params?.q ? { q: params.q } : {}),
        page: params?.page,
        limit: params?.limit,
      },
    });
  },

  async renameSession(
    sessionId: string,
    title: string,
  ): Promise<AdminAiChatSessionSummary> {
    const res = await api.patch(AI_ADMIN_SESSION_BY_ID_PATH, {
      params: { sessionId },
      body: { title },
    });
    return res.data;
  },

  async archiveSession(sessionId: string): Promise<void> {
    await api.delete(AI_ADMIN_SESSION_BY_ID_PATH, {
      params: { sessionId },
    });
  },

  getChatPath(domain: OpsDomain): string {
    return OPS_DOMAIN_MAP[domain].chatPath;
  },
};
