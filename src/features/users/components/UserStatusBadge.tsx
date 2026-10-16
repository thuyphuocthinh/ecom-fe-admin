import { Badge, type BadgeTone } from "@/components/ui";
import type { UserStatus } from "../types/user.types";

export interface UserStatusConfig {
  tone: BadgeTone;
  label: string;
}

export const USER_STATUS_CONFIG: Record<UserStatus, UserStatusConfig> = {
  ACTIVE: {
    tone: "ok",
    label: "Hoạt động",
  },
  SUSPENDED: {
    tone: "bad",
    label: "Bị khóa",
  },
};

export interface UserStatusBadgeProps {
  status: UserStatus;
  className?: string;
}

export function UserStatusBadge({ status, className }: UserStatusBadgeProps) {
  const config = USER_STATUS_CONFIG[status] ?? {
    tone: "neutral" as BadgeTone,
    label: status,
  };

  return (
    <Badge tone={config.tone} className={className}>
      {config.label}
    </Badge>
  );
}
