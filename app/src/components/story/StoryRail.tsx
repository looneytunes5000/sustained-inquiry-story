import { BIG_QUESTION, PARKED_NOTES, type SceneId } from "../../data/story-manifest";
import { cardsAtScene } from "../../data/story";

const STATUS_LABEL: Record<string, string> = {
  raised: "raised",
  reframed: "reframed",
  prioritised: "prioritised",
  parked: "parked",
  answered: "answered",
  discarded: "discarded",
  open: "open",
};

const STATUS_CLASS: Record<string, string> = {
  raised: "bg-ink/8 text-ink-soft",
  reframed: "bg-teal/15 text-teal-deep",
  prioritised: "bg-moss/20 text-moss-deep",
  parked: "bg-orange/20 text-orange-deep",
  answered: "bg-moss/20 text-moss-deep",
  discarded: "bg-ink/8 text-ink-soft line-through",
  open: "bg-plum/10 text-plum",
};

/**
 * The NTK wall. Shows only what is true at this scene — no spoilers — and
 * never removes a question, so "parked, not dropped" is visible.
 */
export default function StoryRail({ scene }: { scene: SceneId }) {
  const cards = cardsAtScene(scene);
  const showParked = scene >= 5;

  return (
    <section aria-label="Questions the class has raised" className="flex h-full flex-col">
      <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-teal-deep">
        Questions on the wall
      </p>

      <article className="rounded-lg border-l-4 border-marker bg-cream-deep/70 p-3">
        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-orange-deep">
          Big Question
        </p>
        <p className="mt-1 font-display text-[13px] leading-snug text-ink">{BIG_QUESTION}</p>
      </article>

      <div className="mt-3 flex-1 space-y-2 overflow-y-auto pr-1">
        {cards.length === 0 && (
          <p className="px-1 py-6 text-sm italic text-ink-soft">No questions raised yet.</p>
        )}

        {cards.map((q, i) => (
          <article
            key={q.id}
            className="story-note rounded-md border border-note-edge bg-note p-3 shadow-sm"
            style={{ rotate: `${i % 2 === 0 ? -1.2 : 1.1}deg` }}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-display text-[11px] font-bold text-plum">{q.id}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide ${
                  STATUS_CLASS[q.status] ?? STATUS_CLASS.raised
                }`}
              >
                {STATUS_LABEL[q.status] ?? q.status}
              </span>
            </div>
            <p className="mt-1 text-[13px] leading-snug text-ink">{q.text}</p>
            {q.reframedAs && (
              <p className="mt-1 text-[12px] italic leading-snug text-ink-soft">
                now: {q.reframedAs}
              </p>
            )}
            <p className="mt-1.5 text-[10px] text-ink-soft">
              {q.fromId && <span className="mr-2">↳ from {q.fromId}</span>}
              {q.owner && <span>{q.owner}</span>}
            </p>
          </article>
        ))}

        {showParked && (
          <div className="pt-1">
            <p className="mb-1.5 text-[9px] font-bold uppercase tracking-[0.16em] text-ink-soft">
              Parked notes (not in the log)
            </p>
            <ul className="space-y-1">
              {PARKED_NOTES.map((note) => (
                <li
                  key={note}
                  className="rounded border border-ink/10 bg-white/60 px-2 py-1 text-[11px] text-ink-soft"
                >
                  {note}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
