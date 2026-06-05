import { useState } from "react";
import { Modal } from "./Modal";
import { PencilIcon, PlusIcon, TrashIcon, XIcon, CheckIcon } from "./Icon";
import type { Task } from "../types";

interface Props {
  open: boolean;
  onClose: () => void;
  projects: string[];
  tasks: Task[];
  onRename: (oldName: string, newName: string) => void;
  onDelete: (name: string) => void;
  onAdd: (name: string) => void;
}

export function EditProjectsModal({
  open,
  onClose,
  projects,
  tasks,
  onRename,
  onDelete,
  onAdd,
}: Props) {
  const [editingIdx, setEditingIdx] = useState<number | null>(null);
  const [editingValue, setEditingValue] = useState("");
  const [newProject, setNewProject] = useState("");

  const startEdit = (idx: number) => {
    setEditingIdx(idx);
    setEditingValue(projects[idx] ?? "");
  };
  const cancelEdit = () => {
    setEditingIdx(null);
    setEditingValue("");
  };
  const commitEdit = () => {
    if (editingIdx === null) return;
    const oldName = projects[editingIdx];
    const newName = editingValue.trim();
    if (oldName && newName && oldName !== newName) onRename(oldName, newName);
    cancelEdit();
  };
  const submitNew = () => {
    const name = newProject.trim();
    if (!name) return;
    onAdd(name);
    setNewProject("");
  };

  return (
    <Modal open={open} onClose={onClose} title="Управление проектами">
      <div className="space-y-2">
        {projects.length === 0 && (
          <p className="py-4 text-center text-sm text-text-sub">Список пуст</p>
        )}
        {projects.map((p, idx) => {
          const count = tasks.filter((t) => t.project === p && !t.done).length;
          if (editingIdx === idx) {
            return (
              <div key={`${p}-${idx}`} className="flex items-center gap-2">
                <input
                  autoFocus
                  value={editingValue}
                  onChange={(e) => setEditingValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") commitEdit();
                    if (e.key === "Escape") cancelEdit();
                  }}
                  className="input m-0"
                />
                <button
                  type="button"
                  onClick={commitEdit}
                  aria-label="Сохранить"
                  className="grid h-10 w-10 place-items-center rounded-xl bg-btn-gradient text-white"
                >
                  <CheckIcon size={16} />
                </button>
                <button
                  type="button"
                  onClick={cancelEdit}
                  aria-label="Отменить"
                  className="grid h-10 w-10 place-items-center rounded-xl border border-border bg-surface-alt text-text-sub"
                >
                  <XIcon size={14} />
                </button>
              </div>
            );
          }
          return (
            <div key={`${p}-${idx}`} className="flex items-center gap-2">
              <div className="flex-1 rounded-xl border border-border bg-surface-alt px-3 py-2.5">
                <span className="text-sm font-bold text-text">#{p}</span>
                <span className="ml-1.5 text-[11px] text-text-sub">{count} задач</span>
              </div>
              <button
                type="button"
                onClick={() => startEdit(idx)}
                aria-label={`Переименовать ${p}`}
                className="grid h-10 w-10 place-items-center rounded-xl border border-border bg-surface-alt text-text-sub hover:text-text"
              >
                <PencilIcon size={14} />
              </button>
              <button
                type="button"
                onClick={() => onDelete(p)}
                aria-label={`Удалить ${p}`}
                className="grid h-10 w-10 place-items-center rounded-xl border border-border bg-surface-alt text-danger hover:bg-danger/10"
              >
                <TrashIcon size={14} />
              </button>
            </div>
          );
        })}

        <div className="flex gap-2 pt-4">
          <input
            value={newProject}
            onChange={(e) => setNewProject(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submitNew()}
            placeholder="Новый проект…"
            className="input m-0"
          />
          <button
            type="button"
            onClick={submitNew}
            disabled={!newProject.trim()}
            aria-label="Добавить проект"
            className="inline-flex items-center gap-1 rounded-xl bg-btn-gradient px-4 text-sm font-extrabold text-white disabled:opacity-50"
          >
            <PlusIcon size={16} />
          </button>
        </div>
      </div>
    </Modal>
  );
}
