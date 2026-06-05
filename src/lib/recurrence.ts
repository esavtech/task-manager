import type { ISODateString, Recurrence } from "../types";
import { parseISODate, toISODate } from "./date";

export const RECURRENCE_LABELS: Record<Recurrence["freq"], string> = {
  none: "Без повтора",
  daily: "Каждый день",
  weekdays: "По будням",
  weekly: "Каждую неделю",
  monthly: "Каждый месяц",
};

export function hasRecurrence(r: Recurrence): boolean {
  return r.freq !== "none";
}

/** Следующая дата после выполнения повторяющейся задачи */
export function nextOccurrenceDate(from: ISODateString, recurrence: Recurrence): ISODateString {
  const base = parseISODate(from) ?? new Date();
  const d = new Date(base);
  d.setHours(0, 0, 0, 0);

  switch (recurrence.freq) {
    case "daily":
      d.setDate(d.getDate() + 1);
      break;
    case "weekdays": {
      do {
        d.setDate(d.getDate() + 1);
      } while (d.getDay() === 0 || d.getDay() === 6);
      break;
    }
    case "weekly":
      d.setDate(d.getDate() + 7);
      break;
    case "monthly":
      d.setMonth(d.getMonth() + 1);
      break;
    default:
      return from;
  }
  return toISODate(d);
}
