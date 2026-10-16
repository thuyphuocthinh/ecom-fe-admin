import { useQuery } from "@tanstack/react-query";
import { voucherService } from "../services/voucher.service";
import type { Voucher, VoucherFilterParams, VoucherKpiSummary } from "../types/voucher.types";

export const VOUCHERS_QUERY_KEY = ["admin", "vouchers"] as const;
export const VOUCHER_KPIS_QUERY_KEY = ["admin", "vouchers", "kpis"] as const;

export function useVouchersQuery(filters: VoucherFilterParams = {}) {
  return useQuery<Voucher[]>({
    queryKey: [...VOUCHERS_QUERY_KEY, filters],
    queryFn: () => voucherService.getVouchers(filters),
  });
}

export function useVoucherKpisQuery() {
  return useQuery<VoucherKpiSummary>({
    queryKey: VOUCHER_KPIS_QUERY_KEY,
    queryFn: () => voucherService.getVoucherKpis(),
  });
}

export function useVoucherCountsQuery() {
  return useQuery<Voucher[], Error, Record<string, number>>({
    queryKey: VOUCHERS_QUERY_KEY,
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
