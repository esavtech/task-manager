import { RECURRENCE_LABELS } from "../lib/recurrence";
import { Chip } from "./Chip";
import type { Recurrence, RecurrenceFreq } from "../types";

const FREQS: RecurrenceFreq[] = ["none", "daily", "weekdays", "weekly", "monthly"];

interface Props {
  value: Recurrence;
  onChange: (r: Recurrence) => void;
}

export function RecurrencePicker({ value, onChange }: Props) {
  return (
    <div role="radiogroup" aria-label="Повторение" className="flex flex-wrap gap-2">
      {FREQS.map((freq) => (
        <Chip
          key={freq}
          active={value.freq === freq}
          onClick={() => onChange({ freq })}
        >
          {RECURRENCE_LABELS[freq]}
        </Chip>
      ))}
    </div>
  );
}
