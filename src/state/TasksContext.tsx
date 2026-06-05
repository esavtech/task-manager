import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  type ReactNode,
} from "react";
import { DEFAULT_PROJECTS, SAMPLE_TASKS } from "../constants";
import { createId } from "../lib/id";
import { loadState, saveState } from "../lib/storage";
import { createDefaultTaskFields, normalizeTask } from "../lib/task";
import type { Task } from "../types";
import {
  tasksReducer,
  type TasksAction,
  type TasksState,
} from "./tasksReducer";

interface TasksContextValue {
  state: TasksState;
  allProjects: string[];
  dispatch: React.Dispatch<TasksAction>;
  addTask: (input: Pick<Task, "title" | "project" | "date" | "color"> & Partial<Task>) => Task;
  updateTask: (id: string, patch: Partial<Omit<Task, "id" | "createdAt">>) => void;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => { undo: () => void };
  reorderTasks: (orderedIds: string[]) => void;
}

const TasksContext = createContext<TasksContextValue | null>(null);

function buildInitialState(): TasksState {
  const persisted = loadState();
  if (persisted) {
    return { tasks: persisted.tasks, projects: persisted.projects };
  }
  const now = Date.now();
  return {
    projects: [...DEFAULT_PROJECTS],
    tasks: SAMPLE_TASKS.map((t, i) =>
      normalizeTask(
        {
          ...t,
          id: createId(),
          createdAt: now - i * 1000,
          updatedAt: now - i * 1000,
        },
        i,
      ),
    ),
  };
}

export function TasksProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(tasksReducer, undefined, buildInitialState);

  const persistTimerRef = useRef<number | null>(null);
  useEffect(() => {
    if (persistTimerRef.current !== null) window.clearTimeout(persistTimerRef.current);
    persistTimerRef.current = window.setTimeout(() => {
      saveState({ tasks: state.tasks, projects: state.projects });
    }, 150);
    return () => {
      if (persistTimerRef.current !== null) window.clearTimeout(persistTimerRef.current);
    };
  }, [state]);

  const allProjects = useMemo(() => {
    const set = new Set<string>(state.projects);
    for (const t of state.tasks) set.add(t.project);
    return Array.from(set);
  }, [state.projects, state.tasks]);

  const addTask = useCallback<TasksContextValue["addTask"]>((input) => {
    const now = Date.now();
    const maxOrder = state.tasks.reduce((m, t) => Math.max(m, t.sortOrder), -1);
    const task = normalizeTask(
      {
        id: createId(),
        title: input.title,
        project: input.project,
        date: input.date,
        color: input.color,
        done: input.done ?? false,
        desc: input.desc ?? "",
        files: input.files ?? [],
        subtasks: input.subtasks ?? [],
        recurrence: input.recurrence ?? createDefaultTaskFields(0).recurrence,
        reminder: input.reminder ?? null,
        priority: input.priority ?? "none",
        sortOrder: maxOrder + 1,
        createdAt: now,
        updatedAt: now,
      },
      maxOrder + 1,
    );
    dispatch({ type: "ADD_TASK", task });
    return task;
  }, [state.tasks]);

  const updateTask = useCallback<TasksContextValue["updateTask"]>((id, patch) => {
    dispatch({ type: "UPDATE_TASK", id, patch });
  }, []);

  const toggleTask = useCallback<TasksContextValue["toggleTask"]>((id) => {
    dispatch({ type: "TOGGLE_TASK", id });
  }, []);

  const deleteTask = useCallback<TasksContextValue["deleteTask"]>(
    (id) => {
      const idx = state.tasks.findIndex((t) => t.id === id);
      const snapshot = idx >= 0 ? state.tasks[idx] : null;
      dispatch({ type: "DELETE_TASK", id });
      return {
        undo: () => {
          if (snapshot) dispatch({ type: "RESTORE_TASK", task: snapshot, index: idx });
        },
      };
    },
    [state.tasks],
  );

  const reorderTasks = useCallback((orderedIds: string[]) => {
    dispatch({ type: "REORDER_TASKS", orderedIds });
  }, []);

  const value = useMemo<TasksContextValue>(
    () => ({
      state,
      allProjects,
      dispatch,
      addTask,
      updateTask,
      toggleTask,
      deleteTask,
      reorderTasks,
    }),
    [state, allProjects, addTask, updateTask, toggleTask, deleteTask, reorderTasks],
  );

  return <TasksContext.Provider value={value}>{children}</TasksContext.Provider>;
}

export function useTasks(): TasksContextValue {
  const ctx = useContext(TasksContext);
  if (!ctx) throw new Error("useTasks must be used within <TasksProvider>");
  return ctx;
}
