import { Icon } from "@/components/common/Icon";
import { Badge, Button } from "@/components/ui";
import { AI_APPROVAL_TOOL_TITLES } from "../constants/ai-assistant.constants";
import type { AiPendingApproval } from "../types/ai-chat.types";

export interface AiApprovalCardProps {
  approval: AiPendingApproval;
  disabled?: boolean;
  onDecision: (action: "approve" | "reject") => void;
}

export function AiApprovalCard({
  approval,
  disabled = false,
  onDecision,
}: AiApprovalCardProps) {
  const isActionable = approval.status === "pending" && !disabled;
  const label = AI_APPROVAL_TOOL_TITLES[approval.toolName] ?? approval.toolName;

  return (
    <div className="mt-2.5 rounded-lg border border-[var(--line)] bg-[var(--bg)] p-3 space-y-2.5 text-xs">
      <div className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--line)]">
        <div className="flex items-center gap-1.5 font-semibold text-[var(--fg)] min-w-0">
          <Icon
            name="alert-triangle"
            size={15}
            className="text-[var(--warn)] shrink-0"
          />
          <span className="truncate">{label}</span>
        </div>
        <Badge
          tone={
            approval.status === "approved"
              ? "ok"
              : approval.status === "rejected"
                ? "bad"
                : "warn"
          }
        >
          {approval.status === "approved"
            ? "Đã xác nhận"
            : approval.status === "rejected"
              ? "Đã từ chối"
              : "Chờ xác nhận"}
        </Badge>
      </div>

      <p className="text-[var(--fg)] leading-relaxed">{approval.summary}</p>

      {approval.preview && approval.preview !== approval.summary && (
        <div className="rounded-md bg-[var(--surface)] border border-[var(--line)] p-2 font-mono text-[11px] text-[var(--fg)] whitespace-pre-wrap break-words">
          {approval.preview}
        </div>
      )}

      {approval.status === "pending" && (
        <div className="flex items-center gap-2 pt-1">
          <Button
            variant="danger"
            size="sm"
            disabled={!isActionable}
            onClick={() => onDecision("approve")}
            className="flex-1"
          >
            <Icon name="check" size={14} />
            Xác nhận thực thi
          </Button>
          <Button
            variant="secondary"
            size="sm"
            disabled={!isActionable}
            onClick={() => onDecision("reject")}
            className="flex-1"
          >
            <Icon name="x" size={14} />
            Từ chối
          </Button>
        </div>
      )}
    </div>
  );
}
