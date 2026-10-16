import { useQuery } from "@tanstack/react-query";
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
  return useQuery<Voucher[]>({
    queryKey: queryKeys.vouchers.list(filters),
    queryFn: () => voucherService.getVouchers(filters),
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
  return useQuery<Voucher[], Error, Record<string, number>>({
    queryKey: queryKeys.vouchers.counts(),
    queryFn: () => voucherService.getVouchers(),
    select: (vouchers) => ({
      "": vouchers.length,
      ACTIVE: vouchers.filter((v) => v.status === "ACTIVE").length,
      UPCOMING: vouchers.filter((v) => v.status === "UPCOMING").length,
      EXPIRED: vouchers.filter((v) => v.status === "EXPIRED").length,
      DISABLED: vouchers.filter((v) => v.status === "DISABLED").length,
    }),
  });
}
