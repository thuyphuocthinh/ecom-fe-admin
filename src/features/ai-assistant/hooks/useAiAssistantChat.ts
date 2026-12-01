import { useCallback, useEffect, useMemo, useReducer, useRef } from "react";
import { useAuth } from "@/features/auth";
import { usePermission } from "@/hooks/usePermission";
import {
  AI_ADMIN_SESSION_STORAGE_PREFIX,
  AI_HISTORY_LIMIT,
  OPS_SINGLE_DOMAIN_CONFIGS,
  type OpsDomain,
} from "../constants/ai-assistant.constants";
import { adminAiService } from "../services/admin-ai.service";
import type { AiChatMessage, AiPendingApproval } from "../types/ai-chat.types";

const inFlightAdminHistoryRequests = new Map<string, Promise<AiChatMessage[]>>();

function fetchAdminHistoryDeduped(sessionId: string): Promise<AiChatMessage[]> {
  const existing = inFlightAdminHistoryRequests.get(sessionId);
  if (existing) return existing;

  const promise = adminAiService
    .getHistory({
      sessionId,
      limit: AI_HISTORY_LIMIT,
    })
    .finally(() => {
      inFlightAdminHistoryRequests.delete(sessionId);
    });
  inFlightAdminHistoryRequests.set(sessionId, promise);
  return promise;
}
import {
  aiChatReducer,
  createInitialChatState,
} from "../utils/ai-chat.reducer";
import {
  executeAdminApprovalDecision,
  executeAdminChatTurn,
} from "../utils/execute-chat-turn";

function buildAdminSessionKey(userId: string, domain: OpsDomain): string {
  return `${AI_ADMIN_SESSION_STORAGE_PREFIX}${userId}:${domain}`;
}

function readStoredSessionId(
  userId: string | undefined,
  domain: OpsDomain,
): string | null {
  if (!userId) return null;
  try {
    return typeof sessionStorage !== "undefined"
      ? sessionStorage.getItem(buildAdminSessionKey(userId, domain))
      : null;
  } catch {
    return null;
  }
}

function writeStoredSessionId(
  userId: string | undefined,
  domain: OpsDomain,
  sessionId: string | null,
): void {
  if (!userId) return;
  try {
    if (typeof sessionStorage === "undefined") return;
    const key = buildAdminSessionKey(userId, domain);
    if (sessionId) sessionStorage.setItem(key, sessionId);
    else sessionStorage.removeItem(key);
  } catch {
    // Ignore storage quota/blocked errors
  }
}

