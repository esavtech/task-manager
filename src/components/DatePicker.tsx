import { todayStr, tomorrowStr } from "../lib/date";
import { Chip } from "./Chip";

interface Props {
  value: string;
  onChange: (v: string) => void;
}

export function DatePicker({ value, onChange }: Props) {
  const today = todayStr();
  const tomorrow = tomorrowStr();

  return (
    <div className="flex flex-wrap items-stretch gap-2">
      <Chip active={value === today} onClick={() => onChange(today)} className="flex-1 justify-center">
        Сегодня
      </Chip>
      <Chip
        active={value === tomorrow}
        onClick={() => onChange(tomorrow)}
        className="flex-1 justify-center"
      >
        Завтра
      </Chip>
      <input
        type="date"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label="Выбрать дату"
        className="flex-1 rounded-2xl border border-border bg-surface-alt px-3 py-1.5 text-xs font-bold text-text focus:border-accent focus:outline-none"
      />
    </div>
  );
}
