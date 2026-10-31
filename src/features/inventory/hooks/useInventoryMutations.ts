import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { queryKeys } from "@/constants/queryKeys";
import { inventoryService } from "../services/inventory.service";
import type { InventoryItem } from "../types/inventory.types";

interface AdjustStockVariables {
  skuId: string;
  totalStock: number;
}

export function useAdjustStockMutation() {
  const queryClient = useQueryClient();

  return useMutation<InventoryItem, Error, AdjustStockVariables>({
    mutationFn: ({ skuId, totalStock }) =>
      inventoryService.adjustStock(skuId, totalStock),
    onSuccess: (data) => {
      toast.success(`Đã cập nhật tồn kho ${data.skuCode} thành ${data.totalStock}`);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.inventory.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.products.all });
    },
  });
}
