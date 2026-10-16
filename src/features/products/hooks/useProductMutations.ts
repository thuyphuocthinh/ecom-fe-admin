import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { queryKeys } from "@/constants/queryKeys";
import { productService } from "../services/product.service";
import type {
  ProductStatus,
  ProductFormData,
  SkuFormData,
} from "../types/product.types";

export function useProductMutations() {
  const queryClient = useQueryClient();

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.products.all });
  };

  const createProductMutation = useMutation({
    mutationFn: (data: ProductFormData) => productService.createProduct(data),
    onSuccess: (product) => {
      invalidate();
      toast.success(`Đã tạo "${product.name}"`);
    },
  });

  const updateProductMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<ProductFormData> }) =>
      productService.updateProduct(id, data),
    onSuccess: (product) => {
      invalidate();
      toast.success(`Đã lưu "${product.name}"`);
    },
  });

  const setStatusMutation = useMutation({
    mutationFn: async ({ ids, status }: { ids: string[]; status: ProductStatus }) => {
      let updatedCount = 0;
      let blockedCount = 0;

      for (const id of ids) {
        try {
          if (status === "PUBLISHED") {
            await productService.publishProduct(id);
          } else {
            await productService.unpublishProduct(id);
          }
          updatedCount++;
        } catch {
          blockedCount++;
        }
      }

      return { updatedCount, blockedCount };
    },
    onSuccess: (res, { status }) => {
      invalidate();
      const verb =
        status === "PUBLISHED"
          ? "đã đăng bán"
          : status === "DRAFT"
          ? "đã gỡ bán"
          : "đã lưu trữ";

      if (res.updatedCount > 0) {
        toast.success(
          `${res.updatedCount} sản phẩm ${verb}${
            res.blockedCount > 0
              ? `. ${res.blockedCount} sản phẩm chưa đủ điều kiện nên chưa thể cập nhật`
              : ""
          }`
        );
      } else if (res.blockedCount > 0) {
        toast.error("Không thể cập nhật trạng thái các sản phẩm đã chọn.");
      }
    },
  });

  const addSkuMutation = useMutation({
    mutationFn: ({ productId, data }: { productId: string; data: SkuFormData }) =>
      productService.addSku(productId, data),
    onSuccess: (sku) => {
      invalidate();
      toast.success(`Đã thêm biến thể SKU "${sku.skuCode}"`);
    },
  });

  const updateSkuPriceMutation = useMutation({
    mutationFn: ({
      productId,
      skuId,
      price,
    }: {
      productId: string;
      skuId: string;
      price: number;
    }) => productService.updateSkuPrice(productId, skuId, price),
    onSuccess: () => {
      invalidate();
      toast.success("Đã cập nhật giá biến thể SKU");
    },
  });

  const deleteSkuMutation = useMutation({
    mutationFn: ({ productId, skuId }: { productId: string; skuId: string }) =>
      productService.deleteSku(productId, skuId),
    onSuccess: () => {
      invalidate();
      toast.success("Đã xóa biến thể SKU");
    },
  });

  return {
    setStatus: setStatusMutation.mutateAsync,
    createProduct: createProductMutation.mutateAsync,
    updateProduct: updateProductMutation.mutateAsync,
    addSku: addSkuMutation.mutateAsync,
    updateSkuPrice: updateSkuPriceMutation.mutateAsync,
    deleteSku: deleteSkuMutation.mutateAsync,
    isPending:
      setStatusMutation.isPending ||
      createProductMutation.isPending ||
      updateProductMutation.isPending ||
      addSkuMutation.isPending ||
      updateSkuPriceMutation.isPending ||
      deleteSkuMutation.isPending,
  };
}
