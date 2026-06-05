import { useLayoutEffect } from "react";

export function useLockBodyScroll(active: boolean) {
  useLayoutEffect(() => {
    if (!active) return;
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = original;
    };
  }, [active]);
}
