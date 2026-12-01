import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PERMISSIONS } from "@/constants/permissions";
import * as AuthModule from "@/features/auth";
import * as PermissionModule from "@/hooks/usePermission";
import { ApiError } from "@/libs/api";
import {
  AI_ADMIN_SESSION_STORAGE_PREFIX,
  AI_STREAM_EVENTS,
} from "../constants/ai-assistant.constants";
import { adminAiService } from "../services/admin-ai.service";
import { useAiAssistantChat } from "./useAiAssistantChat";

function mockStaffAuth(
  grantedPermissions: string[],
  userId = "staff-1",
  isSuperAdmin = false,
) {
  vi.spyOn(AuthModule, "useAuth").mockReturnValue({
    user: { id: userId, displayName: "Staff" } as never,
    isAuthenticated: true,
    isLoading: false,
    login: vi.fn(),
    logout: vi.fn(),
    isLoggingIn: false,
  });

  vi.spyOn(PermissionModule, "usePermission").mockReturnValue({
    hasPermission: (p) =>
      isSuperAdmin ||
      (Array.isArray(p)
        ? p.some((x) => grantedPermissions.includes(x))
        : grantedPermissions.includes(p)),
    hasAllPermissions: (ps) =>
      isSuperAdmin || ps.every((x) => grantedPermissions.includes(x)),
    isSuperAdmin,
    roles: [],
    permissions: grantedPermissions,
  });
}

