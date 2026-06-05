interface Stat {
  label: string;
  value: number;
  tone: "accent" | "success" | "muted";
}

interface Props {
  active: number;
  done: number;
  projects: number;
}

const TONE_CLASS: Record<Stat["tone"], string> = {
  accent: "text-accent",
  success: "text-success",
  muted: "text-text-sub",
};

export function StatsBar({ active, done, projects }: Props) {
  const stats: Stat[] = [
    { label: "активных", value: active, tone: "accent" },
    { label: "выполнено", value: done, tone: "success" },
    { label: "проектов", value: projects, tone: "muted" },
  ];

  return (
    <div className="flex gap-2.5 px-5 pb-3">
      {stats.map((s) => (
        <div
          key={s.label}
          className="flex-1 rounded-2xl border border-border bg-surface px-3.5 py-2.5 backdrop-blur"
        >
          <div className={`text-[21px] font-black leading-none ${TONE_CLASS[s.tone]}`}>
            {s.value}
          </div>
          <div className="mt-0.5 text-[11px] text-text-sub">{s.label}</div>
        </div>
      ))}
    </div>
  );
}
