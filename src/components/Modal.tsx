import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useFocusTrap } from "../hooks/useFocusTrap";
import { useLockBodyScroll } from "../hooks/useLockBodyScroll";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  /** Bottom sheet style (mobile). Defaults to true. */
  sheet?: boolean;
}

export function Modal({ open, onClose, title, children, sheet = true }: ModalProps) {
  const containerRef = useFocusTrap<HTMLDivElement>(open);
  useLockBodyScroll(open);

  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onClose]);

  if (!open) return null;

  const node = (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-[200] flex items-end justify-center bg-black/50 backdrop-blur-md animate-fade-in"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={containerRef}
        className={
          sheet
            ? "w-full max-w-[560px] max-h-[92vh] overflow-y-auto rounded-t-3xl bg-surface px-5 pb-11 pt-5 shadow-2xl animate-slide-up"
            : "w-[92%] max-w-[480px] rounded-2xl bg-surface p-5 shadow-2xl animate-fade-in"
        }
      >
        {sheet && (
          <div
            aria-hidden
            className="mx-auto mb-4 h-1 w-10 rounded-full bg-border"
          />
        )}
        <h2 className="mb-4 text-lg font-black text-text">{title}</h2>
        {children}
      </div>
    </div>
  );

  return createPortal(node, document.body);
}
