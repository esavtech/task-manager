import { useEffect, useState } from "react";
import { Modal } from "./Modal";
import { Chip } from "./Chip";
import { DatePicker } from "./DatePicker";
import { ColorPicker } from "./ColorPicker";
import { todayStr } from "../lib/date";
import type { CardColorIndex, Task } from "../types";

interface Initial {
  title?: string;
  project?: string;
  date?: string;
  color?: CardColorIndex;
}

interface Props {
  open: boolean;
  onClose: () => void;
  onSubmit: (task: Pick<Task, "title" | "project" | "date" | "color">) => void;
  projects: string[];
  isDark: boolean;
  initial?: Initial;
}

export function AddTaskModal({ open, onClose, onSubmit, projects, isDark, initial }: Props) {
  const [title, setTitle] = useState("");
  const [project, setProject] = useState<string>(projects[0] ?? "Личное");
  const [date, setDate] = useState<string>(todayStr());
  const [color, setColor] = useState<CardColorIndex>(0);
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (!open) return;
    setTitle(initial?.title ?? "");
    setProject(initial?.project ?? projects[0] ?? "Личное");
    setDate(initial?.date ?? todayStr());
    setColor(initial?.color ?? 0);
    setTouched(false);
  }, [open, initial, projects]);

  const trimmed = title.trim();
  const valid = trimmed.length > 0;

  const handleSubmit = () => {
    setTouched(true);
    if (!valid) return;
    onSubmit({ title: trimmed, project, date, color });
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Новая задача">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSubmit();
        }}
        className="space-y-4"
      >
        <Field label="Название">
          <input
            type="text"
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={() => setTouched(true)}
            placeholder="Что нужно сделать?"
            aria-invalid={touched && !valid}
            className="input"
          />
          {touched && !valid && (
            <p className="mt-1 text-xs text-danger">Введите название задачи</p>
          )}
        </Field>

        <Field label="Когда">
          <DatePicker value={date} onChange={setDate} />
        </Field>

        <Field label="Проект">
          <div className="flex flex-wrap gap-2">
            {projects.map((p) => (
              <Chip key={p} active={project === p} onClick={() => setProject(p)}>
                #{p}
              </Chip>
            ))}
          </div>
        </Field>

        <Field label="Цвет карточки">
          <ColorPicker value={color} onChange={setColor} isDark={isDark} />
        </Field>

        <button
          type="submit"
          disabled={!valid}
          className="w-full rounded-2xl bg-btn-gradient px-4 py-3 text-[15px] font-extrabold tracking-wide text-white shadow-md transition disabled:cursor-not-allowed disabled:opacity-50 hover:scale-[1.01]"
        >
          Добавить задачу
        </button>
      </form>
    </Modal>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-1.5 block text-[11px] font-extrabold uppercase tracking-wider text-text-sub">
        {label}
      </label>
      {children}
    </div>
  );
}
