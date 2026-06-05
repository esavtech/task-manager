import { CARD_COLORS } from "../constants";
import { cn } from "../lib/cn";
import type { CardColorIndex } from "../types";

interface Props {
  value: CardColorIndex;
  onChange: (v: CardColorIndex) => void;
  isDark: boolean;
}

export function ColorPicker({ value, onChange, isDark }: Props) {
  return (
    <div role="radiogroup" aria-label="Цвет карточки" className="flex flex-wrap gap-2">
      {CARD_COLORS.map((color, idx) => {
        const i = idx as CardColorIndex;
        const selected = value === i;
        const bg = isDark ? color.dark : color.light;
        return (
          <button
            key={color.name}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={color.name}
            onClick={() => onChange(i)}
            className={cn(
              "h-7 w-7 rounded-lg border transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
              selected ? "scale-125 border-2 border-accent" : "border border-border hover:scale-110",
            )}
            style={{ background: bg }}
          />
        );
      })}
    </div>
  );
}
