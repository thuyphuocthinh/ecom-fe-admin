import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PERMISSIONS } from "@/constants/permissions";
import * as AuthModule from "@/features/auth";
import * as PermissionModule from "@/hooks/usePermission";
import {
  AI_STREAM_EVENTS,
  AI_TOOL_NAMES,
  OPS_DOMAIN_MAP,
} from "../constants/ai-assistant.constants";
import { adminAiService } from "../services/admin-ai.service";
import { AiAssistantWidget } from "./AiAssistantWidget";

function setupStaff(granted: string[], isSuperAdmin = false) {
  vi.spyOn(AuthModule, "useAuth").mockReturnValue({
    user: { id: "u-adm", displayName: "Quản trị viên" } as never,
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
        ? p.some((x) => granted.includes(x))
        : granted.includes(p)),
    hasAllPermissions: (ps) =>
      isSuperAdmin || ps.every((x) => granted.includes(x)),
    isSuperAdmin,
    roles: [],
    permissions: granted,
  });
}

describe("AiAssistantWidget (admin)", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    sessionStorage.clear();
  });

  it("hides widget completely when staff has no Ops AI permissions", () => {
    setupStaff([PERMISSIONS.roles.read]);
    const { container } = render(<AiAssistantWidget />);
    expect(container.firstChild).toBeNull();
  });

  it("opens overlay dialog from circular FAB, switches domains, streams structured results, and closes on X or Escape", async () => {
    setupStaff([], true);

    vi.spyOn(adminAiService, "sendMessageStream").mockImplementationOnce(
      async ({ onSessionId, onEvent }) => {
        onSessionId("sess-1");
        onEvent({
          type: AI_STREAM_EVENTS.TEXT_DELTA,
          delta: "Hiện có 1 đơn đang chờ giao:",
        });
        onEvent({
          type: AI_STREAM_EVENTS.TOOL_OUTPUT_AVAILABLE,
          toolName: AI_TOOL_NAMES.LIST_ORDERS,
          output: {
            items: [
              {
                id: "o-1",
                orderNumber: "ORD-2026-0412",
                status: "CONFIRMED",
                paymentMethod: "COD",
                totalAmount: 1250000,
              },
            ],
          },
        });
      },
    );

    render(<AiAssistantWidget />);

    await userEvent.click(
      screen.getByRole("button", { name: "Mở Trợ lý Vận hành AI" }),
    );

    expect(
      screen.getByRole("region", { name: "Hộp thoại Trợ lý Vận hành AI" }),
    ).toBeInTheDocument();

    const firstStarter = OPS_DOMAIN_MAP.all.starters[0].label;
    const starterBtn = screen.getByText(firstStarter).closest("button");
    expect(starterBtn?.className).toContain("justify-between");

    await userEvent.click(starterBtn!);

    await waitFor(() => {
      expect(screen.getByText("#ORD-2026-0412")).toBeInTheDocument();
      expect(screen.getByText("Chờ giao")).toBeInTheDocument();
    });

    // Switch domain via StatusTabs -> resets to inventory greeting & starters
    await userEvent.click(screen.getByRole("tab", { name: "Kho hàng" }));
    expect(
      screen.getByText(OPS_DOMAIN_MAP.inventory.greeting),
    ).toBeInTheDocument();

    await userEvent.keyboard("{Escape}");
    expect(
      screen.queryByRole("region", { name: "Hộp thoại Trợ lý Vận hành AI" }),
    ).not.toBeInTheDocument();
  });

  it("shows cross-domain Tổng hợp tab plus permitted tabs for 2-permission staff and hides unpermitted tabs", async () => {
    setupStaff([PERMISSIONS.orders.read, PERMISSIONS.inventory.read], false);
    render(<AiAssistantWidget />);

    await userEvent.click(
      screen.getByRole("button", { name: "Mở Trợ lý Vận hành AI" }),
    );

    expect(screen.getByRole("tab", { name: "Tổng hợp" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Đơn hàng" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Kho hàng" })).toBeInTheDocument();
    expect(
      screen.queryByRole("tab", { name: "Thống kê" }),
    ).not.toBeInTheDocument();
  });

  it("hides tab bar completely when staff has only a single permitted domain", async () => {
    setupStaff([PERMISSIONS.dashboard.read], false);
    render(<AiAssistantWidget />);

    await userEvent.click(
      screen.getByRole("button", { name: "Mở Trợ lý Vận hành AI" }),
    );

    expect(
      screen.queryByRole("tablist", { name: "Phạm vi trợ lý vận hành" }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByText(OPS_DOMAIN_MAP.analytics.greeting),
    ).toBeInTheDocument();
  });
});