describe("useAiAssistantChat (admin)", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    sessionStorage.clear();
  });

  it("filters allowedDomains by RBAC permissions and defaults to first allowed domain", () => {
    mockStaffAuth([PERMISSIONS.inventory.read]);

    const { result } = renderHook(() => useAiAssistantChat());
    expect(result.current.allowedDomains).toEqual(["inventory"]);
    expect(result.current.domain).toBe("inventory");
  });

  it("returns empty allowedDomains when staff has no Ops AI permissions", () => {
    mockStaffAuth([PERMISSIONS.roles.read]);

    const { result } = renderHook(() => useAiAssistantChat());
    expect(result.current.allowedDomains).toEqual([]);
  });

  it("streams response for active domain, reconnects once via /admin/ai/stream on network drop, and resets on domain change", async () => {
    mockStaffAuth([], "admin-1", true);

    const sendSpy = vi
      .spyOn(adminAiService, "sendMessageStream")
      .mockImplementationOnce(async ({ onSessionId, onEvent }) => {
        onSessionId("sess-admin-1");
        onEvent({ type: AI_STREAM_EVENTS.START, messageId: "msg-1" });
        throw new ApiError({ status: 0, code: "NETWORK", message: "Lost" });
      });

    const reconnectSpy = vi
      .spyOn(adminAiService, "reconnectStream")
      .mockImplementationOnce(async ({ onEvent }) => {
        onEvent({
          type: AI_STREAM_EVENTS.TEXT_DELTA,
          delta: "Đã khôi phục kết quả tồn kho.",
        });
      });

    const { result } = renderHook(() => useAiAssistantChat());
    expect(result.current.allowedDomains).toEqual([
      "all",
      "orders",
      "inventory",
      "analytics",
    ]);
    expect(result.current.domain).toBe("all");

    await act(async () => {
      await result.current.sendMessage("Kiểm tra đơn chờ giao");
    });

    expect(sendSpy).toHaveBeenCalledWith(
      expect.objectContaining({ domain: "all", prompt: "Kiểm tra đơn chờ giao" }),
    );
    expect(reconnectSpy).toHaveBeenCalledWith(
      expect.objectContaining({ sessionId: "sess-admin-1", messageId: "msg-1" }),
    );
    expect(result.current.messages[2].content).toBe(
      "Đã khôi phục kết quả tồn kho.",
    );

    act(() => {
      result.current.selectDomain("analytics");
    });
    expect(result.current.domain).toBe("analytics");
    expect(result.current.messages).toHaveLength(1);
    expect(result.current.messages[0].showStarters).toBe(true);
  });

  it("aborts active stream and calls adminAiService.stopTurn when stopStreaming is called", async () => {
    mockStaffAuth([], "admin-1", true);

    let capturedSignal: AbortSignal | undefined;
    let resolvePending!: () => void;

    vi.spyOn(adminAiService, "sendMessageStream").mockImplementationOnce(
      async ({ signal, onSessionId, onEvent }) => {
        capturedSignal = signal;
        onSessionId("sess-admin-stop");
        onEvent({ type: AI_STREAM_EVENTS.START, messageId: "msg-admin-stop" });
        await new Promise<void>((resolve) => {
          resolvePending = resolve;
          signal.addEventListener("abort", () => resolve(), { once: true });
        });
      },
    );

    const stopTurnSpy = vi
      .spyOn(adminAiService, "stopTurn")
      .mockResolvedValueOnce(undefined);

    const { result } = renderHook(() => useAiAssistantChat());

    let pendingSend!: Promise<void>;
    act(() => {
      pendingSend = result.current.sendMessage("Kiểm tra đơn");
    });

    await act(async () => {
      await Promise.resolve();
    });
    expect(result.current.isStreaming).toBe(true);

    act(() => {
      result.current.stopStreaming();
    });

    expect(capturedSignal?.aborted).toBe(true);
    expect(result.current.isStreaming).toBe(false);
    expect(stopTurnSpy).toHaveBeenCalledWith({
      sessionId: "sess-admin-stop",
      messageId: "msg-admin-stop",
    });

    resolvePending?.();
    await act(async () => {
      await pendingSend;
    });
  });

  it("calls stopTurn when switching domain mid-stream, retries failed prompt, and hydrates saved history", async () => {
    mockStaffAuth([], "admin-2", true);

    let resolvePending!: () => void;
    vi.spyOn(adminAiService, "sendMessageStream").mockImplementationOnce(
      async ({ signal, onSessionId, onEvent }) => {
        onSessionId("sess-switch-stop");
        onEvent({ type: AI_STREAM_EVENTS.START, messageId: "msg-switch-stop" });
        await new Promise<void>((resolve) => {
          resolvePending = resolve;
          signal.addEventListener("abort", () => resolve(), { once: true });
        });
      },
    );
    const stopSpy = vi
      .spyOn(adminAiService, "stopTurn")
      .mockResolvedValue(undefined);

    const { result } = renderHook(() => useAiAssistantChat());
    let pending!: Promise<void>;
    act(() => {
      pending = result.current.sendMessage("Phân tích toàn hệ thống");
    });
    await act(async () => {
      await Promise.resolve();
    });

    act(() => {
      result.current.selectDomain("inventory");
    });
    expect(stopSpy).toHaveBeenCalledWith({
      sessionId: "sess-switch-stop",
      messageId: "msg-switch-stop",
    });
    resolvePending?.();
    await act(async () => {
      await pending;
    });

    // Hydrate saved history for a domain
    sessionStorage.setItem(
      `${AI_ADMIN_SESSION_STORAGE_PREFIX}admin-3:analytics`,
      "sess-hist-analytics",
    );
    const historySpy = vi
      .spyOn(adminAiService, "getHistory")
      .mockResolvedValueOnce([
        { id: "h-1", role: "user", content: "KPI 7 ngày" },
        { id: "h-2", role: "assistant", content: "Doanh thu 50tr." },
      ]);
    mockStaffAuth([PERMISSIONS.dashboard.read], "admin-3", false);
    const { result: histResult } = renderHook(() => useAiAssistantChat());
    await act(async () => {
      await Promise.resolve();
    });
    expect(historySpy).toHaveBeenCalledWith(
      expect.objectContaining({ sessionId: "sess-hist-analytics" }),
    );
    expect(histResult.current.messages).toHaveLength(3);
    expect(histResult.current.messages[2].content).toBe("Doanh thu 50tr.");
  });

  it("supports admin HITL decideApproval and image upload", async () => {
    mockStaffAuth([PERMISSIONS.orders.read], "admin-hitl", false);

    vi.spyOn(adminAiService, "sendMessageStream").mockImplementationOnce(
      async ({ onSessionId, onEvent }) => {
        onSessionId("sess-hitl-admin");
        onEvent({ type: AI_STREAM_EVENTS.START, messageId: "start-1" });
        onEvent({
          type: AI_STREAM_EVENTS.DATA_APPROVAL,
          data: {
            messageId: "ckpt-admin-99",
            tool: "admin_cancel_order",
            friendlySummary: "Hủy đơn #ORD-99",
          },
        });
      },
    );

    const approveSpy = vi
      .spyOn(adminAiService, "approveAction")
      .mockImplementationOnce(async ({ onEvent }) => {
        onEvent({
          type: AI_STREAM_EVENTS.TEXT_DELTA,
          delta: "Đơn #ORD-99 đã hủy.",
        });
      });

    const uploadSpy = vi
      .spyOn(adminAiService, "uploadImage")
      .mockResolvedValueOnce({
        url: "https://cdn.example.com/adm.webp",
        mimeType: "image/webp",
        sizeBytes: 2048,
      });

    const { result } = renderHook(() => useAiAssistantChat());

    const file = new File([new Uint8Array([1, 2])], "adm.webp", {
      type: "image/webp",
    });
    const uploadedUrl = await result.current.uploadImage(file);
    expect(uploadedUrl).toBe("https://cdn.example.com/adm.webp");
    expect(uploadSpy).toHaveBeenCalledWith(file);

    await act(async () => {
      await result.current.sendMessage("Hủy đơn #ORD-99", [uploadedUrl]);
    });

    const assistantMsg = result.current.messages.at(-1)!;
    expect(assistantMsg.approval?.messageId).toBe("ckpt-admin-99");

    await act(async () => {
      await result.current.decideApproval(
        assistantMsg.id,
        assistantMsg.approval!,
        "approve",
      );
    });

    expect(approveSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        sessionId: "sess-hitl-admin",
        messageId: "ckpt-admin-99",
        action: "approve",
      }),
    );
    expect(result.current.messages.at(-1)?.approval?.status).toBe("approved");
    expect(result.current.messages.at(-1)?.content).toContain(
      "Đơn #ORD-99 đã hủy.",
    );
  });
});
