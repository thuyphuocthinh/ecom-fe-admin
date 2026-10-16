import { Badge, type BadgeProps } from "@/components/ui";
import { VOUCHER_STATUS_LABELS, type VoucherStatus } from "../types/voucher.types";

export interface VoucherStatusBadgeProps {
  status: VoucherStatus;
  className?: string;
}

export function VoucherStatusBadge({ status, className }: VoucherStatusBadgeProps) {
  let tone: BadgeProps["tone"] = "neutral";

  switch (status) {
    case "ACTIVE":
      tone = "ok";
      break;
    case "UPCOMING":
      tone = "info";
      break;
    case "EXPIRED":
      tone = "neutral";
      break;
    case "DISABLED":
      tone = "warn";
      break;
  }

  return (
    <Badge tone={tone} className={className}>
      {VOUCHER_STATUS_LABELS[status] || status}
    </Badge>
  );
}
