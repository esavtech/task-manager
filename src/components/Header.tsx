import { MoonIcon, SunIcon } from "./Icon";
import { todayHeaderRu } from "../lib/date";

interface Props {
  isDark: boolean;
  onToggleTheme: () => void;
}

export function Header({ isDark, onToggleTheme }: Props) {
  return (
    <header className="flex items-center justify-between px-5 pb-3 pt-6">
      <div>
        <h1 className="bg-title-gradient bg-clip-text text-[26px] font-black leading-none tracking-tight text-transparent">
          Мои задачи
        </h1>
        <p className="mt-1 text-xs font-medium text-text-sub first-letter:uppercase">
          {todayHeaderRu()}
        </p>
      </div>
      <button
        type="button"
        onClick={onToggleTheme}
        aria-label={isDark ? "Включить светлую тему" : "Включить тёмную тему"}
        title="Переключить тему (T)"
        className="grid h-10 w-10 place-items-center rounded-xl border border-border bg-surface text-text-sub transition hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        {isDark ? <MoonIcon size={18} /> : <SunIcon size={18} />}
      </button>
    </header>
  );
}
