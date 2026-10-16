import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MemoryRouter } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { VouchersPage } from "./VouchersPage";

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

describe("VouchersPage Integration", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
    mockWriteText.mockClear();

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
});
