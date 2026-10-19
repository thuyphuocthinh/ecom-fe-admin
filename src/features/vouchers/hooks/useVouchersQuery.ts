import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { PagedList } from "@/libs/api";
import { queryKeys } from "@/constants/queryKeys";
import { voucherService } from "../services/voucher.service";
import type {
  Voucher,
  VoucherFilterParams,
  VoucherKpiSummary,
} from "../types/voucher.types";

/**
 * Hook to retrieve vouchers matching the specified filters.
 */
export function useVouchersQuery(filters: VoucherFilterParams = {}) {
  return useQuery<PagedList<Voucher>>({
    queryKey: queryKeys.vouchers.list(filters),
    queryFn: () => voucherService.getVouchers(filters),
    placeholderData: keepPreviousData,
  });
}

/**
 * Hook to retrieve voucher KPI summary cards data.
 */
export function useVoucherKpisQuery() {
  return useQuery<VoucherKpiSummary>({
    queryKey: queryKeys.vouchers.kpis(),
    queryFn: () => voucherService.getVoucherKpis(),
  });
}

/**
 * Hook to retrieve voucher status counts for filter tabs.
 */
export function useVoucherCountsQuery() {
  return useQuery<Record<string, number>>({
    queryKey: queryKeys.vouchers.counts(),
    queryFn: () => voucherService.getStatusCounts(),
  });
}
