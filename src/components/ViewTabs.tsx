import { cn } from "../lib/cn";
import type { DateView } from "../types";

interface Props {
  value: DateView;
  onChange: (v: DateView) => void;
  counts: Partial<Record<DateView, number>>;
}

const TABS: { value: DateView; label: string }[] = [
  { value: "today", label: "Сегодня" },
  { value: "tomorrow", label: "Завтра" },
  { value: "week", label: "Неделя" },
  { value: "overdue", label: "Просрочено" },
  { value: "no-date", label: "Без даты" },
  { value: "all", label: "Все даты" },
];

export function ViewTabs({ value, onChange, counts }: Props) {
  return (
    <div
      role="tablist"
      aria-label="Период"
      className="scrollbar-none flex gap-2 overflow-x-auto px-5 pb-3"
    >
      {TABS.map((tab) => {
        const active = value === tab.value;
        const count = counts[tab.value];
        return (
          <button
            key={tab.value}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.value)}
            className={cn(
              "flex-shrink-0 whitespace-nowrap rounded-full border px-3 py-1.5 text-[12px] font-bold transition",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
              active
                ? "border-accent bg-accent text-white"
                : "border-border bg-accent-soft text-accent hover:bg-accent/15",
            )}
          >
            {tab.label}
            {count !== undefined && count > 0 && (
              <span className={cn("ml-1 text-[10px]", active ? "opacity-80" : "opacity-65")}>
                {count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
