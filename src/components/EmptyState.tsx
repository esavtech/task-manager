interface Props {
  mode: "archive" | "search" | "default";
  query?: string;
}

export function EmptyState({ mode, query }: Props) {
  if (mode === "search") {
    return (
      <div className="px-5 py-12 text-center text-text-sub">
        <div className="mb-3 text-5xl" aria-hidden>
          🔍
        </div>
        <div className="mb-1.5 font-extrabold text-text">Ничего не найдено</div>
        <div className="text-sm">
          По запросу <span className="font-bold text-accent">«{query}»</span> задач нет
        </div>
      </div>
    );
  }

  if (mode === "archive") {
    return (
      <div className="px-5 py-12 text-center text-text-sub">
        <div className="mb-3 text-5xl" aria-hidden>
          📭
        </div>
        <div className="mb-1.5 font-extrabold text-text">Архив пуст</div>
        <div className="text-sm">Выполненные задачи появятся здесь</div>
      </div>
    );
  }

  return (
    <div className="px-5 py-12 text-center text-text-sub">
      <div className="mb-3 text-5xl" aria-hidden>
        ✨
      </div>
      <div className="mb-1.5 font-extrabold text-text">Задач нет</div>
      <div className="text-sm">
        Нажмите <kbd className="kbd">N</kbd> или <span aria-hidden>+</span>, чтобы добавить задачу
      </div>
    </div>
  );
}
