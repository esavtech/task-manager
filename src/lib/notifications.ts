import { LocalNotifications } from "@capacitor/local-notifications";
import { isNative, stableIntId } from "./capacitor";
import type { Task } from "../types";

const CHANNEL_ID = "reminders";

let nativeReady = false;
let nativeReadyPromise: Promise<void> | null = null;

async function ensureNativeReady(): Promise<void> {
  if (!isNative() || nativeReady) return;
  if (nativeReadyPromise) return nativeReadyPromise;
  nativeReadyPromise = (async () => {
    await LocalNotifications.createChannel({
      id: CHANNEL_ID,
      name: "Напоминания",
      description: "Напоминания о задачах",
      importance: 4,
      visibility: 1,
      vibration: true,
    });
    nativeReady = true;
  })();
  return nativeReadyPromise;
}

/** Запрос разрешения с поддержкой native и web. */
export async function requestNotificationPermission(): Promise<"granted" | "denied" | "unsupported"> {
  if (isNative()) {
    try {
      await ensureNativeReady();
      const display = await LocalNotifications.checkPermissions();
      if (display.display === "granted") return "granted";
      const req = await LocalNotifications.requestPermissions();
      return req.display === "granted" ? "granted" : "denied";
    } catch (err) {
      console.warn("[notifications] native permission failed", err);
      return "denied";
    }
  }

  if (typeof window === "undefined" || !("Notification" in window)) return "unsupported";
  if (Notification.permission === "granted") return "granted";
  if (Notification.permission === "denied") return "denied";
  const result = await Notification.requestPermission();
  return result === "granted" ? "granted" : "denied";
}

export async function currentPermission(): Promise<"granted" | "denied" | "default" | "unsupported"> {
  if (isNative()) {
    try {
      await ensureNativeReady();
      const p = await LocalNotifications.checkPermissions();
      return p.display === "granted" ? "granted" : p.display === "denied" ? "denied" : "default";
    } catch {
      return "denied";
    }
  }
  if (typeof window === "undefined" || !("Notification" in window)) return "unsupported";
  return Notification.permission;
}

/**
 * Синхронизирует нативные напоминания со списком задач:
 * планирует/обновляет/отменяет — за один проход.
 */
export async function syncReminders(tasks: Task[]): Promise<void> {
  if (!isNative()) return;
  try {
    await ensureNativeReady();
    const perm = await LocalNotifications.checkPermissions();
    if (perm.display !== "granted") return;

    const scheduledNow = await LocalNotifications.getPending();
    const wantedIds = new Set<number>();
    const now = Date.now();

    const toSchedule = tasks
      .filter(
        (t) =>
          !t.done &&
          t.reminder?.enabled &&
          typeof t.reminder.at === "number" &&
          t.reminder.at > now,
      )
      .map((t) => ({
        task: t,
        id: stableIntId(`${t.id}-${t.reminder!.at}`),
        at: new Date(t.reminder!.at),
      }));

    toSchedule.forEach((s) => wantedIds.add(s.id));

    const toCancel = scheduledNow.notifications
      .map((n) => n.id)
      .filter((id) => !wantedIds.has(id));

    if (toCancel.length > 0) {
      await LocalNotifications.cancel({
        notifications: toCancel.map((id) => ({ id })),
      });
    }

    const existingIds = new Set(scheduledNow.notifications.map((n) => n.id));
    const fresh = toSchedule.filter((s) => !existingIds.has(s.id));
    if (fresh.length > 0) {
      await LocalNotifications.schedule({
        notifications: fresh.map(({ id, task, at }) => ({
          id,
          title: task.title,
          body: task.project ? `#${task.project}` : "",
          schedule: { at, allowWhileIdle: true },
          channelId: CHANNEL_ID,
          extra: { taskId: task.id },
        })),
      });
    }
  } catch (err) {
    console.warn("[notifications] sync failed", err);
  }
}

export async function cancelAllReminders(): Promise<void> {
  if (!isNative()) return;
  try {
    const pending = await LocalNotifications.getPending();
    if (pending.notifications.length === 0) return;
    await LocalNotifications.cancel({
      notifications: pending.notifications.map((n) => ({ id: n.id })),
    });
  } catch (err) {
    console.warn("[notifications] cancelAll failed", err);
  }
}

/** Web-фолбэк: показывает уведомление прямо сейчас (в браузере). */
export function showWebNotification(task: Task): void {
  if (isNative()) return;
  if (typeof window === "undefined" || !("Notification" in window)) return;
  if (Notification.permission !== "granted") return;
  const body = task.project ? `#${task.project}` : undefined;
  const n = new Notification(task.title, {
    body,
    tag: `task-${task.id}`,
    icon: "/icons/icon-192.png",
  });
  n.onclick = () => {
    window.focus();
    n.close();
  };
}
