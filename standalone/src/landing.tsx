/* Landing for the standalone site: the workshop's three activities, in order —
 * story, then QFT, then SIFT.
 *
 * The masthead names the page and its order before the first image, so a
 * visitor arriving cold knows what this is. Only track 1 carries a filled
 * call to action; QFT and SIFT are outline links, which makes the page read as
 * a sequence with one place to start. The brand's diagonal cut is the step
 * from watching to practising: the story sits above the cut on one of its own
 * scene stills; QFT and SIFT sit below on the cream panels. The cut draws in
 * once on load (see .landing-cut in styles.css).
 */
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ArrowRight } from "lucide-react";
import "./styles.css";
import { assetUrl } from "../../app/src/data/asset";

const BASE = import.meta.env.BASE_URL;

const QFT_STEPS = [
  ["1", "QFocus", "state a focus, not a question"],
  ["2", "Produce", "ask as many as you can, change nothing"],
  ["3", "Improve", "sort open from closed, then switch them"],
  ["4", "Prioritise", "choose the three that matter most"],
  ["5", "Reflect", "name what you learned about questions"],
] as const;

const SIFT_MOVES = [
  ["S", "Stop"],
  ["I", "Investigate the source"],
  ["F", "Find better coverage"],
  ["T", "Trace to the original"],
] as const;

