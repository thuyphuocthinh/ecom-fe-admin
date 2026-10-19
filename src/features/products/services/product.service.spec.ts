import { describe, it, expect, vi, beforeEach } from "vitest";
import { api } from "@/libs/api";
import { productService, mapDtoToProduct, type ProductDto } from "./product.service";

const productDto = {
  id: "prod-1",
  categoryId: "cat-1",
  name: "Áo polo",
  status: "DRAFT",
  createdAt: "2026-10-10T08:30:00.000Z",
  skus: [
    {
      id: "sku-1",
      skuCode: "POLO-RED-M",
      price: 280000,
      compareAtPrice: 350000,
      attributes: { "Màu sắc": "Đỏ", "Kích cỡ": "M" },
    },
  ],
} as unknown as ProductDto;

describe("productService", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("maps a product, keeping each SKU's attributes (the backend sends no stock with a product)", () => {
    const product = mapDtoToProduct(productDto);

    expect(product.skus).toEqual([
      {
        id: "sku-1",
        skuCode: "POLO-RED-M",
        price: 280000,
        compareAtPrice: 350000,
        attributes: { "Màu sắc": "Đỏ", "Kích cỡ": "M" },
      },
    ]);
  });

  it("getProductPage: asks for the biggest page, passes the filters and the cursor, and reports the next page", async () => {
    const getSpy = vi.spyOn(api, "get").mockResolvedValueOnce({
      data: [productDto],
      meta: { hasMore: true, nextCursor: "cursor-2" },
      replayed: false,
    } as never);

    const page = await productService.getProductPage(
      { status: "DRAFT", categoryId: "cat-1", query: "polo" },
      "cursor-1",
    );

    expect(getSpy).toHaveBeenCalledWith("/admin/catalog/products", {
      query: {
        limit: 50,
        cursor: "cursor-1",
        status: "DRAFT",
        categoryId: "cat-1",
        search: "polo",
      },
    });
    expect(page.items).toHaveLength(1);
    expect(page.hasMore).toBe(true);
    expect(page.nextCursor).toBe("cursor-2");
  });

  it("getProductPage: the last page has no next cursor", async () => {
    vi.spyOn(api, "get").mockResolvedValueOnce({
      data: [productDto],
      meta: { hasMore: false, nextCursor: null },
      replayed: false,
    } as never);

    const page = await productService.getProductPage();

    expect(page.hasMore).toBe(false);
    expect(page.nextCursor).toBeNull();
  });

  it("getProductCounts: reads the counts the backend made, with ALL as the empty key", async () => {
    vi.spyOn(api, "get").mockResolvedValueOnce({
      data: { ALL: 36, PUBLISHED: 25, DRAFT: 8, ARCHIVED: 3 },
      replayed: false,
    } as never);

    expect(await productService.getProductCounts()).toEqual({
      "": 36,
      PUBLISHED: 25,
      DRAFT: 8,
      ARCHIVED: 3,
    });
  });

  it("createProduct: sends the first SKU with its attributes as { name: value }", async () => {
    const postSpy = vi.spyOn(api, "post").mockResolvedValueOnce({
      data: productDto,
      replayed: false,
    } as never);

    await productService.createProduct({
      name: "Áo polo",
      categoryId: "cat-1",
      skuCode: "polo-red-m",
      price: 280000,
      attributes: [
        { name: "Màu sắc", value: "Đỏ" },
        { name: "", value: "" },
      ],
    });

    const body = postSpy.mock.calls[0][1]?.body as {
      skus: { skuCode: string; attributes: Record<string, string> }[];
    };
    expect(body.skus[0]).toMatchObject({
      skuCode: "POLO-RED-M",
      attributes: { "Màu sắc": "Đỏ" },
    });
  });

  it("addSku: sends the attributes and the crossed-out price", async () => {
    const postSpy = vi.spyOn(api, "post").mockResolvedValueOnce({
      data: productDto.skus[0],
      replayed: false,
    } as never);

    const sku = await productService.addSku("prod-1", {
      skuCode: "polo-blue-m",
      price: 280000,
      compareAtPrice: 350000,
      attributes: [{ name: "Màu sắc", value: "Xanh" }],
    });

    expect(postSpy).toHaveBeenCalledWith(
      "/admin/catalog/products/{id}/skus",
      expect.objectContaining({
        params: { id: "prod-1" },
        body: expect.objectContaining({
          skuCode: "POLO-BLUE-M",
          compareAtPrice: 350000,
          attributes: { "Màu sắc": "Xanh" },
        }),
      }),
    );
    expect(sku.attributes).toEqual({ "Màu sắc": "Đỏ", "Kích cỡ": "M" });
  });

  it("updateSkuPrice: sends the price and sets, or removes (null), the crossed-out price", async () => {
    const patchSpy = vi.spyOn(api, "patch").mockResolvedValue({
      data: productDto.skus[0],
      replayed: false,
    } as never);

    await productService.updateSkuPrice("prod-1", "sku-1", { price: 300000, compareAtPrice: 400000 });
    await productService.updateSkuPrice("prod-1", "sku-1", { price: 300000, compareAtPrice: null });

    expect(patchSpy.mock.calls[0][1]?.body).toEqual({ price: 300000, compareAtPrice: 400000 });
    expect(patchSpy.mock.calls[1][1]?.body).toEqual({ price: 300000, compareAtPrice: null });
  });
});
