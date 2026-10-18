import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/constants/queryKeys";
import {
  dashboardService,
  getDashboardData,
  type DashboardData,
} from "../services/dashboard.service";

export function useDashboardQuery(rangeDays: 7 | 14 | 30 = 7) {
  return useQuery<DashboardData>({
    queryKey: queryKeys.dashboard.stats(rangeDays),
    queryFn: () => dashboardService.getDashboardData(rangeDays),
    initialData: () => getDashboardData(rangeDays),
  });
}
