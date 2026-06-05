import { useCallback, useMemo, useRef, useState } from "react";
import { AddTaskModal } from "./components/AddTaskModal";
import { EditProjectsModal } from "./components/EditProjectsModal";
import { EmptyState } from "./components/EmptyState";
import { FilterTabs } from "./components/FilterTabs";
import { FloatingActions } from "./components/FloatingActions";
import { Header } from "./components/Header";
import { ProjectChips } from "./components/ProjectChips";
import { SearchBar } from "./components/SearchBar";
import { StatsBar } from "./components/StatsBar";
import { TaskDetail } from "./components/TaskDetail";
import { TaskList } from "./components/TaskList";
import { Toaster } from "./components/Toaster";
import { ViewTabs } from "./components/ViewTabs";
import { HOTKEYS } from "./constants";
import { useBackButton } from "./hooks/useBackButton";
import { useHotkeys } from "./hooks/useHotkeys";
import { useNativeStatusBar } from "./hooks/useNativeStatusBar";
import { useReminders } from "./hooks/useReminders";
import { useSpeechRecognition } from "./hooks/useSpeechRecognition";
import { useTheme } from "./hooks/useTheme";
import { formatHumanDate, isOverdue, matchesDateView, todayStr, tomorrowStr } from "./lib/date";
import { hasRecurrence, nextOccurrenceDate } from "./lib/recurrence";
import { useTasks } from "./state/TasksContext";
import { useToast } from "./state/ToastContext";
import type { CardColorIndex, DateView, Task, TaskFilter } from "./types";

interface VoiceDraft {
  title: string;
  project: string;
  date: string;
  color: CardColorIndex;
}

