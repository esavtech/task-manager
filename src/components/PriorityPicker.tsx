import { PRIORITY_LABELS } from "../constants";
import { Chip } from "./Chip";
import { cn } from "../lib/cn";
import type { TaskPriority } from "../types";

const PRIORITIES: TaskPriority[] = ["none", "low", "medium", "high"];

const DOT: Record<TaskPriority, string> = {
  none: "bg-text-sub/30",
  low: "bg-success",
  medium: "bg-accent",
  high: "bg-danger",
};

interface Props {
  value: TaskPriority;
  onChange: (p: TaskPriority) => void;
}

export function PriorityPicker({ value, onChange }: Props) {
  return (
    <div role="radiogroup" aria-label="Приоритет" className="flex flex-wrap gap-2">
      {PRIORITIES.map((p) => (
        <Chip key={p} active={value === p} onClick={() => onChange(p)}>
          <span className="inline-flex items-center gap-1.5">
            {p !== "none" && <span className={cn("h-2 w-2 rounded-full", DOT[p])} />}
            {PRIORITY_LABELS[p]}
          </span>
        </Chip>
      ))}
    </div>
  );
}
