import { useEffect, useState } from "react";
import { todayStr } from "../lib/date";
import { buildReminderAt, formatReminderTime } from "../lib/reminders";
import { currentPermission, requestNotificationPermission } from "../lib/notifications";
import type { TaskReminder } from "../types";

interface Props {
  date: string;
  reminder: TaskReminder | null;
  onChange: (r: TaskReminder | null) => void;
}

type PermState = "granted" | "denied" | "default" | "unsupported";

export function ReminderPicker({ date, reminder, onChange }: Props) {
  const [time, setTime] = useState("09:00");
  const [perm, setPerm] = useState<PermState>("default");

  useEffect(() => {
    let cancelled = false;
    void currentPermission().then((p) => {
      if (!cancelled) setPerm(p);
    });
    if (reminder?.at) {
      const d = new Date(reminder.at);
      setTime(
        `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`,
      );
    }
    return () => {
      cancelled = true;
    };
  }, [reminder?.at]);

  const enabled = reminder?.enabled ?? false;
  const taskDate = date || todayStr();

  const enable = async () => {
    const p = await requestNotificationPermission();
    setPerm(p);
    if (p !== "granted") return;
    const at = buildReminderAt(taskDate, time);
    if (at) onChange({ at, enabled: true });
  };

  const disable = () => onChange(null);

  if (perm === "unsupported") {
    return <p className="text-xs text-text-sub">Уведомления не поддерживаются</p>;
  }

  return (
    <div className="space-y-2">
      {!enabled ? (
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className="rounded-xl border border-border bg-surface-alt px-3 py-2 text-sm font-bold text-text"
          />
          <button
            type="button"
            onClick={() => void enable()}
            className="rounded-xl bg-btn-gradient px-4 py-2 text-sm font-extrabold text-white"
          >
            Включить напоминание
          </button>
        </div>
      ) : (
        <div className="flex items-center justify-between rounded-xl border border-border bg-surface-alt px-3 py-2.5">
          <span className="text-sm font-bold text-text">
            🔔 {reminder ? formatReminderTime(reminder.at) : ""}
          </span>
          <button
            type="button"
            onClick={disable}
            className="text-xs font-bold text-danger hover:underline"
          >
            Отключить
          </button>
        </div>
      )}
      {perm === "denied" && (
        <p className="text-xs text-danger">Разрешите уведомления в настройках устройства</p>
      )}
    </div>
  );
}
