import { createPortal } from "react-dom";
import { useToast } from "../state/ToastContext";
import { XIcon } from "./Icon";

export function Toaster() {
  const { toasts, dismissToast } = useToast();
  if (toasts.length === 0) return null;

  const node = (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-24 z-[300] flex flex-col items-center gap-2 px-4"
      aria-live="polite"
      aria-atomic="true"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          role="status"
          className="pointer-events-auto flex w-full max-w-md items-center gap-3 rounded-2xl border border-border bg-surface px-4 py-3 shadow-xl backdrop-blur animate-fade-in"
        >
          <span className="flex-1 text-sm font-semibold text-text">{t.message}</span>
          {t.action && (
            <button
              type="button"
              onClick={() => {
                t.action?.onClick();
                dismissToast(t.id);
              }}
              className="rounded-lg px-2.5 py-1 text-sm font-extrabold text-accent hover:bg-accent-soft"
            >
              {t.action.label}
            </button>
          )}
          <button
            type="button"
            aria-label="Закрыть"
            onClick={() => dismissToast(t.id)}
            className="rounded-full p-1 text-text-sub hover:text-text"
          >
            <XIcon size={14} />
          </button>
        </div>
      ))}
    </div>
  );

  return createPortal(node, document.body);
}
