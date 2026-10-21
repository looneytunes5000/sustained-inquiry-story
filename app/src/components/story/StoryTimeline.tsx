import { Lock } from "lucide-react";
import {
  PENDING_STAGES,
  STORY_SCENES,
  STAGE_GROUPS,
  type SceneId,
} from "../../data/story-manifest";
import { isSceneUnlocked } from "../../data/story";

/**
 * Horizontal thumbnail timeline. Deliberately a <nav> of buttons rather than a
 * tablist: Left/Right are reserved for previous/next scene globally, which a
 * roving-tabindex tablist would swallow. Locks stay visible so the arc reads
 * from the start; only reached scenes are clickable.
 */
export default function StoryTimeline({
  current,
  furthest,
  onSelect,
  onLockedSelect,
}: {
  current: SceneId;
  furthest: SceneId;
  onSelect: (scene: SceneId) => void;
  onLockedSelect: (scene: SceneId) => void;
}) {
  return (
    <nav aria-label="Story timeline" className="no-print">
      <div className="mb-2 flex gap-2 px-1">
        {STAGE_GROUPS.map((g) => (
          <span
            key={g.stage}
            className="text-[10px] font-bold uppercase tracking-[0.18em] text-teal-deep"
            style={{ flex: g.sceneIds.length }}
          >
            {g.stage}
          </span>
        ))}
        <span className="flex-[3] text-[10px] font-bold uppercase tracking-[0.18em] text-ink-soft/60">
          In production
        </span>
      </div>

      <ol className="relative flex snap-x snap-mandatory items-start gap-2 overflow-x-auto pb-2">
        {/* the line */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-0 right-0 top-7 -z-0 h-0.5 bg-ink/10"
        />
        {STORY_SCENES.map((scene) => {
          const unlocked = isSceneUnlocked(scene.id, furthest);
          const isCurrent = scene.id === current;
          return (
            <li key={scene.id} className="relative z-10 snap-start">
              <button
                type="button"
                aria-label={`Scene ${scene.id}, ${scene.title}`}
                aria-current={isCurrent ? "step" : undefined}
                aria-disabled={!unlocked}
                onClick={() => (unlocked ? onSelect(scene.id) : onLockedSelect(scene.id))}
                className={`group flex w-24 flex-col items-center gap-1 rounded-lg p-1 transition-colors ${
                  isCurrent ? "bg-teal/10 ring-2 ring-teal" : "hover:bg-cream-deep/60"
                } ${unlocked ? "" : "opacity-50"}`}
              >
                <span className="relative block h-14 w-full overflow-hidden rounded-md border border-ink/10 bg-cream-deep">
                  {unlocked ? (
                    <img
                      src={scene.image}
                      alt=""
                      className="size-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <span className="grid size-full place-items-center text-ink-soft">
                      <Lock size={16} aria-hidden="true" />
                    </span>
                  )}
                </span>
                <span className="font-display text-[11px] font-semibold text-plum">
                  {String(scene.id).padStart(2, "0")}
                </span>
              </button>
            </li>
          );
        })}

        {PENDING_STAGES.map((p) => (
          <li
            key={p.stage}
            aria-hidden="true"
            className="relative z-10 w-24 flex-col items-center gap-1 p-1 opacity-35"
          >
            <span className="flex h-14 w-full items-center justify-center rounded-md border border-dashed border-ink/25 text-[9px] font-bold uppercase tracking-wide text-ink-soft">
              pending
            </span>
            <span className="font-display text-[11px] text-ink-soft">{p.label}</span>
          </li>
        ))}
      </ol>
    </nav>
  );
}
