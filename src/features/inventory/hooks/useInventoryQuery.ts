import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { PagedList } from "@/libs/api";
import { queryKeys } from "@/constants/queryKeys";
import { inventoryService } from "../services/inventory.service";
import type {
  InventoryFilterParams,
  InventoryItem,
  InventoryStats,
} from "../types/inventory.types";

export function useInventoryQuery(filters: InventoryFilterParams = {}) {
  return useQuery<PagedList<InventoryItem>, Error>({
    queryKey: queryKeys.inventory.list(filters),
    queryFn: () => inventoryService.getInventory(filters),
    placeholderData: keepPreviousData,
  });
}

export function useInventoryStatsQuery() {
  return useQuery<InventoryStats, Error>({
    queryKey: queryKeys.inventory.stats(),
    queryFn: () => inventoryService.getInventoryStats(),
  });
}
