import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { SupportTicketsPage } from "./SupportTicketsPage";
import { supportService } from "../services/support.service";

vi.mock("@/hooks/usePermission", () => ({
  usePermission: () => ({
    hasPermission: () => true,
  }),
}));

vi.mock("../services/support.service", () => ({
  supportService: {
    listTickets: vi.fn(),
    getCounts: vi.fn(),
    getDetail: vi.fn(),
    claimTicket: vi.fn(),
    replyTicket: vi.fn(),
    updateTicket: vi.fn(),
  },
}));

const sampleTicket = {
  id: "tkt_1",
  ticketCode: "TK-4K9A2B",
  orderId: "ord_123",
  aiSessionId: null,
  subject: "Đơn hàng giao thiếu sản phẩm",
  category: "ORDER_ISSUE" as const,
  priority: "HIGH" as const,
  status: "OPEN" as const,
  version: 1,
  aiHandoverSummary: "Khách: Đơn thiếu 1 áo size M",
  customer: {
    id: "cust_1",
    displayName: "Nguyễn Văn A",
    email: "khach@example.com",
  },
  assignedTo: null,
  messageCount: 1,
  lastRepliedAt: null,
  resolvedAt: null,
  createdAt: "2026-12-01T10:00:00Z",
  updatedAt: "2026-12-01T10:00:00Z",
};

function renderPage(initialEntries: string[] = ["/support"]) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={initialEntries}>
        <SupportTicketsPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe("SupportTicketsPage (Admin)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(supportService.getCounts).mockResolvedValue({
      "": 1,
      OPEN: 1,
      IN_PROGRESS: 0,
      WAITING_CUSTOMER: 0,
      RESOLVED: 0,
      CLOSED: 0,
    });
    vi.mocked(supportService.listTickets).mockResolvedValue({
      items: [sampleTicket],
      total: 1,
      page: 1,
      limit: 20,
      totalPages: 1,
    });
    vi.mocked(supportService.getDetail).mockResolvedValue({
      ...sampleTicket,
      messages: [
        {
          id: "tmsg_1",
          senderType: "CUSTOMER",
          senderId: "cust_1",
          senderName: "Nguyễn Văn A",
          body: "Đơn bị thiếu 1 áo size M.",
          createdAt: "2026-12-01T10:00:00Z",
        },
      ],
    });
    vi.mocked(supportService.claimTicket).mockResolvedValue({
      ...sampleTicket,
      status: "IN_PROGRESS",
      version: 2,
      assignedTo: {
        id: "staff_1",
        displayName: "CSKH 1",
        email: "support@ecom.local",
      },
      messages: [],
    });
  });

  it("renders ticket list, opens drawer with AI handover summary, and claims ticket", async () => {
    renderPage();

    expect(
      await screen.findByText("Đơn hàng giao thiếu sản phẩm"),
    ).toBeInTheDocument();
    expect(screen.getByText("#TK-4K9A2B")).toBeInTheDocument();

    fireEvent.click(screen.getByText("Đơn hàng giao thiếu sản phẩm"));

    expect(
      await screen.findByText("Tóm tắt hội thoại bàn giao từ AI"),
    ).toBeInTheDocument();
    expect(screen.getByText("Đơn bị thiếu 1 áo size M.")).toBeInTheDocument();
    const scrollBox = screen.getByRole("log", { name: "Lịch sử trao đổi" });
    expect(scrollBox.className).toContain("overflow-y-auto");
    expect(scrollBox.className).toContain("max-h-");

    fireEvent.click(screen.getByRole("button", { name: "Nhận xử lý" }));

    await waitFor(() => {
      expect(supportService.claimTicket).toHaveBeenCalledWith("tkt_1");
    });
  });

  it("auto-opens SupportTicketDrawer when ?ticketId= deep-link is present", async () => {
    renderPage(["/support?ticketId=tkt_1"]);

    expect(await screen.findByText("Đơn bị thiếu 1 áo size M.")).toBeInTheDocument();
    expect(supportService.getDetail).toHaveBeenCalledWith("tkt_1");
  });
});