export default function App() {
  const { isDark, toggle: toggleTheme } = useTheme();
  const { state, allProjects, dispatch, addTask, updateTask, toggleTask, deleteTask, reorderTasks } =
    useTasks();
  const { showToast } = useToast();

  useReminders(state.tasks);
  useNativeStatusBar(isDark);

  const [activeProject, setActiveProject] = useState<string | null>(null);
  const [showArchive, setShowArchive] = useState(false);
  const [filter, setFilter] = useState<TaskFilter>("active");
  const [dateView, setDateView] = useState<DateView>("all");
  const [query, setQuery] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const [addInitial, setAddInitial] = useState<VoiceDraft | undefined>();
  const [editProjectsOpen, setEditProjectsOpen] = useState(false);
  const [detailTaskId, setDetailTaskId] = useState<string | null>(null);

  const searchRef = useRef<HTMLInputElement>(null);

  const activeTasks = useMemo(() => state.tasks.filter((t) => !t.done), [state.tasks]);

  const viewCounts = useMemo(() => {
    const c = (view: DateView) =>
      activeTasks.filter((t) => matchesDateView(t.date, view)).length;
    return {
      today: c("today"),
      tomorrow: c("tomorrow"),
      week: c("week"),
      overdue: c("overdue"),
      "no-date": c("no-date"),
      all: activeTasks.length,
    };
  }, [activeTasks]);

  const visibleTasks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.tasks
      .filter((t) => {
        if (showArchive) return t.done;
        if (filter === "active" && t.done) return false;
        if (activeProject && t.project !== activeProject) return false;
        if (!showArchive && dateView !== "all" && !matchesDateView(t.date, dateView)) return false;
        if (q) {
          const hay = `${t.title} ${t.desc} ${t.project} ${t.subtasks.map((s) => s.title).join(" ")}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder;
        if (a.done !== b.done) return a.done ? 1 : -1;
        const ad = a.date ? new Date(a.date).getTime() : Number.POSITIVE_INFINITY;
        const bd = b.date ? new Date(b.date).getTime() : Number.POSITIVE_INFINITY;
        if (ad !== bd) return ad - bd;
        const pa = { high: 0, medium: 1, low: 2, none: 3 }[a.priority];
        const pb = { high: 0, medium: 1, low: 2, none: 3 }[b.priority];
        if (pa !== pb) return pa - pb;
        return b.updatedAt - a.updatedAt;
      });
  }, [state.tasks, filter, showArchive, activeProject, query, dateView]);

  const activeCount = activeTasks.length;
  const doneCount = useMemo(() => state.tasks.filter((t) => t.done).length, [state.tasks]);

  const detailTask = useMemo(
    () => (detailTaskId ? state.tasks.find((t) => t.id === detailTaskId) ?? null : null),
    [detailTaskId, state.tasks],
  );

  const handleVoiceResult = useCallback(
    (text: string) => {
      let date = todayStr();
      let title = text;
      if (/завтра/i.test(text)) {
        date = tomorrowStr();
        title = text.replace(/завтра/gi, "").trim();
      } else if (/сегодня/i.test(text)) {
        title = text.replace(/сегодня/gi, "").trim();
      }
      let project = allProjects[0] ?? "Личное";
      for (const p of allProjects) {
        if (text.toLowerCase().includes(p.toLowerCase())) {
          project = p;
          break;
        }
      }
      setAddInitial({ title: title || text, date, project, color: 0 });
      setAddOpen(true);
    },
    [allProjects],
  );

  const voice = useSpeechRecognition({
    lang: "ru-RU",
    onResult: handleVoiceResult,
    onError: (msg) => showToast({ message: msg || "Не удалось распознать голос", duration: 3000 }),
  });

  useBackButton(
    useCallback((): boolean => {
      if (addOpen) {
        setAddOpen(false);
        return true;
      }
      if (editProjectsOpen) {
        setEditProjectsOpen(false);
        return true;
      }
      if (detailTaskId) {
        setDetailTaskId(null);
        return true;
      }
      if (query) {
        setQuery("");
        return true;
      }
      if (showArchive) {
        setShowArchive(false);
        return true;
      }
      if (activeProject) {
        setActiveProject(null);
        return true;
      }
      if (dateView !== "all") {
        setDateView("all");
        return true;
      }
      return false;
    }, [addOpen, editProjectsOpen, detailTaskId, query, showArchive, activeProject, dateView]),
  );

  useHotkeys(
    {
      [HOTKEYS.NEW_TASK]: (e) => {
        e.preventDefault();
        setAddInitial(undefined);
        setAddOpen(true);
      },
      [HOTKEYS.SEARCH]: (e) => {
        e.preventDefault();
        searchRef.current?.focus();
      },
      [HOTKEYS.TOGGLE_THEME]: () => toggleTheme(),
      [HOTKEYS.VOICE]: () => {
        if (!voice.supported) return;
        if (voice.listening) voice.stop();
        else voice.start();
      },
    },
    { enabled: !detailTask && !addOpen && !editProjectsOpen },
  );

  const handleOpenAdd = () => {
    setAddInitial(undefined);
    setAddOpen(true);
  };

  const handleSubmitNew = (input: Pick<Task, "title" | "project" | "date" | "color">) => {
    addTask(input);
    showToast({ message: "Задача добавлена", duration: 2000 });
  };

  const handleToggleTask = (id: string) => {
    const task = state.tasks.find((t) => t.id === id);
    if (!task) return;
    const wasRecurring = !task.done && hasRecurrence(task.recurrence) && task.date;
    toggleTask(id);
    if (wasRecurring && task.date) {
      const next = nextOccurrenceDate(task.date, task.recurrence);
      showToast({
        message: `Повтор: ${formatHumanDate(next)}`,
        duration: 3500,
      });
    }
  };

  const handleDeleteTask = (id: string) => {
    const task = state.tasks.find((t) => t.id === id);
    if (!task) return;
    const { undo } = deleteTask(id);
    if (detailTaskId === id) setDetailTaskId(null);
    showToast({
      message: `Удалена «${task.title}»`,
      action: { label: "Вернуть", onClick: undo },
      duration: 6000,
    });
  };

  const handleSelectProject = (project: string | null) => {
    setActiveProject(project);
    setShowArchive(false);
  };

  const handleToggleArchive = () => {
    setShowArchive((v) => !v);
    setActiveProject(null);
    setDateView("all");
  };

  if (detailTask) {
    return (
      <TaskDetail
        task={detailTask}
        isDark={isDark}
        projects={allProjects}
        onClose={() => setDetailTaskId(null)}
        onChange={(patch) => updateTask(detailTask.id, patch)}
        onToggleDone={() => {
          const wasRecurring =
            !detailTask.done && hasRecurrence(detailTask.recurrence) && detailTask.date;
          toggleTask(detailTask.id);
          if (wasRecurring && detailTask.date) {
            showToast({
              message: `Повтор: ${formatHumanDate(nextOccurrenceDate(detailTask.date, detailTask.recurrence))}`,
              duration: 3500,
            });
            setDetailTaskId(null);
          } else if (!detailTask.done) {
            setDetailTaskId(null);
          }
        }}
        onDelete={() => handleDeleteTask(detailTask.id)}
      />
    );
  }

  const emptyMode: "search" | "archive" | "default" = query
    ? "search"
    : showArchive
      ? "archive"
      : "default";

  const overdueBanner =
    !showArchive && dateView === "all" && activeTasks.some((t) => isOverdue(t.date));

  return (
    <div className="min-h-screen bg-app-gradient">
      <Header isDark={isDark} onToggleTheme={toggleTheme} />
      <StatsBar active={activeCount} done={doneCount} projects={allProjects.length} />
      <ProjectChips
        projects={allProjects}
        tasks={state.tasks}
        activeProject={activeProject}
        showArchive={showArchive}
        onSelectProject={handleSelectProject}
        onToggleArchive={handleToggleArchive}
        onManageProjects={() => setEditProjectsOpen(true)}
      />
      {!showArchive && (
        <>
          <ViewTabs value={dateView} onChange={setDateView} counts={viewCounts} />
          <FilterTabs value={filter} onChange={setFilter} />
        </>
      )}
      <SearchBar ref={searchRef} value={query} onChange={setQuery} />

      {overdueBanner && (
        <button
          type="button"
          onClick={() => setDateView("overdue")}
          className="mx-5 mb-3 w-[calc(100%-2.5rem)] rounded-xl border border-danger/30 bg-danger/10 px-4 py-2 text-left text-sm font-bold text-danger"
        >
          Есть просроченные задачи — показать
        </button>
      )}

      <main className="px-4 pb-32">
        {visibleTasks.length === 0 ? (
          <EmptyState mode={emptyMode} query={query} />
        ) : (
          <TaskList
            tasks={visibleTasks}
            isDark={isDark}
            onToggle={handleToggleTask}
            onOpen={(task) => setDetailTaskId(task.id)}
            onReorder={reorderTasks}
          />
        )}
      </main>

      <FloatingActions
        onAdd={handleOpenAdd}
        onVoiceStart={voice.start}
        onVoiceStop={voice.stop}
        listening={voice.listening}
        voiceSupported={voice.supported}
      />

      <AddTaskModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onSubmit={handleSubmitNew}
        projects={allProjects}
        isDark={isDark}
        {...(addInitial ? { initial: addInitial } : {})}
      />

      <EditProjectsModal
        open={editProjectsOpen}
        onClose={() => setEditProjectsOpen(false)}
        projects={state.projects}
        tasks={state.tasks}
        onRename={(oldName, newName) =>
          dispatch({ type: "RENAME_PROJECT", oldName, newName })
        }
        onDelete={(name) => {
          dispatch({ type: "DELETE_PROJECT", name });
          if (activeProject === name) setActiveProject(null);
        }}
        onAdd={(name) => dispatch({ type: "ADD_PROJECT", name })}
      />

      <Toaster />
    </div>
  );
}
