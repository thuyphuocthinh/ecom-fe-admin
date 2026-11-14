import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { queryKeys } from "@/constants/queryKeys";
import { inventoryService } from "@/features/inventory/services/inventory.service";
import { productService } from "../services/product.service";
import type {
  ProductStatus,
  ProductFormData,
  SkuFormData,
  SkuPriceChange,
} from "../types/product.types";

const STATUS_VERB_MAP: Record<ProductStatus, string> = {
  PUBLISHED: "đã đăng bán",
  DRAFT: "đã gỡ bán",
  ARCHIVED: "đã lưu trữ",
};

export function useProductMutations() {
  const queryClient = useQueryClient();

  const invalidateProducts = () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.products.all });
  };

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.products.all });
    queryClient.invalidateQueries({ queryKey: queryKeys.inventory.all });
  };

  const createProductMutation = useMutation({
    mutationFn: async (data: ProductFormData) => {
      const product = await productService.createProduct(data);
      let stockSet = true;
      const firstSku = product.skus[0];
      if (firstSku && data.totalStock && data.totalStock > 0) {
        try {
          await inventoryService.adjustStock(firstSku.id, data.totalStock);
        } catch {
          stockSet = false;
        }
      }
      return { product, stockSet };
    },
    onSuccess: ({ product, stockSet }) => {
      toast.success(`Đã tạo "${product.name}"`);
      if (!stockSet) {
        toast.warning(
          "Chưa đặt được tồn kho cho biến thể đầu tiên. Hãy đặt ở trang Kho hàng."
        );
      }
    },
    onSettled: () => {
      invalidateAll();
    },
  });

  const updateProductMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<ProductFormData> }) =>
      productService.updateProduct(id, data),
    onSuccess: (product) => {
      toast.success(`Đã lưu "${product.name}"`);
    },
    onSettled: () => {
      invalidateProducts();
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
      const verb = STATUS_VERB_MAP[status] ?? "đã cập nhật";

      if (res.updatedCount > 0) {
        toast.success(
          `${res.updatedCount} sản phẩm ${verb}${
            res.blockedCount > 0
              ? `. ${res.blockedCount} sản phẩm chưa đủ điều kiện nên chưa thể cập nhật`
              : ""
          }`
        );
      }
    },
    onSettled: () => {
      invalidateProducts();
    },
  });

  const addSkuMutation = useMutation({
    mutationFn: ({ productId, data }: { productId: string; data: SkuFormData }) =>
      productService.addSku(productId, data),
    onSuccess: (sku) => {
      toast.success(`Đã thêm biến thể SKU "${sku.skuCode}"`);
    },
    onSettled: () => {
      invalidateAll();
    },
  });

  const updateSkuPriceMutation = useMutation({
    mutationFn: ({
      productId,
      skuId,
      change,
    }: {
      productId: string;
      skuId: string;
      change: SkuPriceChange;
    }) => productService.updateSkuPrice(productId, skuId, change),
    onSuccess: () => {
      toast.success("Đã cập nhật giá biến thể SKU");
    },
    onSettled: () => {
      invalidateProducts();
    },
  });

  const updateSkuImageMutation = useMutation({
    mutationFn: ({
      productId,
      skuId,
      imageUrl,
    }: {
      productId: string;
      skuId: string;
      imageUrl: string | null;
    }) => productService.updateSkuImage(productId, skuId, imageUrl),
    onSuccess: () => {
      toast.success("Đã cập nhật ảnh biến thể SKU");
    },
    onSettled: () => {
      invalidateProducts();
    },
  });

  const deleteSkuMutation = useMutation({
    mutationFn: ({ productId, skuId }: { productId: string; skuId: string }) =>
      productService.deleteSku(productId, skuId),
    onSuccess: () => {
      toast.success("Đã xóa biến thể SKU");
    },
    onSettled: () => {
      invalidateAll();
    },
  });

  return {
    setStatus: setStatusMutation.mutateAsync,
    createProduct: createProductMutation.mutateAsync,
    updateProduct: updateProductMutation.mutateAsync,
    addSku: addSkuMutation.mutateAsync,
    updateSkuPrice: updateSkuPriceMutation.mutateAsync,
    updateSkuImage: updateSkuImageMutation.mutateAsync,
    deleteSku: deleteSkuMutation.mutateAsync,
    isPending:
      setStatusMutation.isPending ||
      createProductMutation.isPending ||
      updateProductMutation.isPending ||
      addSkuMutation.isPending ||
      updateSkuPriceMutation.isPending ||
      updateSkuImageMutation.isPending ||
      deleteSkuMutation.isPending,
  };
}

export function useUploadProductImageMutation() {
  return useMutation({
    mutationFn: (file: File) => productService.uploadImage(file),
  });
}

export function useUploadProductImagesMutation() {
  return useMutation({
    mutationFn: (files: File[]) => productService.uploadImages(files),
  });
}
