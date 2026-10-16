import { useQuery } from "@tanstack/react-query";
import { inventoryService } from "../services/inventory.service";
import type {
  InventoryFilterParams,
  InventoryItem,
  InventoryStats,
} from "../types/inventory.types";

export const inventoryKeys = {
  all: ["inventory"] as const,
  lists: () => [...inventoryKeys.all, "list"] as const,
  list: (filters: InventoryFilterParams) =>
    [...inventoryKeys.lists(), filters] as const,
  stats: () => [...inventoryKeys.all, "stats"] as const,
};

export function useInventoryQuery(filters: InventoryFilterParams = {}) {
  return useQuery<InventoryItem[], Error>({
    queryKey: inventoryKeys.list(filters),
    queryFn: () => inventoryService.getInventory(filters),
  });
}

export function useInventoryStatsQuery() {
  return useQuery<InventoryStats, Error>({
    queryKey: inventoryKeys.stats(),
    queryFn: () => inventoryService.getInventoryStats(),
  });
}
