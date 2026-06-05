import { useEffect, useRef, useState } from "react";
import { CARD_COLORS } from "../constants";
import { createId } from "../lib/id";
import { hasRecurrence } from "../lib/recurrence";
import { Chip } from "./Chip";
import { ColorPicker } from "./ColorPicker";
import { DatePicker } from "./DatePicker";
import { PriorityPicker } from "./PriorityPicker";
import { RecurrencePicker } from "./RecurrencePicker";
import { ReminderPicker } from "./ReminderPicker";
import { SubtaskList } from "./SubtaskList";
import {
  ArrowLeftIcon,
  CheckIcon,
  PaperclipIcon,
  PlusIcon,
  TrashIcon,
  XIcon,
} from "./Icon";
import type { CardColorIndex, Task, TaskFile } from "../types";

interface Props {
  task: Task;
  isDark: boolean;
  projects: string[];
  onClose: () => void;
  onChange: (patch: Partial<Omit<Task, "id" | "createdAt">>) => void;
  onToggleDone: () => void;
  onDelete: () => void;
}

export function TaskDetail({
  task,
  isDark,
  projects,
  onClose,
  onChange,
  onToggleDone,
  onDelete,
}: Props) {
  const bg = isDark ? CARD_COLORS[task.color]?.dark : CARD_COLORS[task.color]?.light;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [title, setTitle] = useState(task.title);
  const [desc, setDesc] = useState(task.desc);

  useEffect(() => setTitle(task.title), [task.title]);
  useEffect(() => setDesc(task.desc), [task.desc]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  const commitTitle = () => {
    const next = title.trim();
    if (next && next !== task.title) onChange({ title: next });
    else setTitle(task.title);
  };

  const handleFileAdd = (e: React.ChangeEvent<HTMLInputElement>) => {
    const list = e.target.files;
    if (!list) return;
    const added: TaskFile[] = Array.from(list).map((f) => ({
      id: createId(),
      name: f.name,
      size: f.size,
      type: f.type,
      addedAt: Date.now(),
    }));
    onChange({ files: [...task.files, ...added] });
    e.target.value = "";
  };

  const removeFile = (id: string) => {
    onChange({ files: task.files.filter((f) => f.id !== id) });
  };

  return (
    <div className="min-h-screen text-text" style={{ background: bg }}>
      <div className="mx-auto flex max-w-2xl items-center gap-3 px-5 pt-5">
        <button
          type="button"
          onClick={onClose}
          aria-label="Назад к списку"
          className="grid h-10 w-10 place-items-center rounded-xl border border-border bg-surface-alt text-text hover:text-accent"
        >
          <ArrowLeftIcon size={18} />
        </button>
        <div className="flex-1 text-xs font-bold uppercase tracking-wider text-text-sub">
          #{task.project}
          {hasRecurrence(task.recurrence) && (
            <span className="ml-2 normal-case text-accent">🔁 повтор</span>
          )}
        </div>
        <button
          type="button"
          onClick={onDelete}
          aria-label="Удалить задачу"
          className="grid h-10 w-10 place-items-center rounded-xl border border-border bg-surface-alt text-danger hover:bg-danger/10"
        >
          <TrashIcon size={16} />
        </button>
      </div>

      <div className="mx-auto max-w-2xl space-y-5 px-5 py-6 pb-32">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onBlur={commitTitle}
          onKeyDown={(e) => {
            if (e.key === "Enter") e.currentTarget.blur();
          }}
          aria-label="Название задачи"
          className="w-full border-0 border-b-2 border-border bg-transparent pb-3 text-xl font-black text-text outline-none focus:border-accent"
        />

        <section>
          <Label>Когда</Label>
          <DatePicker value={task.date} onChange={(v) => onChange({ date: v })} />
        </section>

        <section>
          <Label>Приоритет</Label>
          <PriorityPicker value={task.priority} onChange={(p) => onChange({ priority: p })} />
        </section>

        <section>
          <Label>Повтор</Label>
          <RecurrencePicker
            value={task.recurrence}
            onChange={(r) => onChange({ recurrence: r })}
          />
        </section>

        <section>
          <Label>Напоминание</Label>
          <ReminderPicker
            date={task.date}
            reminder={task.reminder}
            onChange={(r) => onChange({ reminder: r })}
          />
        </section>

        <section>
          <Label>Подзадачи</Label>
          <SubtaskList
            subtasks={task.subtasks}
            onChange={(subtasks) => onChange({ subtasks })}
          />
        </section>

        <section>
          <Label>Проект</Label>
          <div className="flex flex-wrap gap-2">
            {projects.map((p) => (
              <Chip key={p} active={task.project === p} onClick={() => onChange({ project: p })}>
                #{p}
              </Chip>
            ))}
          </div>
        </section>

        <section>
          <Label>Цвет карточки</Label>
          <ColorPicker
            value={task.color}
            onChange={(v: CardColorIndex) => onChange({ color: v })}
            isDark={isDark}
          />
        </section>

        <section>
          <Label>Описание</Label>
          <textarea
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            onBlur={() => desc !== task.desc && onChange({ desc })}
            placeholder="Заметки, ссылки, детали…"
            rows={5}
            className="input min-h-28 resize-y leading-relaxed"
          />
        </section>

        <section>
          <Label>Файлы</Label>
          {task.files.length === 0 && (
            <p className="mb-3 text-xs text-text-sub">Прикреплённых файлов нет</p>
          )}
          <div className="space-y-2">
            {task.files.map((f) => (
              <div
                key={f.id}
                className="flex items-center gap-3 rounded-xl border border-border bg-surface-alt px-3 py-2.5"
              >
                <PaperclipIcon size={16} className="text-text-sub" />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-bold">{f.name}</div>
                  <div className="text-[11px] text-text-sub">
                    {(f.size / 1024).toFixed(1)} KB
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => removeFile(f.id)}
                  aria-label={`Удалить файл ${f.name}`}
                  className="rounded-full p-1 text-text-sub hover:text-danger"
                >
                  <XIcon size={14} />
                </button>
              </div>
            ))}
          </div>
          <input ref={fileInputRef} type="file" multiple hidden onChange={handleFileAdd} />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-border bg-accent-soft px-3 py-1.5 text-[13px] font-bold text-accent hover:bg-accent/15"
          >
            <PlusIcon size={14} />
            Файл
          </button>
        </section>

        <button
          type="button"
          onClick={onToggleDone}
          className={
            task.done
              ? "w-full rounded-2xl border border-border bg-surface-alt px-4 py-3 text-[15px] font-extrabold text-text"
              : "w-full rounded-2xl bg-gradient-to-br from-success to-emerald-700 px-4 py-3 text-[15px] font-extrabold text-white shadow-md transition hover:scale-[1.01]"
          }
        >
          {task.done ? (
            "Вернуть в работу"
          ) : hasRecurrence(task.recurrence) ? (
            <span className="inline-flex items-center justify-center gap-2">
              <CheckIcon size={18} />
              Выполнено — запланировать снова
            </span>
          ) : (
            <span className="inline-flex items-center justify-center gap-2">
              <CheckIcon size={18} />
              Выполнено
            </span>
          )}
        </button>
      </div>
    </div>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-2 text-[11px] font-extrabold uppercase tracking-wider text-text-sub">
      {children}
    </div>
  );
}
