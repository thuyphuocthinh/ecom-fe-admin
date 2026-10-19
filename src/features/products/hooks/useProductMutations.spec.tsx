import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { toast } from "sonner";
import { inventoryService } from "@/features/inventory/services/inventory.service";
import { productService } from "../services/product.service";
import { useProductMutations } from "./useProductMutations";
import type { Product } from "../types/product.types";

const CREATED: Product = {
  id: "prod-1",
  name: "Áo polo",
  categoryId: "cat-1",
  status: "DRAFT",
  createdAt: "2026-10-10T08:30:00.000Z",
  skus: [{ id: "sku-1", skuCode: "POLO-1", price: 280000, attributes: {} }],
};

function setup() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return renderHook(() => useProductMutations(), { wrapper });
}

const FORM = { name: "Áo polo", categoryId: "cat-1", skuCode: "POLO-1", price: 280000 };

describe("useProductMutations: createProduct", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(productService, "createProduct").mockResolvedValue(CREATED);
    vi.spyOn(toast, "success").mockImplementation(() => 1);
    vi.spyOn(toast, "warning").mockImplementation(() => 1);
  });

  it("sets the initial stock of the first SKU in the inventory once the product exists", async () => {
    const adjust = vi.spyOn(inventoryService, "adjustStock").mockResolvedValue({} as never);
    const { result } = setup();

    await act(async () => {
      await result.current.createProduct({ ...FORM, totalStock: 25 });
    });

    expect(adjust).toHaveBeenCalledWith("sku-1", 25);
    expect(toast.warning).not.toHaveBeenCalled();
  });

  it("does not touch the inventory when no stock was entered", async () => {
    const adjust = vi.spyOn(inventoryService, "adjustStock").mockResolvedValue({} as never);
    const { result } = setup();

    await act(async () => {
      await result.current.createProduct({ ...FORM, totalStock: 0 });
      await result.current.createProduct({ ...FORM });
    });

    expect(adjust).not.toHaveBeenCalled();
  });

  it("keeps the product and warns when the stock could not be set", async () => {
    vi.spyOn(inventoryService, "adjustStock").mockRejectedValue(new Error("redis down"));
    const { result } = setup();

    await act(async () => {
      await result.current.createProduct({ ...FORM, totalStock: 10 });
    });

    expect(toast.success).toHaveBeenCalledWith('Đã tạo "Áo polo"');
    expect(toast.warning).toHaveBeenCalledWith(expect.stringContaining("trang Kho hàng"));
  });
});
