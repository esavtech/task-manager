import { ArchiveIcon, SettingsIcon } from "./Icon";
import { Chip } from "./Chip";
import type { Task } from "../types";

interface Props {
  projects: string[];
  tasks: Task[];
  activeProject: string | null;
  showArchive: boolean;
  onSelectProject: (project: string | null) => void;
  onToggleArchive: () => void;
  onManageProjects: () => void;
}

export function ProjectChips({
  projects,
  tasks,
  activeProject,
  showArchive,
  onSelectProject,
  onToggleArchive,
  onManageProjects,
}: Props) {
  return (
    <div className="scrollbar-none flex gap-2 overflow-x-auto px-5 pb-3">
      <Chip active={!activeProject && !showArchive} onClick={() => onSelectProject(null)}>
        Все
      </Chip>

      {projects.map((p) => {
        const count = tasks.filter((t) => t.project === p && !t.done).length;
        return (
          <Chip
            key={p}
            active={activeProject === p && !showArchive}
            onClick={() => onSelectProject(p)}
          >
            <span>#{p}</span>
            {count > 0 && <span className="ml-1 text-[11px] opacity-70">{count}</span>}
          </Chip>
        );
      })}

      <Chip onClick={onManageProjects} aria-label="Управление проектами" className="opacity-80">
        <SettingsIcon size={14} />
      </Chip>

      <Chip active={showArchive} onClick={onToggleArchive} className="gap-1">
        <span className="inline-flex items-center gap-1">
          <ArchiveIcon size={14} />
          Архив
        </span>
      </Chip>
    </div>
  );
}
