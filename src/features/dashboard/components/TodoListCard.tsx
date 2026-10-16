import { Link } from "react-router";
import { Icon, type IconName } from "@/components/common/Icon";
import type { TodoItem } from "../services/dashboard.service";

export interface TodoListCardProps {
  items: TodoItem[];
}

export function TodoListCard({ items }: TodoListCardProps) {
  return (
    <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[var(--fg)] p-4 flex flex-col justify-between space-y-3">
      <div>
        <h2 className="text-sm font-semibold text-[var(--fg)]">Việc cần xử lý ngay</h2>
        <p className="text-xs text-[var(--muted)]">Các tác vụ vận hành đang chờ can thiệp</p>
      </div>

      <div className="space-y-2">
        {items.map((item) => {
          const iconName: IconName =
            item.tone === "warn"
              ? "alert-triangle"
              : item.tone === "bad"
              ? "alert-circle"
              : "info";

          const toneClass =
            item.tone === "warn"
              ? "bg-[var(--warn-bg)] text-[var(--warn)]"
              : item.tone === "bad"
              ? "bg-[var(--bad-bg)] text-[var(--bad)]"
              : "bg-[var(--info-bg)] text-[var(--info)]";

          return (
            <Link
              key={item.id}
              to={item.path}
              className="flex items-center justify-between p-2.5 rounded-lg border border-[var(--line)] bg-[var(--subtle)] hover:bg-[var(--surface)] hover:border-[var(--line-strong)] text-xs transition-colors group"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className={`w-6 h-6 rounded-md grid place-items-center shrink-0 ${toneClass}`}>
                  <Icon name={iconName} className="w-3.5 h-3.5" />
                </span>
                <span className="font-medium text-[var(--fg)] truncate">{item.title}</span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className={`px-1.5 py-0.5 rounded-full font-bold text-[11px] ${toneClass}`}>
                  {item.count}
                </span>
                <Icon name="arrow-right" className="w-3.5 h-3.5 text-[var(--muted)] group-hover:translate-x-0.5 transition-transform" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
