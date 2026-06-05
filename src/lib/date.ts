import type { DateView, ISODateString } from "../types";

export function todayStr(): ISODateString {
  return toISODate(new Date());
}

export function tomorrowStr(): ISODateString {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return toISODate(d);
}

export function toISODate(d: Date): ISODateString {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function formatHumanDate(dateStr: ISODateString | ""): string {
  if (!dateStr) return "";
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);

  const d = parseISODate(dateStr);
  if (!d) return "";

  if (d.getTime() === today.getTime()) return "Сегодня";
  if (d.getTime() === tomorrow.getTime()) return "Завтра";
  if (d.getTime() === yesterday.getTime()) return "Вчера";

  return d.toLocaleDateString("ru-RU", { day: "numeric", month: "short" });
}

export function parseISODate(dateStr: ISODateString): Date | null {
  if (!dateStr) return null;
  const parts = dateStr.split("-");
  if (parts.length !== 3) return null;
  const [y, m, d] = parts.map(Number);
  if (!y || !m || !d || Number.isNaN(y) || Number.isNaN(m) || Number.isNaN(d)) return null;
  const date = new Date(y, m - 1, d);
  date.setHours(0, 0, 0, 0);
  return date;
}

export function isOverdue(dateStr: ISODateString | ""): boolean {
  if (!dateStr) return false;
  const d = parseISODate(dateStr);
  if (!d) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return d.getTime() < today.getTime();
}

export function todayHeaderRu(): string {
  return new Date().toLocaleDateString("ru-RU", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

/** Конец текущей недели (воскресенье, локальное время) */
export function endOfWeekDate(): Date {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const day = today.getDay();
  const daysUntilSunday = day === 0 ? 0 : 7 - day;
  const end = new Date(today);
  end.setDate(today.getDate() + daysUntilSunday);
  return end;
}

export function isDateInCurrentWeek(dateStr: ISODateString): boolean {
  const d = parseISODate(dateStr);
  if (!d) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const end = endOfWeekDate();
  return d.getTime() >= today.getTime() && d.getTime() <= end.getTime();
}

export function matchesDateView(dateStr: ISODateString | "", view: DateView): boolean {
  if (view === "all") return true;
  if (view === "no-date") return !dateStr;
  if (view === "overdue") return isOverdue(dateStr);
  if (!dateStr) return false;
  if (view === "today") return dateStr === todayStr();
  if (view === "tomorrow") return dateStr === tomorrowStr();
  if (view === "week") return isDateInCurrentWeek(dateStr);
  return true;
}
