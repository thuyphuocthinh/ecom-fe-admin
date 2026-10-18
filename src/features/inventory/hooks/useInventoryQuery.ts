import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/constants/queryKeys";
import { inventoryService } from "../services/inventory.service";
import type {
  InventoryFilterParams,
  InventoryItem,
  InventoryStats,
} from "../types/inventory.types";

export function useInventoryQuery(filters: InventoryFilterParams = {}) {
  return useQuery<InventoryItem[], Error>({
    queryKey: queryKeys.inventory.list(filters),
    queryFn: () => inventoryService.getInventory(filters),
  });
}

export function useInventoryStatsQuery() {
  return useQuery<InventoryStats, Error>({
    queryKey: queryKeys.inventory.stats(),
    queryFn: () => inventoryService.getInventoryStats(),
  });
}
