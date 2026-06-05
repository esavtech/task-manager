import { memo, type MouseEvent } from "react";
import { CARD_COLORS } from "../constants";
import { formatHumanDate, isOverdue } from "../lib/date";
import { hasRecurrence } from "../lib/recurrence";
import { formatReminderTime } from "../lib/reminders";
import { subtaskProgress } from "../lib/task";
import { cn } from "../lib/cn";
import { CheckIcon, ChevronRightIcon, PaperclipIcon } from "./Icon";
import type { Task, TaskPriority } from "../types";

interface Props {
  task: Task;
  isDark: boolean;
  onToggle: (id: string) => void;
  onOpen: (task: Task) => void;
  isDragging?: boolean;
}

const PRIORITY_RING: Record<TaskPriority, string> = {
  none: "",
  low: "ring-success/40",
  medium: "ring-accent/50",
  high: "ring-danger/60",
};

function TaskCardComponent({ task, isDark, onToggle, onOpen, isDragging }: Props) {
  const bg = isDark ? CARD_COLORS[task.color]?.dark : CARD_COLORS[task.color]?.light;
  const overdue = !task.done && isOverdue(task.date);
  const { done: subDone, total: subTotal } = subtaskProgress(task.subtasks);
  const hasReminder =
    task.reminder?.enabled && task.reminder.at > Date.now() && !task.done;

  const handleToggle = (e: MouseEvent) => {
    e.stopPropagation();
    onToggle(task.id);
  };

  return (
    <article
      role="button"
      tabIndex={0}
      aria-label={`Открыть задачу: ${task.title}`}
      onClick={() => onOpen(task)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen(task);
        }
      }}
      className={cn(
        "card-tap group cursor-grab rounded-2xl border border-border px-4 py-3 backdrop-blur transition active:cursor-grabbing",
        "shadow-[0_3px_16px_rgba(100,80,140,0.06)] dark:shadow-[0_3px_16px_rgba(0,0,0,0.28)]",
        "hover:border-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
        task.done && "opacity-60",
        task.priority !== "none" && `ring-1 ${PRIORITY_RING[task.priority]}`,
        isDragging && "scale-[0.98] opacity-70",
      )}
      style={{ background: bg }}
    >
      <div className="flex items-start gap-3">
        <button
          type="button"
          onClick={handleToggle}
          aria-label={task.done ? "Вернуть в работу" : "Отметить выполненной"}
          aria-pressed={task.done}
          className={cn(
            "mt-0.5 grid h-[22px] w-[22px] flex-shrink-0 place-items-center rounded-md border-2 transition",
            task.done ? "border-success bg-success" : "border-border hover:border-accent",
          )}
        >
          {task.done && <CheckIcon size={12} className="text-white" />}
        </button>

        <div className="min-w-0 flex-1">
          <h3
            className={cn(
              "truncate text-[15px] font-bold leading-snug",
              task.done ? "text-text-sub line-through" : "text-text",
            )}
          >
            {task.title}
          </h3>

          {task.desc && (
            <p className="mt-0.5 truncate text-xs text-text-sub">{task.desc}</p>
          )}

          {subTotal > 0 && (
            <div className="mt-1.5 flex items-center gap-2">
              <div className="h-1 flex-1 max-w-[120px] overflow-hidden rounded-full bg-border">
                <div
                  className="h-full rounded-full bg-success transition-all"
                  style={{ width: `${(subDone / subTotal) * 100}%` }}
                />
              </div>
              <span className="text-[10px] font-bold text-text-sub">
                {subDone}/{subTotal}
              </span>
            </div>
          )}

          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <span className="rounded-md bg-accent-soft px-2 py-0.5 text-[11px] font-bold text-accent">
              #{task.project}
            </span>

            {task.date && (
              <span
                className={cn(
                  "rounded-md px-2 py-0.5 text-[11px] font-bold",
                  overdue
                    ? "bg-danger/10 text-danger"
                    : "bg-accent-soft text-text-sub",
                )}
              >
                {formatHumanDate(task.date)}
              </span>
            )}

            {hasRecurrence(task.recurrence) && (
              <span className="text-[11px]" title="Повторяется">
                🔁
              </span>
            )}

            {hasReminder && task.reminder && (
              <span
                className="rounded-md bg-accent-soft px-1.5 py-0.5 text-[10px] font-bold text-accent"
                title="Напоминание"
              >
                🔔 {formatReminderTime(task.reminder.at).split(" ").pop()}
              </span>
            )}

            {task.files.length > 0 && (
              <span className="inline-flex items-center gap-0.5 text-[11px] text-text-sub">
                <PaperclipIcon size={11} />
                {task.files.length}
              </span>
            )}
          </div>
        </div>

        <ChevronRightIcon
          size={16}
          className="mt-1 text-text-sub/40 transition group-hover:text-accent"
        />
      </div>
    </article>
  );
}

export const TaskCard = memo(TaskCardComponent);
