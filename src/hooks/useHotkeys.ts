import { useEffect } from "react";

type Handler = (e: KeyboardEvent) => void;
type Map = Record<string, Handler>;

const EDITABLE_TAGS = new Set(["INPUT", "TEXTAREA", "SELECT"]);

function isEditableTarget(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false;
  return EDITABLE_TAGS.has(el.tagName) || el.isContentEditable;
}

/**
 * Lightweight global hotkey hook. Keys are lower-cased and skipped when the
 * user is currently typing in an input/textarea (unless `allowInInputs` is set).
 */
export function useHotkeys(map: Map, options?: { allowInInputs?: boolean; enabled?: boolean }) {
  const allowInInputs = options?.allowInInputs ?? false;
  const enabled = options?.enabled ?? true;

  useEffect(() => {
    if (!enabled) return;
    const handler = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (!allowInInputs && isEditableTarget(e.target)) return;
      const key = e.key.toLowerCase();
      const fn = map[key];
      if (fn) fn(e);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [map, allowInInputs, enabled]);
}
