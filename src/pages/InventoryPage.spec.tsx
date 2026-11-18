import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MemoryRouter } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import * as UsePermissionModule from "@/hooks/usePermission";
import { InventoryPage } from "./InventoryPage";
import { inventoryService } from "@/features/inventory";
import type { InventoryItem } from "@/features/inventory";
import { pagedOf } from "@/test-utils/paged";

const MOCK_ITEMS: InventoryItem[] = [
  {
    id: "sku-001",
    skuCode: "OXF-M",
    productId: "prod-001",
    productName: "Áo sơ mi Oxford Classic Fit",
    totalStock: 35,
    reserved: 3,
    available: 32,
    price: 350000,
  },
  {
    id: "sku-003",
    skuCode: "OXF-XL",
    productId: "prod-001",
    productName: "Áo sơ mi Oxford Classic Fit",
    totalStock: 6,
    reserved: 2,
    available: 4, // LOW
    price: 350000,
  },
  {
    id: "sku-005",
    skuCode: "SLK-M",
    productId: "prod-002",
    productName: "Áo sơ mi lụa trơn",
    totalStock: 2,
    reserved: 2,
    available: 0, // OUT
    price: 420000,
  },
];

function renderWithProviders() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <InventoryPage />
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe("InventoryPage Integration", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(UsePermissionModule, "usePermission").mockReturnValue({
      hasPermission: vi.fn().mockReturnValue(true),
      hasAllPermissions: vi.fn().mockReturnValue(true),
      isSuperAdmin: true,
      roles: [{ id: "r1", name: "SUPER_ADMIN" }],
      permissions: [],
    });
    vi.spyOn(inventoryService, "getInventory").mockImplementation(async (filters) => {
      let list = [...MOCK_ITEMS];
      if (filters?.status === "OUT") {
        list = list.filter((i) => i.available === 0);
      } else if (filters?.status === "LOW") {
        list = list.filter((i) => i.available > 0 && i.available <= 10);
      }

      if (filters?.query) {
        const q = filters.query.toLowerCase();
        list = list.filter(
          (i) =>
            i.skuCode.toLowerCase().includes(q) ||
            i.productName.toLowerCase().includes(q)
        );
      }
      return pagedOf(list);
    });

    vi.spyOn(inventoryService, "getInventoryStats").mockResolvedValue({
      totalSkus: 3,
      totalStock: 43,
      lowStockCount: 1,
      outOfStockCount: 1,
    });

    vi.spyOn(inventoryService, "adjustStock").mockImplementation(
      async (skuId, totalStock) => {
        const item = MOCK_ITEMS.find((x) => x.id === skuId);
        if (!item) throw new Error("Not found");
        return {
          ...item,
          totalStock,
          available: totalStock - item.reserved,
        };
      }
    );
  });

  it("renders page header, KPI stats cards, and inventory rows", async () => {
    renderWithProviders();

    expect(screen.getByRole("heading", { name: "Tồn kho", level: 1 })).toBeInTheDocument();
    expect(screen.getByText("Biến thể (SKU)")).toBeInTheDocument();
    expect(screen.getByText("Tổng tồn kho")).toBeInTheDocument();
    expect(screen.getByText("Sắp hết hàng")).toBeInTheDocument();
    expect(screen.getAllByText("Hết hàng").length).toBeGreaterThan(0);

    await waitFor(() => {
      expect(screen.getByText("OXF-M")).toBeInTheDocument();
      expect(screen.getByText("OXF-XL")).toBeInTheDocument();
      expect(screen.getByText("SLK-M")).toBeInTheDocument();
    });

    expect(screen.getByTestId("stock-badge-low")).toHaveTextContent("Sắp hết");
    expect(screen.getByTestId("stock-badge-out")).toHaveTextContent("Hết hàng");
  });

  it("filters items by tabs (Sắp hết, Hết hàng)", async () => {
    const user = userEvent.setup();
    renderWithProviders();

    await waitFor(() => {
      expect(screen.getByText("OXF-M")).toBeInTheDocument();
    });

    // Switch to "Hết hàng" tab
    const outTab = screen.getByRole("tab", { name: /Hết hàng/i });
    await user.click(outTab);

    await waitFor(() => {
      expect(screen.getByText("SLK-M")).toBeInTheDocument();
      expect(screen.queryByText("OXF-M")).not.toBeInTheDocument();
    });
  });

  it("filters items by search input", async () => {
    const user = userEvent.setup();
    renderWithProviders();

    await waitFor(() => {
      expect(screen.getByText("OXF-M")).toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText("Tìm mã SKU hoặc tên sản phẩm…");
    await user.type(searchInput, "lụa");

    await waitFor(() => {
      expect(screen.getByText("SLK-M")).toBeInTheDocument();
      expect(screen.queryByText("OXF-M")).not.toBeInTheDocument();
    });
  });

  it("opens adjust stock modal and saves updated stock", async () => {
    const user = userEvent.setup();
    renderWithProviders();

    await waitFor(() => {
      expect(screen.getByText("OXF-M")).toBeInTheDocument();
    });

    const adjustBtn = screen.getByRole("button", { name: "Điều chỉnh tồn kho OXF-M" });
    await user.click(adjustBtn);

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText("Điều chỉnh tồn kho OXF-M")).toBeInTheDocument();

    const input = screen.getByLabelText("Tổng tồn kho");
    await user.clear(input);
    await user.type(input, "50");

    const saveBtn = screen.getByRole("button", { name: "Lưu tồn kho" });
    await user.click(saveBtn);

    await waitFor(() => {
      expect(inventoryService.adjustStock).toHaveBeenCalledWith("sku-001", 50);
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });

  it("has functional export CSV button", async () => {
    renderWithProviders();

    await waitFor(() => {
      expect(screen.getByText("OXF-M")).toBeInTheDocument();
    });

    const exportBtn = screen.getByRole("button", { name: "Xuất CSV tồn kho" });
    expect(exportBtn).toBeInTheDocument();
    expect(exportBtn).not.toBeDisabled();
  });
});
