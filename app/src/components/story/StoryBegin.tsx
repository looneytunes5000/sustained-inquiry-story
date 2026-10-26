import { useReducedMotion } from "framer-motion";
import { Play } from "lucide-react";

/** Begin gate: the user gesture browsers require before narration may play,
 *  plus the expectations and the resume fork.
 *
 *  The opening clip autoplays on a loop. Browsers only allow that while the
 *  element is muted, so it starts silent with native controls left in place
 *  for anyone who wants sound. Visitors who asked their system for reduced
 *  motion get a still poster and press play themselves. */
export default function StoryBegin({
  resumeFrom,
  onBegin,
  onRestart,
}: {
  resumeFrom: number | null;
  onBegin: () => void;
  onRestart: () => void;
}) {
  const reduced = useReducedMotion();

  return (
    <div className="mx-auto max-w-2xl py-10 text-center">
      <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-orange-deep">
        Sustained inquiry · the opening
      </p>
      <video
        src="/story/opening.mp4"
        autoPlay={!reduced}
        loop
        muted
        controls
        playsInline
        preload="auto"
        aria-label="Story opening"
        className="mx-auto mt-5 w-full max-w-xl overflow-hidden rounded-xl border border-ink/10 bg-black shadow-md"
      />
      <p className="mt-1.5 text-[11px] text-ink-soft">
        {reduced ? "Press play to watch the opening." : "Sound is off until you press Begin."}
      </p>
      <h2 className="mt-3 font-display text-4xl leading-tight text-plum">
        Would you let your brother swim there?
      </h2>
      <p className="mt-4 text-[15px] leading-relaxed text-ink-soft">
        One class, one driving question, fifteen scenes. Watch their questions change as
        they go — the big question never does.
      </p>
      <div className="mt-8 flex flex-col items-center gap-3">
        {resumeFrom ? (
          <>
            <button
              type="button"
              onClick={onBegin}
              className="inline-flex items-center gap-2 rounded-xl bg-teal-deep px-7 py-3 text-base font-semibold text-white shadow-sm hover:bg-teal-deep/90"
            >
              <Play size={18} aria-hidden="true" /> Continue from scene {resumeFrom}
            </button>
            <button
              type="button"
              onClick={onRestart}
              className="text-sm font-medium text-ink-soft underline decoration-ink/30 underline-offset-4 hover:text-plum"
            >
              Start from the beginning
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={onBegin}
            className="inline-flex items-center gap-2 rounded-xl bg-teal-deep px-7 py-3 text-base font-semibold text-white shadow-sm hover:bg-teal-deep/90"
          >
            <Play size={18} aria-hidden="true" /> Begin
          </button>
        )}
      </div>
      <p className="mt-6 text-xs text-ink-soft">About 3 minutes</p>
    </div>
  );
}
