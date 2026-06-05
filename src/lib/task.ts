import type { Recurrence, Subtask, Task, TaskPriority } from "../types";

export const DEFAULT_RECURRENCE: Recurrence = { freq: "none" };

export function createDefaultTaskFields(sortOrder: number): Pick<
  Task,
  "subtasks" | "recurrence" | "reminder" | "priority" | "sortOrder"
> {
  return {
    subtasks: [],
    recurrence: DEFAULT_RECURRENCE,
    reminder: null,
    priority: "none",
    sortOrder,
  };
}

export function normalizeTask(raw: Partial<Task> & Pick<Task, "id" | "title">, sortOrder: number): Task {
  const now = Date.now();
  return {
    id: raw.id,
    title: raw.title,
    project: raw.project ?? "Личное",
    date: raw.date ?? "",
    done: raw.done ?? false,
    color: (raw.color ?? 0) as Task["color"],
    desc: raw.desc ?? "",
    files: raw.files ?? [],
    subtasks: raw.subtasks ?? [],
    recurrence: raw.recurrence?.freq ? raw.recurrence : DEFAULT_RECURRENCE,
    reminder: raw.reminder ?? null,
    priority: (raw.priority ?? "none") as TaskPriority,
    sortOrder: raw.sortOrder ?? sortOrder,
    createdAt: raw.createdAt ?? now,
    updatedAt: raw.updatedAt ?? now,
  };
}

export function subtaskProgress(subtasks: Subtask[]): { done: number; total: number } {
  const total = subtasks.length;
  const done = subtasks.filter((s) => s.done).length;
  return { done, total };
}

export function allSubtasksDone(subtasks: Subtask[]): boolean {
  return subtasks.length > 0 && subtasks.every((s) => s.done);
}