export function useAiAssistantChat() {
  const { user } = useAuth();
  const { hasPermission } = usePermission();
  const userId = user?.id;

  const permittedSingleKey = !user
    ? ""
    : OPS_SINGLE_DOMAIN_CONFIGS.filter((d) => hasPermission(d.permission))
        .map((d) => d.key)
        .join(",");

  const allowedDomains = useMemo<OpsDomain[]>(() => {
    if (!permittedSingleKey) return [];
    const singles = permittedSingleKey.split(",") as OpsDomain[];
    return singles.length >= 2 ? (["all", ...singles] as OpsDomain[]) : singles;
  }, [permittedSingleKey]);

  const defaultDomain: OpsDomain = allowedDomains[0] ?? "orders";
  const [state, dispatch] = useReducer(
    aiChatReducer,
    defaultDomain,
    createInitialChatState,
  );

  const sessionIdRef = useRef<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const activeMessageIdRef = useRef<string | null>(null);
  activeMessageIdRef.current = state.activeMessageId;

  const notifyStopBackend = useCallback((messageId: string | null) => {
    const sessionId = sessionIdRef.current;
    if (!sessionId || !messageId) return;
    void adminAiService.stopTurn({ sessionId, messageId }).catch(() => {});
  }, []);

  const resetToDomain = useCallback(
    (nextDomain: OpsDomain, options?: { clearStored?: boolean }) => {
      notifyStopBackend(activeMessageIdRef.current);
      abortRef.current?.abort();
      abortRef.current = null;
      sessionIdRef.current = null;
      if (options?.clearStored) {
        writeStoredSessionId(userId, nextDomain, null);
      }
      dispatch({ type: "RESET", domain: nextDomain });
    },
    [notifyStopBackend, userId],
  );

  const scopeKey = `${userId ?? "none"}:${allowedDomains.join(",")}`;
  useEffect(() => {
    resetToDomain(defaultDomain);
  }, [scopeKey, defaultDomain, resetToDomain]);

  // Hydrate persisted Admin Ops session history for (userId, active domain)
  useEffect(() => {
    if (!userId || !allowedDomains.includes(state.domain)) return;
    const savedSessionId = readStoredSessionId(userId, state.domain);
    if (!savedSessionId) return;

    let cancelled = false;
    void fetchAdminHistoryDeduped(savedSessionId)
      .then((historyMessages) => {
        if (cancelled) return;
        sessionIdRef.current = savedSessionId;
        dispatch({ type: "HYDRATE_HISTORY", messages: historyMessages });
      })
      .catch(() => {
        if (!cancelled) {
          writeStoredSessionId(userId, state.domain, null);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [userId, state.domain, allowedDomains]);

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
    resetToDomain(state.domain, { clearStored: true });
  }, [resetToDomain, state.domain]);

  const stopStreaming = useCallback(() => {
    const messageId = state.activeMessageId;
    abortRef.current?.abort();
    abortRef.current = null;
    dispatch({ type: "FINISH_TURN" });
    notifyStopBackend(messageId);
  }, [notifyStopBackend, state.activeMessageId]);

  const runTurn = useCallback(
    async (prompt: string, mode: "start" | "retry", images?: string[]) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      const stamp = Date.now();
      const assistantId = `assistant-${stamp}`;
      const normalizedImages = images?.length ? images : undefined;
      dispatch({
        type: mode === "retry" ? "RETRY_TURN" : "START_TURN",
        userMsg: {
          id: `user-${stamp}`,
          role: "user",
          content: prompt,
          ...(normalizedImages ? { images: normalizedImages } : {}),
        },
        assistantId,
      });

      const activeDomain = state.domain;
      await executeAdminChatTurn({
        domain: activeDomain,
        prompt,
        images: normalizedImages,
        assistantId,
        sessionIdRef,
        onSessionBound: (sid) => writeStoredSessionId(userId, activeDomain, sid),
        signal: controller.signal,
        dispatch,
      });
    },
    [state.domain, userId],
  );

  const sendMessage = useCallback(
    async (rawPrompt: string, images?: string[]) => {
      const prompt = rawPrompt.trim();
      if (
        !prompt ||
        state.isStreaming ||
        !allowedDomains.includes(state.domain)
      ) {
        return;
      }
      await runTurn(prompt, "start", images);
    },
    [allowedDomains, runTurn, state.domain, state.isStreaming],
  );

  const retryLastFailed = useCallback(async () => {
    if (state.isStreaming || !allowedDomains.includes(state.domain)) return;
    if (!state.lastFailedPrompt) {
      resetConversation();
      return;
    }
    await runTurn(state.lastFailedPrompt, "retry", state.lastFailedImages);
  }, [
    allowedDomains,
    resetConversation,
    runTurn,
    state.domain,
    state.isStreaming,
    state.lastFailedImages,
    state.lastFailedPrompt,
  ]);

  const decideApproval = useCallback(
    async (
      assistantId: string,
      approval: AiPendingApproval,
      action: "approve" | "reject",
    ) => {
      if (state.isStreaming || approval.status !== "pending") return;
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      await executeAdminApprovalDecision({
        assistantId,
        approval,
        action,
        sessionIdRef,
        signal: controller.signal,
        dispatch,
      });
    },
    [state.isStreaming],
  );

  const uploadImage = useCallback(async (file: File): Promise<string> => {
    const uploaded = await adminAiService.uploadImage(file);
    return uploaded.url;
  }, []);

  return {
    domain: state.domain,
    allowedDomains,
    messages: state.messages,
    isStreaming: state.isStreaming,
    isReconnecting: state.isReconnecting,
    activeToolName: state.activeToolName,
    reconnectNotice: state.reconnectNotice,
    selectDomain,
    sendMessage,
    retryLastFailed,
    decideApproval,
    uploadImage,
    stopStreaming,
    resetConversation,
  };
}
