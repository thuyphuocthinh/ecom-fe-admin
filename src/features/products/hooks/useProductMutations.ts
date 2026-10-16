import { useMutation, useQueryClient } from "@tanstack/react-query";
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

  const setStatusMutation = useMutation({
    mutationFn: ({ ids, status }: { ids: string[]; status: ProductStatus }) =>
      Promise.resolve(productService.setProductStatus(ids, status)),
    onSuccess: invalidate,
  });

  const createProductMutation = useMutation({
    mutationFn: (data: ProductFormData) =>
      Promise.resolve(productService.createProduct(data)),
    onSuccess: invalidate,
  });

  const updateProductMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<ProductFormData> }) =>
      Promise.resolve(productService.updateProduct(id, data)),
    onSuccess: invalidate,
  });

  const addSkuMutation = useMutation({
    mutationFn: ({ productId, data }: { productId: string; data: SkuFormData }) =>
      Promise.resolve(productService.addSku(productId, data)),
    onSuccess: invalidate,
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
    }) => Promise.resolve(productService.updateSkuPrice(productId, skuId, price)),
    onSuccess: invalidate,
  });

  const deleteSkuMutation = useMutation({
    mutationFn: ({ productId, skuId }: { productId: string; skuId: string }) =>
      Promise.resolve(productService.deleteSku(productId, skuId)),
    onSuccess: invalidate,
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
