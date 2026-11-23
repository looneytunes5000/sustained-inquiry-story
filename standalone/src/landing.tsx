/* Landing for the standalone site: the workshop's two activities, in order.
 *
 * The brand's diagonal cut is the step between them: the story sits above the
 * cut on one of its own scene stills, SIFT sits below on the cream-deep panel.
 * The cut draws in once on load (see .landing-cut in styles.css).
 */
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ArrowRight } from "lucide-react";
import "./styles.css";
import { assetUrl } from "../../app/src/data/asset";

const BASE = import.meta.env.BASE_URL;

const SIFT_MOVES = [
  ["S", "Stop"],
  ["I", "Investigate the source"],
  ["F", "Find better coverage"],
  ["T", "Trace to the original"],
] as const;

function Landing() {
  return (
    <main className="flex min-h-dvh flex-col bg-cream-deep">
      <h1 className="sr-only">Sustained Inquiry: two workshop activities</h1>

      <section
        aria-labelledby="track-1"
        className="landing-cut relative isolate z-10 overflow-hidden bg-ink text-cream"
      >
        <img
          src={assetUrl("/story/scene-01.jpg")}
          alt=""
          className="absolute inset-0 -z-20 size-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-ink/80 lg:bg-transparent lg:bg-linear-to-r lg:from-ink/95 lg:via-ink/80 lg:to-ink/15"
        />

        <header className="mx-auto max-w-6xl px-5 pt-5 text-sm text-cream/85 sm:px-8 sm:pt-7">
          PBL Facilitation Series · Centre for Learning and Teaching
        </header>

        <div className="mx-auto grid max-w-6xl grid-cols-[auto_minmax(0,1fr)] gap-x-5 px-5 pt-14 pb-[calc(var(--cut)+3rem)] sm:gap-x-8 sm:px-8 sm:pt-20 lg:pt-10 lg:pb-[calc(var(--cut)+2rem)]">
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
              Watch a class carry one big question from the driving question
              through QFT, gathering and critique — and watch their questions
              change as they go.
            </p>
            <a
              href={`${BASE}story/`}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-cream px-6 py-3 font-semibold text-ink transition-colors hover:bg-white focus-visible:outline-cream"
            >
              Watch the story <ArrowRight size={18} aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="track-2"
        className="-mt-(--cut) flex-1 pt-[calc(var(--cut)+2.5rem)] pb-16 lg:pt-[calc(var(--cut)+1.5rem)] sm:pb-20"
      >
        <div className="mx-auto grid max-w-6xl grid-cols-[auto_minmax(0,1fr)] gap-x-5 px-5 sm:gap-x-8 sm:px-8 lg:pl-[38%]">
          <span
            aria-hidden="true"
            className="font-display text-7xl leading-[0.8] text-orange-deep sm:text-8xl lg:text-9xl"
          >
            2
          </span>
          <div className="max-w-xl">
            <h2
              id="track-2"
              className="font-display text-4xl leading-[1.05] tracking-[-0.02em] text-plum sm:text-5xl"
            >
              <span className="sr-only">Activity 2: </span>
              SIFT Search Simulator
            </h2>
            <p className="mt-4 max-w-[56ch] text-base leading-relaxed text-ink sm:text-lg">
              Practise the SIFT fact-checking moves on a simulated search about
              GPT-5's context window.
            </p>
            <ol className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink-soft">
              {SIFT_MOVES.map(([letter, move]) => (
                <li key={letter} className="flex items-baseline gap-1.5">
                  <span aria-hidden="true" className="font-display text-lg font-semibold text-teal-deep">
                    {letter}
                  </span>
                  {move}
                </li>
              ))}
            </ol>
            <a
              href={`${BASE}sift.html`}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-teal-deep px-6 py-3 font-semibold text-cream transition-colors hover:bg-teal-deep/90"
            >
              Practise SIFT <ArrowRight size={18} aria-hidden="true" />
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
