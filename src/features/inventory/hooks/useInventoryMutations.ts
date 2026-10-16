import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { inventoryService } from "../services/inventory.service";
import { inventoryKeys } from "./useInventoryQuery";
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
      queryClient.invalidateQueries({ queryKey: inventoryKeys.all });
      toast.success(`Đã cập nhật tồn kho ${data.skuCode} thành ${data.totalStock}`);
    },
  });
}
