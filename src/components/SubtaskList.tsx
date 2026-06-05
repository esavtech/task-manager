import { useState } from "react";
import { createId } from "../lib/id";
import { subtaskProgress } from "../lib/task";
import { CheckIcon, PlusIcon, TrashIcon } from "./Icon";
import { cn } from "../lib/cn";
import type { Subtask } from "../types";

interface Props {
  subtasks: Subtask[];
  onChange: (subtasks: Subtask[]) => void;
}

export function SubtaskList({ subtasks, onChange }: Props) {
  const [draft, setDraft] = useState("");
  const { done, total } = subtaskProgress(subtasks);

  const add = () => {
    const title = draft.trim();
    if (!title) return;
    onChange([...subtasks, { id: createId(), title, done: false }]);
    setDraft("");
  };

  const toggle = (id: string) => {
    onChange(subtasks.map((s) => (s.id === id ? { ...s, done: !s.done } : s)));
  };

  const remove = (id: string) => {
    onChange(subtasks.filter((s) => s.id !== id));
  };

  const updateTitle = (id: string, title: string) => {
    onChange(subtasks.map((s) => (s.id === id ? { ...s, title } : s)));
  };

  return (
    <div>
      {total > 0 && (
        <div className="mb-2 flex items-center gap-2">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-border">
            <div
              className="h-full rounded-full bg-success transition-all"
              style={{ width: `${(done / total) * 100}%` }}
            />
          </div>
          <span className="text-[11px] font-bold text-text-sub">
            {done}/{total}
          </span>
        </div>
      )}

      <ul className="space-y-1.5">
        {subtasks.map((s) => (
          <li key={s.id} className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => toggle(s.id)}
              aria-label={s.done ? "Снять отметку" : "Выполнено"}
              aria-pressed={s.done}
              className={cn(
                "grid h-5 w-5 flex-shrink-0 place-items-center rounded-md border-2 transition",
                s.done ? "border-success bg-success" : "border-border hover:border-accent",
              )}
            >
              {s.done && <CheckIcon size={10} className="text-white" />}
            </button>
            <input
              value={s.title}
              onChange={(e) => updateTitle(s.id, e.target.value)}
              className={cn(
                "min-w-0 flex-1 rounded-lg border border-transparent bg-transparent px-1 py-0.5 text-sm font-semibold outline-none focus:border-border focus:bg-surface-alt",
                s.done && "text-text-sub line-through",
              )}
            />
            <button
              type="button"
              onClick={() => remove(s.id)}
              aria-label="Удалить подзадачу"
              className="rounded-full p-1 text-text-sub hover:text-danger"
            >
              <TrashIcon size={12} />
            </button>
          </li>
        ))}
      </ul>

      <div className="mt-2 flex gap-2">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), add())}
          placeholder="Новый пункт…"
          className="input m-0 flex-1 py-2 text-sm"
        />
        <button
          type="button"
          onClick={add}
          disabled={!draft.trim()}
          aria-label="Добавить подзадачу"
          className="grid h-10 w-10 place-items-center rounded-xl bg-btn-gradient text-white disabled:opacity-40"
        >
          <PlusIcon size={16} />
        </button>
      </div>
    </div>
  );
}
