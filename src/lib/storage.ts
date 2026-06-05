import { STORAGE_KEY, STORAGE_KEY_V1, STORAGE_VERSION } from "../constants";
import { normalizeTask } from "./task";
import type { PersistedState, Task } from "../types";

const isBrowser = typeof window !== "undefined" && typeof window.localStorage !== "undefined";

function isStringArray(v: unknown): v is string[] {
  return Array.isArray(v) && v.every((x) => typeof x === "string");
}

function isLooseTask(v: unknown): v is Partial<Task> & { id: string; title: string } {
  if (!v || typeof v !== "object") return false;
  const t = v as Partial<Task>;
  return typeof t.id === "string" && typeof t.title === "string";
}

function validateV2(raw: unknown): PersistedState | null {
  if (!raw || typeof raw !== "object") return null;
  const s = raw as Partial<PersistedState>;
  if (s.version !== STORAGE_VERSION) return null;
  if (!Array.isArray(s.tasks) || !s.tasks.every(isLooseTask)) return null;
  if (!isStringArray(s.projects)) return null;
  const tasks = s.tasks.map((t, i) => normalizeTask(t, t.sortOrder ?? i));
  return { version: STORAGE_VERSION, projects: s.projects, tasks };
}

function migrateV1(raw: unknown): PersistedState | null {
  if (!raw || typeof raw !== "object") return null;
  const s = raw as Partial<PersistedState>;
  if (s.version !== 1) return null;
  if (!Array.isArray(s.tasks) || !s.tasks.every(isLooseTask)) return null;
  if (!isStringArray(s.projects)) return null;
  const tasks = s.tasks.map((t, i) => normalizeTask(t, i));
  return { version: STORAGE_VERSION, projects: s.projects, tasks };
}

export function loadState(): PersistedState | null {
  if (!isBrowser) return null;
  try {
    const rawV2 = window.localStorage.getItem(STORAGE_KEY);
    if (rawV2) {
      const parsed = validateV2(JSON.parse(rawV2));
      if (parsed) return parsed;
    }
    const rawV1 = window.localStorage.getItem(STORAGE_KEY_V1);
    if (rawV1) {
      const migrated = migrateV1(JSON.parse(rawV1));
      if (migrated) {
        saveState({ tasks: migrated.tasks, projects: migrated.projects });
        window.localStorage.removeItem(STORAGE_KEY_V1);
        return migrated;
      }
    }
    return null;
  } catch (err) {
    console.warn("[storage] failed to load state", err);
    return null;
  }
}

export function saveState(state: Omit<PersistedState, "version">): void {
  if (!isBrowser) return;
  try {
    const payload: PersistedState = { version: STORAGE_VERSION, ...state };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch (err) {
    console.warn("[storage] failed to save state", err);
  }
}

export function clearState(): void {
  if (!isBrowser) return;
  window.localStorage.removeItem(STORAGE_KEY);
  window.localStorage.removeItem(STORAGE_KEY_V1);
}
