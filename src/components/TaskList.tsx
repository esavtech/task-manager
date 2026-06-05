import { useState, type DragEvent } from "react";
import { TaskCard } from "./TaskCard";
import type { Task } from "../types";

interface Props {
  tasks: Task[];
  isDark: boolean;
  onToggle: (id: string) => void;
  onOpen: (task: Task) => void;
  onReorder: (orderedIds: string[]) => void;
}

export function TaskList({ tasks, isDark, onToggle, onOpen, onReorder }: Props) {
  const [dragId, setDragId] = useState<string | null>(null);
  const [overId, setOverId] = useState<string | null>(null);

  const handleDragStart = (e: DragEvent, id: string) => {
    setDragId(id);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", id);
  };

  const handleDragOver = (e: DragEvent, id: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (dragId && dragId !== id) setOverId(id);
  };

  const handleDrop = (e: DragEvent, targetId: string) => {
    e.preventDefault();
    const sourceId = dragId ?? e.dataTransfer.getData("text/plain");
    if (!sourceId || sourceId === targetId) {
      setDragId(null);
      setOverId(null);
      return;
    }
    const ids = tasks.map((t) => t.id);
    const from = ids.indexOf(sourceId);
    const to = ids.indexOf(targetId);
    if (from < 0 || to < 0) return;
    const next = [...ids];
    next.splice(from, 1);
    next.splice(to, 0, sourceId);
    onReorder(next);
    setDragId(null);
    setOverId(null);
  };

  const handleDragEnd = () => {
    setDragId(null);
    setOverId(null);
  };

  return (
    <div className="flex flex-col gap-2">
      {tasks.map((t) => (
        <div
          key={t.id}
          draggable
          onDragStart={(e) => handleDragStart(e, t.id)}
          onDragOver={(e) => handleDragOver(e, t.id)}
          onDrop={(e) => handleDrop(e, t.id)}
          onDragEnd={handleDragEnd}
          className={
            overId === t.id && dragId !== t.id
              ? "rounded-2xl ring-2 ring-accent ring-offset-2 ring-offset-transparent"
              : ""
          }
        >
          <TaskCard
            task={t}
            isDark={isDark}
            onToggle={onToggle}
            onOpen={onOpen}
            isDragging={dragId === t.id}
          />
        </div>
      ))}
      <p className="pt-1 text-center text-[11px] text-text-sub">
        Перетащите карточку, чтобы изменить порядок
      </p>
    </div>
  );
}
