import { ArrowRight, RotateCcw } from "lucide-react";
import { BIG_QUESTION, END_CARD, NTK_QUESTIONS } from "../../data/story-manifest";

/** Deliberate ending: restates the big question, names what stays constant,
 *  and hands over the full Q1–Q14 trail (the only place spoilers appear). */
export default function StoryEndCard({
  onReplay,
  onExit,
}: {
  onReplay: () => void;
  onExit: () => void;
}) {
  return (
    <section aria-label="Story end" className="mx-auto max-w-3xl py-10">
      <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-orange-deep">
        End of the prototype
      </p>
      <h2 className="mt-3 font-display text-3xl leading-tight text-plum sm:text-4xl">
        {END_CARD.heading}
      </h2>
      <div className="mt-4 rounded-lg border-l-4 border-marker bg-cream-deep/70 p-4">
        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-orange-deep">
          Big Question
        </p>
        <p className="mt-1 font-display text-base leading-snug text-ink">{BIG_QUESTION}</p>
        <p className="mt-2 text-sm text-ink-soft">{END_CARD.line}</p>
      </div>

      <h3 className="mt-8 font-display text-xl text-plum">The final question trail</h3>
      <p className="mt-1 text-sm text-ink-soft">
        Where each question ended up — the part the six scenes don't show yet.
      </p>
      <ol className="mt-3 divide-y divide-ink/10 rounded-xl border border-ink/10 bg-white">
        {NTK_QUESTIONS.map((q) => (
          <li key={q.id} className="flex gap-3 px-4 py-2.5">
            <span className="w-8 shrink-0 font-display text-xs font-bold text-plum">{q.id}</span>
            <span className="text-[13px] leading-snug text-ink">{q.text}</span>
            {q.owner && (
              <span className="ml-auto shrink-0 text-[11px] text-ink-soft">{q.owner}</span>
            )}
          </li>
        ))}
      </ol>

      <div className="mt-8 flex flex-wrap items-center gap-4">
        <button
          type="button"
          onClick={onReplay}
          className="inline-flex items-center gap-2 rounded-xl bg-teal-deep px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-teal-deep/90"
        >
          <RotateCcw size={16} aria-hidden="true" /> Watch again
        </button>
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-2 text-sm font-medium text-ink-soft underline decoration-ink/30 underline-offset-4 hover:text-plum"
        >
          Back to the app <ArrowRight size={16} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
