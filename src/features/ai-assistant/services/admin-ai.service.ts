import { api } from "@/libs/api";
import {
  AI_ADMIN_STOP_PATH,
  AI_RECONNECT_PATH,
  AI_SESSION_HEADER,
  OPS_DOMAIN_MAP,
  type OpsDomain,
} from "../constants/ai-assistant.constants";
import type {
  AdminAiStreamParams,
  AiStreamEventPayload,
} from "../types/ai-chat.types";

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
    signal,
    onEvent,
    onSessionId,
  }: AdminAiStreamParams): Promise<void> {
    const endpoint = OPS_DOMAIN_MAP[domain].chatPath;
    await api.postStream(endpoint, {
      body: sessionId ? { prompt, sessionId } : { prompt },
      signal,
      silent: true,
      onEvent: (ev) => onEvent(ev as AiStreamEventPayload),
      onResponseHeaders: bindSessionHeader(onSessionId),
    });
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

  getChatPath(domain: OpsDomain): string {
    return OPS_DOMAIN_MAP[domain].chatPath;
  },
};