function Landing() {
  return (
    <main className="flex min-h-dvh flex-col bg-cream-deep">
      <header className="mx-auto w-full max-w-6xl px-5 pt-6 pb-6 sm:px-8 sm:pt-8 sm:pb-7">
        <h1 className="font-display text-2xl leading-tight tracking-[-0.01em] text-ink sm:text-3xl">
          Ease the Way for Effective PBL Inquiry Process
        </h1>
        <p className="mt-1.5 text-sm text-ink-soft">
          Three activities, in this order. PBL Facilitation Series · Centre for
          Learning and Teaching.
        </p>
      </header>

      <section
        aria-labelledby="track-1"
        className="landing-cut relative isolate z-10 overflow-hidden bg-ink text-cream"
      >
        <img
          src={assetUrl("/story/scene-01.jpg")}
          alt=""
          className="absolute inset-0 -z-20 size-full object-cover object-[92%_50%] lg:object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-ink/80 lg:bg-transparent lg:bg-linear-to-r lg:from-ink/95 lg:via-ink/80 lg:to-ink/15"
        />

        <div className="mx-auto grid max-w-6xl grid-cols-[auto_minmax(0,1fr)] gap-x-5 px-5 pt-12 pb-[calc(var(--cut)+3rem)] sm:gap-x-8 sm:px-8 sm:pt-16 lg:pt-20 lg:pb-[calc(var(--cut)+2rem)]">
          <span
            aria-hidden="true"
            className="font-display text-7xl leading-[0.8] text-orange sm:text-8xl lg:text-9xl"
          >
            1
          </span>
          <div className="max-w-xl">
            <h2
              id="track-1"
              className="font-display text-4xl leading-[1.05] tracking-[-0.02em] text-cream sm:text-5xl lg:text-6xl"
            >
              <span className="sr-only">Activity 1: </span>
              Would you let your brother swim there?
            </h2>
            <p className="mt-5 max-w-[56ch] text-base leading-relaxed text-cream/90 sm:text-lg">
              Watch a class carry one driving question through QFT, gathering
              and critique — and watch their questions change as they go.
            </p>
            <a
              href={`${BASE}story/`}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-cream px-6 py-3 font-semibold text-ink transition-colors hover:bg-white"
            >
              Watch the story <ArrowRight size={18} aria-hidden="true" />
            </a>
            <p className="mt-3 text-sm text-cream/85">
              Start here · about 4 min · no sign-in
            </p>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="track-2"
        className="-mt-(--cut) pt-[calc(var(--cut)+2.5rem)] pb-12 sm:pb-16"
      >
        <div className="mx-auto grid max-w-6xl grid-cols-[auto_minmax(0,1fr)] gap-x-5 px-5 sm:gap-x-8 sm:px-8">
          <span
            aria-hidden="true"
            className="font-display text-7xl leading-[0.8] text-maroon sm:text-8xl lg:text-9xl"
          >
            2
          </span>
          <div className="max-w-xl">
            <h2
              id="track-2"
              className="font-display text-4xl leading-[1.05] tracking-[-0.02em] text-ink sm:text-5xl"
            >
              <span className="sr-only">Activity 2: </span>
              Question Formulation Technique
            </h2>
            <p className="mt-4 max-w-[56ch] text-base leading-relaxed text-ink sm:text-lg">
              Learn the five-step routine that turns one stimulus into a wall of
              student questions — the rules, the tips, and a clip for each step.
            </p>
            <h3 className="mt-6 text-sm font-semibold text-ink">The five steps</h3>
            <ol className="mt-3 grid gap-y-2.5">
              {QFT_STEPS.map(([n, step, gloss]) => (
                <li key={n} className="flex items-baseline gap-3">
                  <span
                    aria-hidden="true"
                    className="w-5 shrink-0 font-display text-2xl leading-none text-maroon"
                  >
                    {n}
                  </span>
                  <span className="text-base text-ink">
                    <span className="font-semibold">{step}</span>
                    <span className="text-ink-soft"> — {gloss}</span>
                  </span>
                </li>
              ))}
            </ol>
            <a
              href={`${BASE}qft/`}
              className="mt-6 inline-flex items-center gap-2 rounded-xl border border-maroon px-6 py-3 font-semibold text-maroon transition-colors hover:bg-maroon/10"
            >
              Learn QFT <ArrowRight size={18} aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      <section aria-labelledby="track-3" className="flex-1 bg-cream">
        <div className="mx-auto grid max-w-6xl grid-cols-[auto_minmax(0,1fr)] gap-x-5 px-5 pt-12 pb-16 sm:gap-x-8 sm:px-8 sm:pb-20">
          <span
            aria-hidden="true"
            className="font-display text-7xl leading-[0.8] text-teal-deep sm:text-8xl lg:text-9xl"
          >
            3
          </span>
          <div className="max-w-xl">
            <h2
              id="track-3"
              className="font-display text-4xl leading-[1.05] tracking-[-0.02em] text-plum sm:text-5xl"
            >
              <span className="sr-only">Activity 3: </span>
              SIFT Search Simulator
            </h2>
            <p className="mt-4 max-w-[56ch] text-base leading-relaxed text-ink sm:text-lg">
              Practise SIFT on two simulated searches — a GPT-5 claim and a
              water-safety claim — and watch a confident answer fall apart.
            </p>
            <h3 className="mt-6 text-sm font-semibold text-ink">The four moves</h3>
            <ol className="mt-3 grid gap-y-2.5">
              {SIFT_MOVES.map(([letter, move]) => (
                <li key={letter} className="flex items-baseline gap-3">
                  <span
                    aria-hidden="true"
                    className="w-5 shrink-0 font-display text-2xl leading-none text-teal-deep"
                  >
                    {letter}
                  </span>
                  <span className="text-base text-ink">{move}</span>
                </li>
              ))}
            </ol>
            <a
              href={`${BASE}sift/`}
              className="mt-6 inline-flex items-center gap-2 rounded-xl border border-teal-deep px-6 py-3 font-semibold text-teal-deep transition-colors hover:bg-teal-deep/10"
            >
              Practise SIFT <ArrowRight size={18} aria-hidden="true" />
            </a>
            <a
              href={`${BASE}sift/?mission=beach`}
              className="mt-3 block w-fit text-sm font-semibold text-teal-deep underline decoration-teal-deep/40 underline-offset-4 transition-colors hover:decoration-teal-deep"
            >
              What is the latest number on the water test?{" "}
              <ArrowRight size={16} aria-hidden="true" className="inline align-[-2px]" />
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Landing />
  </StrictMode>,
);
