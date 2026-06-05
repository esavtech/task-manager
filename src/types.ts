export type CardColorIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export type ISODateString = string;

export type TaskPriority = "none" | "low" | "medium" | "high";

export type RecurrenceFreq = "none" | "daily" | "weekdays" | "weekly" | "monthly";

export type DateView = "all" | "today" | "tomorrow" | "week" | "no-date" | "overdue";

export interface Subtask {
  id: string;
  title: string;
  done: boolean;
}

export interface Recurrence {
  freq: RecurrenceFreq;
}

export interface TaskReminder {
  /** Unix ms — дата + время напоминания */
  at: number;
  enabled: boolean;
}

export interface TaskFile {
  id: string;
  name: string;
  size: number;
  type: string;
  addedAt: number;
}

export interface Task {
  id: string;
  title: string;
  project: string;
  date: ISODateString;
  done: boolean;
  color: CardColorIndex;
  desc: string;
  files: TaskFile[];
  subtasks: Subtask[];
  recurrence: Recurrence;
  reminder: TaskReminder | null;
  priority: TaskPriority;
  sortOrder: number;
  createdAt: number;
  updatedAt: number;
}

export type TaskFilter = "active" | "all";

export type ThemePreference = "light" | "dark" | "system";

export interface PersistedState {
  version: number;
  tasks: Task[];
  projects: string[];
}

export interface CardColor {
  name: string;
  light: string;
  dark: string;
}
