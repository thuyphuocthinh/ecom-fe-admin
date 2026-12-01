import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PERMISSIONS } from "@/constants/permissions";
import * as AuthModule from "@/features/auth";
import * as PermissionModule from "@/hooks/usePermission";
import { ApiError } from "@/libs/api";
import { AI_STREAM_EVENTS } from "../constants/ai-assistant.constants";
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

  it("streams response for active domain, reconnects once via /ai/stream on network drop, and resets on domain change", async () => {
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
      "orders",
      "inventory",
      "analytics",
    ]);

    await act(async () => {
      await result.current.sendMessage("Kiểm tra đơn chờ giao");
    });

    expect(sendSpy).toHaveBeenCalledWith(
      expect.objectContaining({ domain: "orders", prompt: "Kiểm tra đơn chờ giao" }),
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
});
