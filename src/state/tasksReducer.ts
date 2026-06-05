import { hasRecurrence, nextOccurrenceDate } from "../lib/recurrence";
import { allSubtasksDone } from "../lib/task";
import type { Task } from "../types";

export interface TasksState {
  tasks: Task[];
  projects: string[];
}

export type TasksAction =
  | { type: "ADD_TASK"; task: Task }
  | { type: "UPDATE_TASK"; id: string; patch: Partial<Omit<Task, "id" | "createdAt">> }
  | { type: "TOGGLE_TASK"; id: string }
  | { type: "DELETE_TASK"; id: string }
  | { type: "RESTORE_TASK"; task: Task; index: number }
  | { type: "REORDER_TASKS"; orderedIds: string[] }
  | { type: "ADD_PROJECT"; name: string }
  | { type: "RENAME_PROJECT"; oldName: string; newName: string }
  | { type: "DELETE_PROJECT"; name: string }
  | { type: "REPLACE_STATE"; state: TasksState };

function applyReorder(tasks: Task[], orderedIds: string[]): Task[] {
  const map = new Map(tasks.map((t) => [t.id, t]));
  const reordered: Task[] = [];
  orderedIds.forEach((id, index) => {
    const t = map.get(id);
    if (t) reordered.push({ ...t, sortOrder: index, updatedAt: Date.now() });
    map.delete(id);
  });
  let nextOrder = reordered.length;
  for (const t of map.values()) {
    reordered.push({ ...t, sortOrder: nextOrder++, updatedAt: Date.now() });
  }
  return reordered;
}

function completeTask(task: Task, now: number): Task {
  if (!hasRecurrence(task.recurrence) || !task.date) {
    return { ...task, done: true, updatedAt: now };
  }
  const nextDate = nextOccurrenceDate(task.date, task.recurrence);
  return {
    ...task,
    done: false,
    date: nextDate,
    subtasks: task.subtasks.map((s) => ({ ...s, done: false })),
    updatedAt: now,
  };
}

export function tasksReducer(state: TasksState, action: TasksAction): TasksState {
  switch (action.type) {
    case "ADD_TASK":
      return { ...state, tasks: [action.task, ...state.tasks] };

    case "UPDATE_TASK":
      return {
        ...state,
        tasks: state.tasks.map((t) => {
          if (t.id !== action.id) return t;
          const next = { ...t, ...action.patch, updatedAt: Date.now() };
          if (
            action.patch.subtasks &&
            allSubtasksDone(next.subtasks) &&
            !next.done &&
            next.subtasks.length > 0
          ) {
            return completeTask(next, Date.now());
          }
          return next;
        }),
      };

    case "TOGGLE_TASK":
      return {
        ...state,
        tasks: state.tasks.map((t) => {
          if (t.id !== action.id) return t;
          const now = Date.now();
          if (t.done) return { ...t, done: false, updatedAt: now };
          return completeTask(t, now);
        }),
      };

    case "DELETE_TASK":
      return { ...state, tasks: state.tasks.filter((t) => t.id !== action.id) };

    case "RESTORE_TASK": {
      const next = [...state.tasks];
      const idx = Math.min(Math.max(action.index, 0), next.length);
      next.splice(idx, 0, action.task);
      return { ...state, tasks: next };
    }

    case "REORDER_TASKS":
      return { ...state, tasks: applyReorder(state.tasks, action.orderedIds) };

    case "ADD_PROJECT": {
      const name = action.name.trim();
      if (!name || state.projects.includes(name)) return state;
      return { ...state, projects: [...state.projects, name] };
    }

    case "RENAME_PROJECT": {
      const oldName = action.oldName;
      const newName = action.newName.trim();
      if (!newName || oldName === newName) return state;
      return {
        ...state,
        projects: state.projects.map((p) => (p === oldName ? newName : p)),
        tasks: state.tasks.map((t) =>
          t.project === oldName ? { ...t, project: newName, updatedAt: Date.now() } : t,
        ),
      };
    }

    case "DELETE_PROJECT": {
      return {
        ...state,
        projects: state.projects.filter((p) => p !== action.name),
      };
    }

    case "REPLACE_STATE":
      return action.state;

    default: {
      const _exhaustive: never = action;
      void _exhaustive;
      return state;
    }
  }
}
