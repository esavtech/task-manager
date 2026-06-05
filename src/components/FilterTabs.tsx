import { cn } from "../lib/cn";
import type { TaskFilter } from "../types";

interface Props {
  value: TaskFilter;
  onChange: (v: TaskFilter) => void;
}

const TABS: { value: TaskFilter; label: string }[] = [
  { value: "active", label: "В работе" },
  { value: "all", label: "Все" },
];

export function FilterTabs({ value, onChange }: Props) {
  return (
    <div role="tablist" aria-label="Фильтр задач" className="flex gap-1 px-5 pb-3">
      {TABS.map((tab) => {
        const active = value === tab.value;
        return (
          <button
            key={tab.value}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.value)}
            className={cn(
              "flex-1 rounded-xl border px-0 py-1.5 text-[13px] font-bold transition",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
              active
                ? "border-accent bg-accent-soft text-accent"
                : "border-transparent text-text-sub hover:text-text",
            )}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
