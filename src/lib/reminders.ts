/**
 * Утилиты форматирования и парсинга времени напоминаний.
 * Платформо-зависимая часть (запрос разрешений, планирование) живёт в lib/notifications.ts.
 */

export function formatReminderTime(at: number): string {
  const d = new Date(at);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const day = new Date(d);
  day.setHours(0, 0, 0, 0);
  const time = d.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });
  if (day.getTime() === today.getTime()) return `Сегодня ${time}`;
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  if (day.getTime() === tomorrow.getTime()) return `Завтра ${time}`;
  return d.toLocaleString("ru-RU", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function buildReminderAt(date: string, time: string): number | null {
  if (!date || !time) return null;
  const at = new Date(`${date}T${time}`);
  return Number.isNaN(at.getTime()) ? null : at.getTime();
}
