import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/constants/queryKeys";
import {
  dashboardService,
  type DashboardData,
} from "../services/dashboard.service";

/**
 * The dashboard numbers for the last `rangeDays` days, always from the backend: there is no
 * stand-in data, so a screen with no answer yet shows that it is loading (or that it failed),
 * never invented figures. The old range stays on screen while a new one loads.
 */
export function useDashboardQuery(rangeDays: 7 | 14 | 30 = 7) {
  return useQuery<DashboardData>({
    queryKey: queryKeys.dashboard.stats(rangeDays),
    queryFn: () => dashboardService.getDashboardData(rangeDays),
    placeholderData: keepPreviousData,
  });
}
