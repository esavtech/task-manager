import { cn } from "../lib/cn";
import { MicIcon, PlusIcon, StopIcon } from "./Icon";

interface Props {
  onAdd: () => void;
  onVoiceStart: () => void;
  onVoiceStop: () => void;
  listening: boolean;
  voiceSupported: boolean;
}

export function FloatingActions({
  onAdd,
  onVoiceStart,
  onVoiceStop,
  listening,
  voiceSupported,
}: Props) {
  return (
    <>
      {voiceSupported && (
        <button
          type="button"
          onClick={listening ? onVoiceStop : onVoiceStart}
          aria-label={listening ? "Остановить запись" : "Голосовой ввод"}
          aria-pressed={listening}
          title="Голосовой ввод (V)"
          className={cn(
            "fixed bottom-7 left-5 z-[100] grid h-14 w-14 place-items-center rounded-2xl border transition",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
            listening
              ? "animate-pulse-mic border-transparent bg-gradient-to-br from-danger to-rose-700 text-white"
              : "border-border bg-surface text-accent shadow-lg hover:scale-105",
          )}
        >
          {listening ? <StopIcon size={22} /> : <MicIcon size={22} />}
        </button>
      )}

      <button
        type="button"
        onClick={onAdd}
        aria-label="Новая задача"
        title="Новая задача (N)"
        className="fixed bottom-7 right-5 z-[100] grid h-14 w-14 place-items-center rounded-2xl border-none bg-btn-gradient text-white shadow-[0_6px_24px_rgba(100,80,140,0.35)] transition hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <PlusIcon size={24} />
      </button>
    </>
  );
}
