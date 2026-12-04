import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MemoryRouter } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import * as UsePermissionModule from "@/hooks/usePermission";
import { VouchersPage } from "./VouchersPage";
import { voucherService } from "@/features/vouchers";
import type { Voucher } from "@/features/vouchers";
import { pagedOf } from "@/test-utils/paged";

function renderWithProviders(initialEntries: string[] = ["/vouchers"]) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={initialEntries}>
        <VouchersPage />
      </MemoryRouter>
    </QueryClientProvider>
  );
}

const mockWriteText = vi.fn().mockResolvedValue(undefined);

const INITIAL_MOCK_VOUCHERS: Voucher[] = [
  {
    id: "vouch-001",
    code: "SUMMER2026",
    name: "Ưu đãi chào hè rực rỡ",
    discountType: "PERCENTAGE",
    discountValue: 15,
    maxDiscountAmount: 50000,
    minOrderValue: 250000,
    usageLimit: 200,
    usagePerUser: 1,
    usedCount: 78,
    startDate: "2026-06-01T00:00:00.000Z",
    endDate: "2026-08-31T23:59:59.000Z",
    status: "ACTIVE",
    createdAt: "2026-05-25T10:00:00.000Z",
  },
  {
    id: "vouch-002",
    code: "FREESHIP50K",
    name: "Miễn phí vận chuyển đơn từ 300k",
    discountType: "FIXED_AMOUNT",
    discountValue: 50000,
    minOrderValue: 300000,
    usageLimit: 500,
    usagePerUser: 2,
    usedCount: 234,
    startDate: "2026-06-01T00:00:00.000Z",
    endDate: "2026-09-30T23:59:59.000Z",
    status: "ACTIVE",
    createdAt: "2026-05-28T09:00:00.000Z",
  },
  {
    id: "vouch-003",
    code: "OFFLINE_PROMO",
    name: "Khuyến mãi sự kiện offline",
    discountType: "FIXED_AMOUNT",
    discountValue: 100000,
    minOrderValue: 500000,
    usageLimit: 50,
    usagePerUser: 1,
    usedCount: 12,
    startDate: "2026-07-01T00:00:00.000Z",
    endDate: "2026-07-05T23:59:59.000Z",
    status: "DISABLED",
    createdAt: "2026-06-20T14:30:00.000Z",
  },
];

