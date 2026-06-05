import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "../lib/cn";

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
  children: ReactNode;
}

export function Chip({ active = false, className, children, ...rest }: Props) {
  return (
    <button
      type="button"
      {...rest}
      className={cn(
        "flex-shrink-0 whitespace-nowrap rounded-full border px-3 py-1.5 text-[13px] font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
        active
          ? "border-accent bg-accent text-white shadow-sm"
          : "border-border bg-accent-soft text-accent hover:bg-accent/15",
        className,
      )}
    >
      {children}
    </button>
  );
}
