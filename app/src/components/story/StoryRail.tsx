import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { SceneId } from "../../data/story-manifest";
import { cardsAtScene, type WallCard } from "../../data/story";

/* Only statuses that carry meaning get a stamp. A question that has simply
   been raised, or one that was parked, reads as plain — the note itself is
   the statement; stamping everything made the wall shout. */
const STATUS_CLASS: Record<string, string> = {
  reframed: "bg-teal/15 text-teal-deep",
  prioritised: "bg-moss/20 text-moss-deep",
  answered: "bg-moss/20 text-moss-deep",
  discarded: "bg-ink/8 text-ink-soft line-through",
  open: "bg-plum/10 text-plum",
};

/** Statuses that render no stamp at all. */
const UNSTAMPED = new Set(["raised", "parked"]);

/**
 * The question wall, split into two columns flanking the video. Notes are
 * dealt alternately left/right so the columns stay balanced as each scene
 * reveals more. No note is ever removed: the wall only grows, which is what
 * makes the inquiry trail visible.
 *
 * On narrow screens both columns drop below the player (the parent grid
 * orders the video first) without duplicating any note in the DOM.
 */
export default function StoryRail({ scene }: { scene: SceneId }) {
  const cards = cardsAtScene(scene);
  const reduced = useReducedMotion();
  const left = cards.filter((_, i) => i % 2 === 0);
  const right = cards.filter((_, i) => i % 2 === 1);

  return (
    <>
      <NoteColumn
        side="left"
        cards={left}
        empty={cards.length === 0}
        reduced={!!reduced}
      />
      <NoteColumn side="right" cards={right} empty={false} reduced={!!reduced} />
    </>
  );
}

function NoteColumn({
  side,
  cards,
  empty,
  reduced,
}: {
  side: "left" | "right";
  cards: WallCard[];
  empty: boolean;
  reduced: boolean;
}) {
  return (
    <aside
      aria-label={`Questions ${side === "left" ? "on the left" : "on the right"}`}
      className={`flex min-w-0 flex-col gap-2 ${
        side === "left" ? "lg:col-start-1 lg:row-start-1" : "lg:col-start-3 lg:row-start-1"
      }`}
    >
      <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-teal-deep">
        {side === "left" ? "Questions on the wall" : "…continued"}
      </p>

      {empty && side === "left" && (
        <p className="rounded-xl border border-dashed border-ink/15 px-3 py-6 text-center text-sm italic text-ink-soft">
          No questions raised yet.
        </p>
      )}

      <AnimatePresence initial={false}>
        {cards.map((q, i) => {
          // Settled questions stay on the wall but fade back, so the live
          // ones read first while the trail of what was answered stays visible.
          const settled = q.status === "answered" || q.status === "discarded";
          return (
          <motion.article
            key={q.id}
            layout={!reduced}
            initial={reduced ? false : { opacity: 0, x: side === "left" ? -12 : 12, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={reduced ? undefined : { opacity: 0, scale: 0.96 }}
            transition={reduced ? { duration: 0 } : { duration: 0.28, ease: "easeOut" }}
            style={{ rotate: `${(i + (side === "left" ? 0 : 1)) % 2 === 0 ? -1.1 : 1.1}deg` }}
            className={`story-note rounded-md border border-note-edge p-3 shadow-sm ${
              settled ? "bg-note/45 opacity-75" : "bg-note"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-display text-[11px] font-bold text-plum">{q.id}</span>
              {!UNSTAMPED.has(q.status) && STATUS_CLASS[q.status] && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide ${STATUS_CLASS[q.status]}`}
                >
                  {q.status}
                </span>
              )}
            </div>
            <p
              className={`mt-1 text-[13px] leading-snug ${
                settled ? "text-ink-soft line-through decoration-ink/40" : "text-ink"
              }`}
            >
              {q.text}
            </p>
            {q.reframedAs && (
              <p className="mt-1 text-[12px] italic leading-snug text-ink-soft">
                now: {q.reframedAs}
              </p>
            )}
            {q.outcome && (
              <p className="mt-1.5 border-t border-ink/10 pt-1 text-[11px] leading-snug text-ink-soft">
                <span className="font-semibold text-teal-deep">
                  {q.status === "discarded" ? "dropped: " : "→ "}
                </span>
                {q.outcome}
              </p>
            )}
            <p className="mt-1.5 text-[10px] text-ink-soft">
              {q.fromId && <span className="mr-2">↳ from {q.fromId}</span>}
              {q.owner && <span>{q.owner}</span>}
            </p>
            {settled && (
              <span className="sr-only">
                {q.status === "discarded" ? "Discarded" : "Answered"}
              </span>
            )}
          </motion.article>
          );
        })}
      </AnimatePresence>
    </aside>
  );
}
