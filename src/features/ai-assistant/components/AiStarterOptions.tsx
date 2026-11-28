import { Icon } from "@/components/common/Icon";
import { Button } from "@/components/ui";
import {
  OPS_DOMAIN_MAP,
  type OpsDomain,
} from "../constants/ai-assistant.constants";

export interface AiStarterOptionsProps {
  domain: OpsDomain;
  onSelect: (prompt: string) => void;
}

export function AiStarterOptions({ domain, onSelect }: AiStarterOptionsProps) {
  const starters = OPS_DOMAIN_MAP[domain].starters;

  return (
    <div className="pt-1 space-y-1.5">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)] px-0.5">
        Gợi ý nhanh
      </p>
      <div className="grid grid-cols-1 gap-1.5">
        {starters.map((opt) => (
          <Button
            key={opt.label}
            variant="secondary"
            size="sm"
            shape="control"
            align="between"
            wrap
            onClick={() => onSelect(opt.label)}
            className="w-full h-auto px-3 py-2 text-left border-[var(--line)] hover:border-[var(--accent)] hover:bg-[var(--accent-soft)]"
          >
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] font-medium text-[var(--fg)]">
                {opt.label}
              </span>
              <span className="block text-[11px] font-normal text-[var(--muted)] truncate mt-0.5">
                {opt.description}
              </span>
            </span>
            <Icon
              name="chevron-right"
              size={14}
              className="text-[var(--muted)] shrink-0"
            />
          </Button>
        ))}
      </div>
    </div>
  );
}
