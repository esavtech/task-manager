import { useEffect, useRef } from "react";
import { isNative } from "../lib/capacitor";
import { showWebNotification, syncReminders } from "../lib/notifications";
import type { Task } from "../types";

const FIRED_KEY = "task-manager:reminders-fired";

function loadFired(): Set<string> {
  try {
    const raw = sessionStorage.getItem(FIRED_KEY);
    if (!raw) return new Set();
    return new Set(JSON.parse(raw) as string[]);
  } catch {
    return new Set();
  }
}

function saveFired(set: Set<string>): void {
  try {
    sessionStorage.setItem(FIRED_KEY, JSON.stringify([...set]));
  } catch {
    /* noop */
  }
}

/**
 * - В нативной обёртке: планирует/обновляет/отменяет local-notifications через ОС.
 * - В браузере: каждые 30с проверяет наступление времени и показывает Web Notification.
 */
export function useReminders(tasks: Task[]): void {
  const firedRef = useRef<Set<string>>(loadFired());

  useEffect(() => {
    if (isNative()) {
      void syncReminders(tasks);
      return;
    }

    const tick = () => {
      const now = Date.now();
      for (const task of tasks) {
        if (task.done || !task.reminder?.enabled) continue;
        if (task.reminder.at > now) continue;
        const key = `${task.id}-${task.reminder.at}`;
        if (firedRef.current.has(key)) continue;
        showWebNotification(task);
        firedRef.current.add(key);
        saveFired(firedRef.current);
      }
    };

    tick();
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, [tasks]);
}
