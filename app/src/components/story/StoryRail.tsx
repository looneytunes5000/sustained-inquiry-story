import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Pin } from "lucide-react";
import { PRIORITY_QUESTION_IDS, type SceneId } from "../../data/story-manifest";
import { cardsAtScene, type WallCard } from "../../data/story";

/* Only statuses that carry meaning get a stamp. A question that has simply
   been raised, or one that was parked, reads as plain — the note itself is
   the statement. */
const STATUS_CLASS: Record<string, string> = {
  reframed: "bg-teal/15 text-teal-deep",
  prioritised: "bg-moss/20 text-moss-deep",
  answered: "bg-moss/20 text-moss-deep",
  discarded: "bg-ink/8 text-ink-soft line-through",
  open: "bg-plum/10 text-plum",
};

const UNSTAMPED = new Set(["raised", "parked"]);
const PRIORITY = new Set(PRIORITY_QUESTION_IDS);

/**
 * The wall: one column beside the video.
 *
 * It has two zones, and the split is the point of the layout. The three
 * questions the team actually chose sit pinned at the top, always in the same
 * order, so the viewer can watch those three evolve while everything else
 * scrolls past as context underneath. Reading down the pinned block answers
 * "what are we actually chasing?"; reading the ripple below answers "what did
 * we move past to get here?".
 *
 * Within a zone, new notes are appended and settled ones dim in place, so the
 * wall grows rather than replaces — the trail is the teaching content.
 */
export default function StoryRail({ scene }: { scene: SceneId }) {
  const cards = cardsAtScene(scene);
  const reduced = useReducedMotion();

  const pinned = PRIORITY_QUESTION_IDS.map((id) => cards.find((c) => c.id === id)).filter(
    (c): c is WallCard => Boolean(c),
  );
  const rest = cards.filter((c) => !PRIORITY.has(c.id));

  return (
    <aside
      aria-label="Questions on the wall"
      className="flex min-w-0 flex-col gap-3 lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)]"
    >
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="font-display text-sm font-semibold text-plum">On the wall</h2>
        <span className="text-[11px] tabular-nums text-ink-soft">
          {cards.length} question{cards.length === 1 ? "" : "s"}
        </span>
      </div>

      {cards.length === 0 && (
        <p className="rounded-xl border border-dashed border-ink/15 px-3 py-8 text-center text-sm italic text-ink-soft">
          Nothing on the wall yet.
        </p>
      )}

      {pinned.length > 0 && (
        <section aria-label="The three prioritised questions" className="shrink-0">
          <p className="mb-1.5 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-moss-deep">
            <Pin size={11} aria-hidden="true" /> The three we chose
          </p>
          <div className="relative space-y-2 border-l-2 border-moss/40 pl-2.5">
            <AnimatePresence initial={false}>
              {pinned.map((q, i) => (
                <Note key={q.id} card={q} index={i} reduced={!!reduced} pinned={true} />
              ))}
            </AnimatePresence>
          </div>
        </section>
      )}

      {rest.length > 0 && (
        <section aria-label="Other questions raised" className="min-h-0 flex-1">
          <p className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-ink-soft">
            {pinned.length > 0 ? "Everything else raised" : "Raised so far"}
          </p>
          <div className="space-y-2 overflow-y-auto pr-1">
            <AnimatePresence initial={false}>
              {rest.map((q, i) => (
                <Note key={q.id} card={q} index={i} reduced={!!reduced} pinned={false} />
              ))}
            </AnimatePresence>
          </div>
        </section>
      )}
    </aside>
  );
}

function Note({
  card: q,
  index,
  reduced,
  pinned,
}: {
  card: WallCard;
  index: number;
  reduced: boolean;
  pinned: boolean;
}) {
  // Settled questions stay on the wall but fade back, so the live ones read
  // first while the trail of what was answered stays visible.
  const settled = q.status === "answered" || q.status === "discarded";
  const tilt = (index % 2 === 0 ? -1 : 1) * (pinned ? 0.8 : 1.1);

  return (
    <motion.article
      layout={!reduced}
      initial={reduced ? false : { opacity: 0, x: 14, scale: 0.96 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={reduced ? undefined : { opacity: 0, scale: 0.96 }}
      transition={reduced ? { duration: 0 } : { duration: 0.28, ease: "easeOut" }}
      style={{ rotate: `${tilt}deg` }}
      className={`story-note rounded-md border p-2.5 shadow-sm ${
        settled ? "border-ink/15 bg-note/45 opacity-75" : "border-note-edge bg-note"
      } ${pinned && !settled ? "ring-1 ring-moss/40" : ""}`}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="font-display text-[11px] font-bold text-plum">{q.id}</span>
        {!UNSTAMPED.has(q.status) && STATUS_CLASS[q.status] && (
          <span
            className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide ${STATUS_CLASS[q.status]}`}
          >
            {q.status}
          </span>
        )}
      </div>
      <p
        className={`mt-0.5 text-[12.5px] leading-snug ${
          settled ? "text-ink-soft line-through decoration-ink/40" : "text-ink"
        }`}
      >
        {q.text}
      </p>
      {q.reframedAs && (
        <p className="mt-1 text-[11px] italic leading-snug text-ink-soft">now: {q.reframedAs}</p>
      )}
      {q.outcome && (
        <p className="mt-1 border-t border-ink/10 pt-1 text-[10.5px] leading-snug text-ink-soft">
          <span className="font-semibold text-teal-deep">
            {q.status === "discarded" ? "dropped: " : "→ "}
          </span>
          {q.outcome}
        </p>
      )}
      <p className="mt-1 text-[9.5px] text-ink-soft">
        {q.fromId && <span className="mr-2">↳ from {q.fromId}</span>}
        {q.owner && <span>{q.owner}</span>}
      </p>
      {settled && (
        <span className="sr-only">{q.status === "discarded" ? "Discarded" : "Answered"}</span>
      )}
    </motion.article>
  );
}
