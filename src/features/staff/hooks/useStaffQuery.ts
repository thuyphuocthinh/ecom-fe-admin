import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { PagedList } from "@/libs/api";
import { queryKeys } from "@/constants/queryKeys";
import { staffService } from "../services/staff.service";
import type {
  StaffUser,
  StaffFilterParams,
  StaffDetail,
} from "../types/staff.types";

export function useStaffQuery(
  filters: StaffFilterParams = {},
  options?: { enabled?: boolean },
) {
  return useQuery<PagedList<StaffUser>>({
    queryKey: queryKeys.staff.list(filters),
    queryFn: () => staffService.getStaffList(filters),
    placeholderData: keepPreviousData,
    enabled: options?.enabled ?? true,
  });
}

export function useStaffCountsQuery() {
  return useQuery<Record<string, number>>({
    queryKey: queryKeys.staff.counts(),
    queryFn: () => staffService.getStatusCounts(),
  });
}

export function useStaffDetailQuery(id: string | null | undefined) {
  return useQuery<StaffDetail>({
    queryKey: queryKeys.staff.detail(id || ""),
    queryFn: () => staffService.getStaffDetail(id!),
    enabled: Boolean(id),
  });
}
