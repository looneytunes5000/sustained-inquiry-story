import type { ReactNode } from "react";
import { Captions, Pause, Play, RotateCcw, Volume2, VolumeX, X } from "lucide-react";

const fmt = (s: number) => {
  if (!Number.isFinite(s)) return "0:00";
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${String(sec).padStart(2, "0")}`;
};

function IconButton({
  label,
  onClick,
  pressed,
  children,
}: {
  label: string;
  onClick: () => void;
  pressed?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      onClick={onClick}
      className="grid size-10 place-items-center rounded-full text-ink-soft transition-colors hover:bg-cream-deep hover:text-plum aria-pressed:text-plum"
    >
      {children}
    </button>
  );
}

export default function StoryPlayer({
  playing,
  muted,
  captions,
  onTogglePlay,
  onReplay,
  onToggleMute,
  onToggleCaptions,
  onExit,
  elapsed,
  duration,
}: {
  playing: boolean;
  muted: boolean;
  captions: boolean;
  onTogglePlay: () => void;
  onReplay: () => void;
  onToggleMute: () => void;
  onToggleCaptions: () => void;
  onExit: () => void;
  elapsed: number;
  duration: number;
}) {
  const pct = duration > 0 ? Math.min(100, (elapsed / duration) * 100) : 0;

  return (
    <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-ink/10 bg-white px-2 py-1.5 shadow-sm">
      <IconButton label={playing ? "Pause" : "Play"} onClick={onTogglePlay}>
        {playing ? <Pause size={18} /> : <Play size={18} />}
      </IconButton>
      <IconButton label="Replay this scene" onClick={onReplay}>
        <RotateCcw size={16} />
      </IconButton>

      <div className="mx-1 flex min-w-24 flex-1 items-center gap-2">
        <span className="text-[11px] tabular-nums text-ink-soft">{fmt(elapsed)}</span>
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink/10">
          <div className="h-full rounded-full bg-teal" style={{ width: `${pct}%` }} />
        </div>
        <span className="text-[11px] tabular-nums text-ink-soft">{fmt(duration)}</span>
      </div>

      <IconButton label={captions ? "Hide captions" : "Show captions"} onClick={onToggleCaptions} pressed={captions}>
        <Captions size={17} />
      </IconButton>
      <IconButton label={muted ? "Unmute" : "Mute"} onClick={onToggleMute} pressed={muted}>
        {muted ? <VolumeX size={17} /> : <Volume2 size={17} />}
      </IconButton>
      <IconButton label="Exit the story" onClick={onExit}>
        <X size={17} />
      </IconButton>
    </div>
  );
}
