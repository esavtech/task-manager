import { forwardRef } from "react";
import { SearchIcon, XIcon } from "./Icon";

interface Props {
  value: string;
  onChange: (v: string) => void;
}

export const SearchBar = forwardRef<HTMLInputElement, Props>(function SearchBar(
  { value, onChange },
  ref,
) {
  return (
    <div className="px-5 pb-3">
      <label className="relative block">
        <span className="sr-only">Поиск задач</span>
        <SearchIcon
          size={16}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-sub"
        />
        <input
          ref={ref}
          type="search"
          value={value}
          placeholder="Поиск… (нажмите /)"
          onChange={(e) => onChange(e.target.value)}
          className="w-full rounded-2xl border border-border bg-surface-alt py-2.5 pl-9 pr-9 text-sm font-medium text-text placeholder:text-text-sub focus:border-accent focus:outline-none"
        />
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            aria-label="Очистить поиск"
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1 text-text-sub hover:text-text"
          >
            <XIcon size={14} />
          </button>
        )}
      </label>
    </div>
  );
});
