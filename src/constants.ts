import { todayStr, tomorrowStr } from "./lib/date";
import { createDefaultTaskFields } from "./lib/task";
import type { CardColor, Task } from "./types";

export const STORAGE_KEY = "task-manager:v2";
export const STORAGE_VERSION = 2;
/** Legacy key for migration */
export const STORAGE_KEY_V1 = "task-manager:v1";

export const CARD_COLORS: readonly CardColor[] = [
  { name: "Default", light: "rgba(255,255,255,0.88)", dark: "rgba(36,34,40,0.88)" },
  { name: "Роза", light: "#fdeef2", dark: "#2e1a20" },
  { name: "Мята", light: "#eaf6f0", dark: "#162a20" },
  { name: "Лаванда", light: "#f0edf8", dark: "#221a30" },
  { name: "Персик", light: "#fdf2e9", dark: "#2e2010" },
  { name: "Небо", light: "#e8f3fb", dark: "#112030" },
  { name: "Лимон", light: "#fdf9e3", dark: "#282400" },
] as const;

export const DEFAULT_PROJECTS: readonly string[] = [
  "Личное",
  "Работа",
  "Здоровье",
  "Учёба",
  "Дом",
] as const;

const base = (i: number, extra: Partial<Task>): Omit<Task, "id" | "createdAt" | "updatedAt"> => ({
  title: "",
  project: "Личное",
  date: "",
  done: false,
  color: 0,
  desc: "",
  files: [],
  ...createDefaultTaskFields(i),
  ...extra,
});

export const SAMPLE_TASKS: Omit<Task, "id" | "createdAt" | "updatedAt">[] = [
  base(0, {
    title: "Позвонить врачу",
    project: "Здоровье",
    date: todayStr(),
    color: 0,
    subtasks: [
      { id: "s1", title: "Записаться на приём", done: false },
      { id: "s2", title: "Взять результаты анализов", done: false },
    ],
  }),
  base(1, {
    title: "Подготовить презентацию",
    project: "Работа",
    date: tomorrowStr(),
    color: 5,
    desc: "Показать Q2 результаты команде",
    priority: "high",
    recurrence: { freq: "weekly" },
  }),
  base(2, {
    title: "Купить продукты",
    project: "Дом",
    date: todayStr(),
    done: true,
    color: 2,
    subtasks: [
      { id: "s3", title: "Молоко", done: true },
      { id: "s4", title: "Овощи", done: true },
    ],
  }),
  base(3, {
    title: "Прочитать главу книги",
    project: "Учёба",
    date: tomorrowStr(),
    color: 3,
    recurrence: { freq: "daily" },
  }),
];

export const HOTKEYS = {
  NEW_TASK: "n",
  SEARCH: "/",
  VOICE: "v",
  TOGGLE_THEME: "t",
} as const;

export const PRIORITY_LABELS = {
  none: "Нет",
  low: "Низкий",
  medium: "Средний",
  high: "Высокий",
} as const;
