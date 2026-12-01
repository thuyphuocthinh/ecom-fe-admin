import { useCallback, useEffect, useMemo, useReducer, useRef } from "react";
import { useAuth } from "@/features/auth";
import { usePermission } from "@/hooks/usePermission";
import {
  OPS_DOMAIN_CONFIGS,
  type OpsDomain,
} from "../constants/ai-assistant.constants";
import { adminAiService } from "../services/admin-ai.service";
import {
  aiChatReducer,
  createInitialChatState,
} from "../utils/ai-chat.reducer";
import { executeAdminChatTurn } from "../utils/execute-chat-turn";

export function useAiAssistantChat() {
  const { user } = useAuth();
  const { hasPermission } = usePermission();

  const allowedKey = !user
    ? ""
    : OPS_DOMAIN_CONFIGS.filter((d) => hasPermission(d.permission))
        .map((d) => d.key)
        .join(",");

  const allowedDomains = useMemo<OpsDomain[]>(
    () => (allowedKey ? (allowedKey.split(",") as OpsDomain[]) : []),
    [allowedKey],
  );

  const defaultDomain: OpsDomain = allowedDomains[0] ?? "orders";
  const [state, dispatch] = useReducer(
    aiChatReducer,
    defaultDomain,
    createInitialChatState,
  );

  const sessionIdRef = useRef<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const notifyStopBackend = useCallback((messageId: string | null) => {
    const sessionId = sessionIdRef.current;
    if (!sessionId || !messageId) return;
    void adminAiService.stopTurn({ sessionId, messageId }).catch(() => {});
  }, []);

  const resetToDomain = useCallback((nextDomain: OpsDomain) => {
    abortRef.current?.abort();
    abortRef.current = null;
    sessionIdRef.current = null;
    dispatch({ type: "RESET", domain: nextDomain });
  }, []);

  const scopeKey = `${user?.id ?? "none"}:${allowedDomains.join(",")}`;
  useEffect(() => {
    resetToDomain(defaultDomain);
  }, [scopeKey, defaultDomain, resetToDomain]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const selectDomain = useCallback(
    (domain: OpsDomain) => {
      if (!allowedDomains.includes(domain) || domain === state.domain) return;
      resetToDomain(domain);
    },
    [allowedDomains, state.domain, resetToDomain],
  );

  const resetConversation = useCallback(() => {
    notifyStopBackend(state.activeMessageId);
    resetToDomain(state.domain);
  }, [notifyStopBackend, resetToDomain, state.activeMessageId, state.domain]);

  const stopStreaming = useCallback(() => {
    const messageId = state.activeMessageId;
    abortRef.current?.abort();
    abortRef.current = null;
    dispatch({ type: "FINISH_TURN" });
    notifyStopBackend(messageId);
  }, [notifyStopBackend, state.activeMessageId]);

  const sendMessage = useCallback(
    async (rawPrompt: string) => {
      const prompt = rawPrompt.trim();
      if (
        !prompt ||
        state.isStreaming ||
        !allowedDomains.includes(state.domain)
      ) {
        return;
      }

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      const assistantId = `assistant-${Date.now()}`;
      dispatch({
        type: "START_TURN",
        userMsg: { id: `user-${Date.now()}`, role: "user", content: prompt },
        assistantId,
      });

      await executeAdminChatTurn({
        domain: state.domain,
        prompt,
        assistantId,
        sessionIdRef,
        signal: controller.signal,
        dispatch,
      });
    },
    [allowedDomains, state.domain, state.isStreaming],
  );

  return {
    domain: state.domain,
    allowedDomains,
    messages: state.messages,
    isStreaming: state.isStreaming,
    isReconnecting: state.isReconnecting,
    reconnectNotice: state.reconnectNotice,
    selectDomain,
    sendMessage,
    stopStreaming,
    resetConversation,
  };
}