describe("VouchersPage Integration", () => {
  let vouchers: Voucher[];

  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
    mockWriteText.mockClear();
    vi.spyOn(UsePermissionModule, "usePermission").mockReturnValue({
      hasPermission: vi.fn().mockReturnValue(true),
      hasAllPermissions: vi.fn().mockReturnValue(true),
      isSuperAdmin: true,
      roles: [{ id: "r1", name: "SUPER_ADMIN" }],
      permissions: [],
    });

    vouchers = INITIAL_MOCK_VOUCHERS.map((v) => ({ ...v }));

    vi.spyOn(voucherService, "getVouchers").mockImplementation(async (params) => {
      let filtered = [...vouchers];
      if (params?.status) {
        filtered = filtered.filter((v) => v.status === params.status);
      }
      if (params?.query) {
        const q = params.query.toLowerCase();
        filtered = filtered.filter(
          (v) =>
            v.code.toLowerCase().includes(q) ||
            v.name.toLowerCase().includes(q)
        );
      }
      return pagedOf(filtered);
    });

    vi.spyOn(voucherService, "getVoucherKpis").mockResolvedValue({
      activeCount: 2,
      totalUsedCount: 312,
      totalRevenueDriven: 145000000,
      totalDiscountAmount: 18000000,
    });
    vi.spyOn(voucherService, "getKpiSummary").mockResolvedValue({
      activeCount: 2,
      totalUsedCount: 312,
      totalRevenueDriven: 145000000,
      totalDiscountAmount: 18000000,
    });

    vi.spyOn(voucherService, "createVoucher").mockImplementation(async (data) => {
      const newV: Voucher = {
        id: `vouch-${Date.now()}`,
        code: data.code,
        name: data.name,
        discountType: data.discountType,
        discountValue: data.discountValue,
        minOrderValue: data.minOrderValue,
        usageLimit: data.usageLimit,
        usagePerUser: data.usagePerUser,
        usedCount: 0,
        startDate: data.startDate,
        endDate: data.endDate,
        status: "ACTIVE",
        createdAt: new Date().toISOString(),
      };
      vouchers.push(newV);
      return newV;
    });

    vi.spyOn(voucherService, "updateVoucher").mockImplementation(async (id, data) => {
      const idx = vouchers.findIndex((v) => v.id === id);
      if (idx !== -1) {
        vouchers[idx] = { ...vouchers[idx], ...data };
        return vouchers[idx];
      }
      throw new Error("Voucher not found");
    });

    vi.spyOn(voucherService, "toggleVoucherStatus").mockImplementation(async (id) => {
      const v = vouchers.find((item) => item.id === id);
      if (v) {
        v.status = v.status === "ACTIVE" ? "DISABLED" : "ACTIVE";
        return v;
      }
      throw new Error("Voucher not found");
    });

    vi.spyOn(voucherService, "deleteVoucher").mockImplementation(async (id) => {
      vouchers = vouchers.filter((v) => v.id !== id);
    });

    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: mockWriteText,
      },
      writable: true,
      configurable: true,
    });
  });

  it("renders page header, KPI cards, status tabs, and initial voucher list", async () => {
    renderWithProviders();

    expect(
      screen.getByRole("heading", { name: "Quản lý Voucher & Giảm giá" })
    ).toBeInTheDocument();

    // Check Tabs
    expect(screen.getByRole("tab", { name: /Tất cả/ })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Đang diễn ra/ })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Sắp diễn ra/ })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Hết hạn/ })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Tạm ngưng/ })).toBeInTheDocument();

    // Check initial vouchers rendered from mock dataset
    await waitFor(() => {
      expect(screen.getByText("SUMMER2026")).toBeInTheDocument();
      expect(screen.getByText("FREESHIP50K")).toBeInTheDocument();
    });
  });

  it("filters vouchers when clicking a status tab", async () => {
    renderWithProviders();

    await waitFor(() => {
      expect(screen.getByText("SUMMER2026")).toBeInTheDocument();
    });

    // Click "Tạm ngưng" tab
    const disabledTab = screen.getByRole("tab", { name: /Tạm ngưng/ });
    fireEvent.click(disabledTab);

    // OFFLINE_PROMO is in DISABLED status in the initial dataset
    await waitFor(() => {
      expect(screen.getByText("OFFLINE_PROMO")).toBeInTheDocument();
      expect(screen.queryByText("SUMMER2026")).not.toBeInTheDocument();
    });
  });

  it("filters vouchers by search input", async () => {
    renderWithProviders();

    await waitFor(() => {
      expect(screen.getByText("SUMMER2026")).toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText(
      "Tìm theo mã voucher hoặc tên chiến dịch…"
    );
    fireEvent.change(searchInput, { target: { value: "FREESHIP" } });

    await waitFor(() => {
      expect(screen.getByText("FREESHIP50K")).toBeInTheDocument();
      expect(screen.queryByText("SUMMER2026")).not.toBeInTheDocument();
    });
  });

  it("copies voucher code to clipboard on copy button click", async () => {
    renderWithProviders();

    await waitFor(() => {
      expect(screen.getByText("SUMMER2026")).toBeInTheDocument();
    });

    const copyBtn = screen.getByLabelText("Sao chép mã SUMMER2026");
    fireEvent.click(copyBtn);

    expect(navigator.clipboard.writeText).toHaveBeenCalledWith("SUMMER2026");
  });

  it("opens create dialog, fills in fields and submits a new voucher", async () => {
    renderWithProviders();

    await waitFor(() => {
      expect(screen.getByText("SUMMER2026")).toBeInTheDocument();
    });

    // Click "+ Tạo voucher mới"
    const createBtn = screen.getByRole("button", { name: /Tạo voucher mới/i });
    fireEvent.click(createBtn);

    // Modal should be visible
    expect(
      screen.getByRole("heading", { name: /Tạo voucher mới/i })
    ).toBeInTheDocument();

    // Fill form with valid new unique code
    const codeInput = screen.getByLabelText(/Mã voucher/i);
    const nameInput = screen.getByLabelText(/Tên chiến dịch/i);

    fireEvent.change(codeInput, { target: { value: "NEWDEAL99" } });
    fireEvent.change(nameInput, { target: { value: "Ưu đãi khách hàng VIP mới" } });

    // Submit form
    const submitBtn = screen.getByRole("button", { name: "Tạo voucher" });
    fireEvent.click(submitBtn);

    // Dialog should close and new voucher should appear
    await waitFor(() => {
      expect(
        screen.queryByRole("heading", { name: /Tạo voucher mới/i })
      ).not.toBeInTheDocument();
      expect(screen.getByText("NEWDEAL99")).toBeInTheDocument();
      expect(screen.getByText("Ưu đãi khách hàng VIP mới")).toBeInTheDocument();
    });
  });

  it("opens edit dialog and loads voucher details", async () => {
    const user = userEvent.setup();
    renderWithProviders();

    await waitFor(() => {
      expect(screen.getByText("SUMMER2026")).toBeInTheDocument();
    });

    // Open row menu for SUMMER2026
    const menuTrigger = screen.getByLabelText("Thao tác cho voucher SUMMER2026");
    await user.click(menuTrigger);

    // Click "Chỉnh sửa thông tin"
    const editItem = screen.getByRole("button", { name: /Chỉnh sửa thông tin/i });
    await user.click(editItem);

    // Dialog should be in edit mode
    await waitFor(() => {
      expect(
        screen.getByRole("heading", { name: /Chỉnh sửa voucher/i })
      ).toBeInTheDocument();
      expect(screen.getByDisplayValue("SUMMER2026")).toBeInTheDocument();
    });
  });

  it("toggles status and deletes a voucher via action menu", async () => {
    const user = userEvent.setup();
    renderWithProviders();

    await waitFor(() => {
      expect(screen.getByText("SUMMER2026")).toBeInTheDocument();
    });

    // 1. Toggle status (ACTIVE -> DISABLED)
    let menuTrigger = screen.getByLabelText("Thao tác cho voucher SUMMER2026");
    await user.click(menuTrigger);

    const toggleItem = screen.getByRole("button", { name: /Tạm ngưng voucher/i });
    await user.click(toggleItem);

    // 2. Delete voucher with confirmation dialog
    await waitFor(() => {
      menuTrigger = screen.getByLabelText("Thao tác cho voucher SUMMER2026");
    });
    await user.click(menuTrigger);

    const deleteItem = screen.getByRole("button", { name: /Xóa voucher/i });
    await user.click(deleteItem);

    // Confirmation modal should be visible
    expect(
      screen.getByRole("heading", { name: /Xác nhận xóa voucher/i })
    ).toBeInTheDocument();

    const confirmDeleteBtn = screen.getByRole("button", { name: "Xác nhận xóa" });
    await user.click(confirmDeleteBtn);

    await waitFor(() => {
      expect(screen.queryByText("SUMMER2026")).not.toBeInTheDocument();
    });
  });

  it("hides create voucher button when user lacks vouchers:create permission (e.g. CUSTOMER_SUPPORT)", async () => {
    vi.spyOn(UsePermissionModule, "usePermission").mockReturnValue({
      hasPermission: vi.fn((perm) => perm === "vouchers:read"),
      hasAllPermissions: vi.fn().mockReturnValue(false),
      isSuperAdmin: false,
      roles: [{ id: "r-cs", name: "CUSTOMER_SUPPORT" }],
      permissions: ["vouchers:read"],
    });

    renderWithProviders();

    await waitFor(() => {
      expect(screen.getByText("SUMMER2026")).toBeInTheDocument();
    });

    expect(screen.queryByRole("button", { name: /Tạo voucher mới/i })).not.toBeInTheDocument();
  });

  it("auto-opens edit dialog from ?voucherId= deep-link via getVoucherById when absent from current page", async () => {
    vi.spyOn(voucherService, "getVoucherById").mockResolvedValue({
      ...INITIAL_MOCK_VOUCHERS[0],
      id: "vouch-999",
      code: "VIP999",
      name: "Ưu đãi VIP riêng",
    });

    renderWithProviders(["/vouchers?voucherId=vouch-999"]);

    expect(
      await screen.findByRole("heading", { name: /Chỉnh sửa voucher/i }),
    ).toBeInTheDocument();
    expect(screen.getByDisplayValue("VIP999")).toBeInTheDocument();
    expect(voucherService.getVoucherById).toHaveBeenCalledWith("vouch-999");
  });

  it("broadcasts active voucher via ConfirmDialog and hides notify action for DISABLED vouchers", async () => {
    const user = userEvent.setup();
    const notifySpy = vi
      .spyOn(voucherService, "notifyVoucher")
      .mockResolvedValue({
        voucherId: "vouch-001",
        code: "SUMMER2026",
        queued: true,
      });

    renderWithProviders();

    await waitFor(() => {
      expect(screen.getByText("SUMMER2026")).toBeInTheDocument();
    });

    // ACTIVE voucher offers notify action and opens ConfirmDialog
    await user.click(screen.getByLabelText("Thao tác cho voucher SUMMER2026"));
    await user.click(
      screen.getByRole("button", { name: /Gửi thông báo tới khách/i }),
    );

    expect(
      screen.getByRole("heading", {
        name: "Gửi thông báo voucher tới khách hàng?",
      }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Gửi thông báo" }));
    await waitFor(() => expect(notifySpy).toHaveBeenCalledWith("vouch-001"));

    // DISABLED voucher does not offer notify action
    await user.click(screen.getByLabelText("Thao tác cho voucher OFFLINE_PROMO"));
    expect(
      screen.queryByRole("button", { name: /Gửi thông báo tới khách/i }),
    ).not.toBeInTheDocument();
  });
});
