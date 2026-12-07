/* /qft — the Question Formulation Technique, in the order you would run it.
 *
 * Background, then five numbered steps, each with what to do, its tip, its
 * exercise from the workshop slides and its own clip, closing on a one-screen
 * recap. Deliberately router-free: every link goes through assetUrl(), so the
 * app route and the published standalone page mount this same component (see
 * standalone/src/qft.tsx).
 */
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Play, X } from "lucide-react";
import { assetUrl } from "../data/asset";

/** The five clips live on Panopto, not in the repo: 25 MB of mp4 would be the
 * whole weight of the site. Each step carries its session id; the poster still
 * ships locally so the page has something to show before anyone presses play. */
const PANOPTO = "https://vtc.ap.panopto.com/Panopto/Pages";

const STEPS = [
  { number: "1", slug: "step-1-qfocus", title: "Design the QFocus", duration: "1 min 15 s", panopto: "4c113573-5cd1-43b7-bd9f-b5190032e89d" },
  { number: "2", slug: "step-2-produce", title: "Produce questions", duration: "1 min 53 s", panopto: "3b3b1c37-3650-4e12-80b1-b5190046443b" },
  { number: "3", slug: "step-3-improve", title: "Improve questions", duration: "1 min 16 s", panopto: "988fb6ce-0357-4ef1-8a3a-b519004643c5" },
  { number: "4", slug: "step-4-prioritise", title: "Prioritise questions", duration: "1 min 25 s", panopto: "248e01d8-9ee5-4a35-b0fe-b519004643fb" },
  { number: "5", slug: "step-5-report-reflect", title: "Report and reflect", duration: "1 min 22 s", panopto: "878b533d-bee6-4e5d-89c1-b519004644dd" },
] as const;

/** Slide 7: the same topic, six QFocuses, and what each one gives and costs. */
const POLLUTION = [
  ["Pollution", "Short and sweet; they have a lot of background info to build on.", "Too broad; lacks focus."],
  ["Pollution harms Hong Kong residents", "Local, familiar community; they can push for change.", "May be too narrow."],
  ["Earth Day has fixed all pollution problems", "Contradicted by yesterday's pictures.", "Too broad."],
  ["If pollution is harmful, prove it", "Questions become experiment-specific.", "Gives them a task too quickly."],
  ["Pollution is destroying the earth", "A possible research focus.", "Does not narrow; goes outside the community."],
  ["2–3 images of pollution", "Different media; visual students get a way in.", "Too many options."],
] as const;

const RULED_LIST = "mt-3 divide-y divide-ink/15 border-y border-ink/15 text-ink";
const RULED_ITEM = "py-2.5 leading-relaxed";

/** The step's opening move: plain prose, set a size above the supporting
 * blocks, so the reader always starts from "what do I do". */
const LEAD = "text-lg leading-[1.65] text-ink";
/** One interval between kinds of content, repeated so the rhythm is learnable. */
const BLOCK = "mt-10";
/** A white sheet: something you could print and put on the table. */
const SHEET = "mt-3 rounded-xl border border-ink/20 bg-white/70 px-5 py-5";
/** What the step teaches: dotted, soft, never an instruction. */
const TEACHES =
  "mt-3 list-disc space-y-2 pl-5 text-base leading-relaxed text-ink-soft [&>li::marker]:text-maroon/60";

/**
 * The caption for a block inside a step. One form for every kind of content,
 * repeated five times, so the eye learns the page's grammar rather than having
 * to read each label: a short maroon rule, then the name of the block.
 *
 * Set in the display face, the same face the chapter numerals and the step
 * titles use, so a label rhymes with structure rather than with the body text
 * it introduces. That is the whole cue: serif + maroon + rule = "this is a
 * different kind of thing from a paragraph".
 */
function BlockLabel({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-baseline gap-3 font-display text-[0.9375rem] font-semibold text-maroon">
      <span aria-hidden="true" className="h-px w-7 shrink-0 bg-maroon/70" />
      {children}
    </p>
  );
}

/** The practitioner's single takeaway. Always the last block of a step, always
 * on the same note paper as the origins pull-quote: yellow is what to remember. */
function Tip({ children }: { children: ReactNode }) {
  return (
    <div className="mt-10 rounded-[3px] border border-note-edge bg-note px-5 py-4">
      <BlockLabel>Tip</BlockLabel>
      <p className="mt-2 text-base leading-relaxed text-ink">{children}</p>
    </div>
  );
}

/** The step's clip. The reels are 9:16, but Panopto's player only lays out
 * properly at 16:9 — in a portrait frame it renders a postage stamp over a
 * black void — so the card stays portrait and the film opens over the page. */
function StepClip({ step }: { step: (typeof STEPS)[number] }) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const overflow = document.body.style.overflow;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    closeButton.current?.focus();
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
      trigger.current?.focus();
    };
  }, [open]);

  return (
    <figure className="min-[900px]:sticky min-[900px]:top-20">
      <button
        ref={trigger}
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Play video: ${step.title}`}
        className="group relative mx-auto block w-full max-w-[21rem] overflow-hidden rounded-xl bg-ink shadow-[0_18px_40px_-18px_rgba(35,36,43,0.45)] min-[900px]:max-w-[15rem] lg:max-w-[21rem]"
      >
        <img
          src={assetUrl(`/qft/${step.slug}.jpg`)}
          alt=""
          aria-hidden="true"
          className="aspect-[9/16] w-full object-cover"
        />
        <span className="absolute inset-0 grid place-items-center bg-ink/30 transition group-hover:bg-ink/20">
          <span className="grid h-16 w-16 place-items-center rounded-full bg-white/95 text-ink shadow-lg transition group-hover:scale-105">
            <Play size={26} className="ml-1" fill="currentColor" aria-hidden="true" />
          </span>
        </span>
      </button>

      <figcaption className="mx-auto mt-2 max-w-[21rem] text-sm text-ink-soft">
        Step {step.number} · {step.title} — {step.duration}
      </figcaption>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Video: ${step.title}`}
          className="fixed inset-0 z-50 grid place-items-center bg-ink/85 p-4"
          onClick={(event) => {
            if (event.target === event.currentTarget) setOpen(false);
          }}
        >
          <div className="w-full max-w-4xl">
            <div className="mb-3 flex items-center justify-between gap-4 text-white">
              <p className="font-display text-base font-semibold">
                Step {step.number} · {step.title}
              </p>
              <div className="flex items-center gap-4">
                <a
                  href={`${PANOPTO}/Viewer.aspx?id=${step.panopto}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm text-white/80 underline underline-offset-4 hover:text-white"
                >
                  Open in Panopto
                </a>
                <button
                  ref={closeButton}
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close video"
                  className="grid h-9 w-9 place-items-center rounded-full bg-white/10 hover:bg-white/20"
                >
                  <X size={18} aria-hidden="true" />
                </button>
              </div>
            </div>
            <div className="aspect-video overflow-hidden rounded-xl bg-black">
              <iframe
                src={`${PANOPTO}/Embed.aspx?id=${step.panopto}&autoplay=true&offerviewer=true&showtitle=false&showbrand=false&captions=true`}
                title={`Video: ${step.title}`}
                className="h-full w-full"
                allow="autoplay; fullscreen; picture-in-picture"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      )}
    </figure>
  );
}

/** The five steps again, one line each, so a facilitator can take the page to class. */
const RECAP = [
  { number: "1", title: "Design the QFocus", cue: "State a focus; do not ask a question. Check it against the four criteria." },
  { number: "2", title: "Produce questions", cue: "Newsprint and markers, eight minutes, four rules, no discussion or answers." },
  { number: "3", title: "Improve questions", cue: "Mark each question c or o, then rewrite it to change the type." },
  { number: "4", title: "Prioritise questions", cue: "Three per group, chosen against one criterion, each with a reason." },
  { number: "5", title: "Report and reflect", cue: "Read out all three and the reason. Protection ends, reflection begins." },
] as const;

/**
 * One step. The numeral sits in its own margin column, at the same scale the
 * landing uses for its tracks, so the step reads as a chapter rather than a
 * paragraph. The margin column persists down the band: the reading axis starts
 * where the title starts, and stays there.
 */
function StepSection({ step, children }: { step: (typeof STEPS)[number]; children: ReactNode }) {
  const id = `qft-step-${step.number}`;
  const tone = Number(step.number) % 2 === 1 ? "bg-cream-deep" : "bg-cream";
  return (
    <section aria-labelledby={id} className={tone}>
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-y-4 px-5 pt-14 pb-16 sm:grid-cols-[auto_minmax(0,1fr)] sm:gap-x-8 sm:px-8 sm:pt-16 sm:pb-20 lg:gap-x-12">
        <div className="lg:sticky lg:top-16 lg:self-start">
          <span
            aria-hidden="true"
            className="block font-display text-6xl leading-[0.78] text-maroon sm:text-7xl lg:text-8xl"
          >
            {step.number}
          </span>
        </div>

        <div>
          <h2
            id={id}
            className="max-w-[24ch] scroll-mt-20 font-display text-3xl leading-[1.05] tracking-[-0.02em] text-ink sm:text-4xl lg:scroll-mt-16"
          >
            <span className="sr-only">Step {step.number}: </span>
            {step.title}
          </h2>

          <div className="mt-8 grid gap-8 min-[900px]:grid-cols-[minmax(0,1fr)_minmax(0,15rem)] min-[900px]:items-start min-[900px]:gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,21rem)] lg:gap-14">
            <div className="max-w-[62ch] text-base leading-relaxed text-ink">{children}</div>

            <StepClip step={step} />
          </div>
        </div>
      </div>
    </section>
  );
}

/** Sticky step index: jump to any step and see which one you are reading. */
function StepNav() {
  const [active, setActive] = useState<string | null>(null);
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const headings = STEPS.map((step) =>
      document.getElementById(`qft-step-${step.number}`),
    ).filter((heading): heading is HTMLElement => heading !== null);

    // The step being read is the last heading that has passed the upper third.
    const update = () => {
      const line = window.innerHeight / 3;
      let current: string | null = null;
      for (const heading of headings) {
        if (heading.getBoundingClientRect().top <= line) current = heading.id;
      }
      setActive(current);
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  // On a phone the index is wider than the screen: keep the current step in view.
  useEffect(() => {
    if (!active) return;
    const link = list.current?.querySelector<HTMLElement>(`a[href="#${active}"]`);
    link?.scrollIntoView?.({ block: "nearest", inline: "center" });
  }, [active]);

  return (
    <nav aria-label="The five steps" className="sticky top-0 z-20 border-b border-ink/15 bg-cream/95 backdrop-blur">
      <ol ref={list} className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-3 py-2 [scrollbar-width:none] sm:px-6 [&::-webkit-scrollbar]:hidden">
        {STEPS.map((step) => {
          const isActive = active === `qft-step-${step.number}`;
          return (
            <li key={step.number} className="shrink-0">
              <a
                href={`#qft-step-${step.number}`}
                aria-current={isActive ? "step" : undefined}
                className={`flex items-baseline gap-2 whitespace-nowrap rounded-md px-2.5 py-1.5 text-sm transition-colors ${
                  isActive
                    ? "bg-cream-deep font-semibold text-ink"
                    : "text-ink-soft hover:bg-cream-deep/70 hover:text-ink"
                }`}
              >
                <span aria-hidden="true" className="font-display text-base leading-none text-maroon">
                  {step.number}
                </span>
                {step.title}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export default function QFT() {
  return (
    <main className="qft-prose bg-cream">
      <section className="landing-cut relative isolate overflow-hidden bg-ink text-cream">
        <img
          src={assetUrl("/story/scene-02.jpg")}
          alt=""
          className="absolute inset-0 -z-20 size-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-ink/80 lg:bg-linear-to-r lg:from-ink/95 lg:via-ink/85 lg:to-ink/55"
        />

        <div className="mx-auto max-w-6xl px-5 pt-5 sm:px-8 sm:pt-7">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 text-sm text-cream/85">
            <p>PBL Facilitation Series · Centre for Learning and Teaching</p>
            <a
              href={assetUrl("/")}
              className="inline-flex items-center gap-1.5 rounded-md transition-colors hover:text-cream focus-visible:outline-cream"
            >
              <ArrowLeft size={14} aria-hidden="true" />
              All activities
            </a>
          </div>
        </div>

        <div className="mx-auto max-w-6xl px-5 pt-14 pb-[calc(var(--cut)+3rem)] sm:px-8 sm:pt-20 lg:pt-12">
          <h1 className="max-w-4xl font-display text-4xl leading-[1.05] tracking-[-0.02em] text-cream sm:text-5xl lg:text-6xl">
            Question Formulation Technique
          </h1>
          <p className="mt-5 max-w-[56ch] text-base leading-relaxed text-cream/90 sm:text-lg">
            A five-step routine that turns one stimulus into a wall of student
            questions — then teaches the room to judge, rewrite and rank them.
          </p>

          <ol className="mt-9 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2 lg:grid-cols-5">
            {STEPS.map((step) => (
              <li key={step.number}>
                <a
                  href={`#qft-step-${step.number}`}
                  className="flex items-baseline gap-2 border-t border-cream/25 pt-2 text-cream/85 transition-colors hover:text-cream focus-visible:outline-cream"
                >
                  <span aria-hidden="true" className="font-display text-lg leading-none text-orange">
                    {step.number}
                  </span>
                  {step.title}
                </a>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="-mt-(--cut) bg-cream pt-[calc(var(--cut)+4rem)] pb-16 sm:pb-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:items-start lg:gap-16">
            <div className="max-w-[62ch]">
              <p className="text-base leading-[1.7] text-ink-soft sm:text-lg">
                <span className="font-display text-ink">Luz Santana and Dan Rothstein</span>{" "}
                met the problem in the late 1980s, running a dropout-prevention
                programme for the Annie E. Casey Foundation: parents stayed away
                from school meetings because they “didn’t even know what to ask.”
                Handing out ready-made question lists only bred dependency, so
                they spent the next twenty years teaching people to build their
                own — work that became the Right Question Institute and has since
                been used by sugar-plantation workers in Hawaii, welfare
                recipients in rural Northern California, immigrant parents on the
                New Mexico–Mexico border, and patients in Boston and New York
                hospitals.
              </p>
            </div>
            <figure className="story-note rounded-[3px] border border-note-edge bg-note px-6 py-6 sm:px-8 sm:py-8">
              <blockquote className="max-w-[34ch] font-display text-xl leading-[1.3] text-ink sm:text-2xl">
                “We (Parents) don’t want to meet the school teachers because we
                don’t even know what to ask about our children.”
              </blockquote>
              <figcaption className="mt-4 text-sm text-ink-soft">
                Parents, Lawrence, Massachusetts, 1990 · Right Question Institute
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      <StepNav />

      <StepSection step={STEPS[0]}>
        <p className={LEAD}>
          A QFocus is a stimulus for jumpstarting student questions: a short
          statement, or a visual or aural aid in any medium or format, that sets
          students thinking and gets that thinking out as questions. It is the
          opposite of using a teacher’s question to prompt student thinking.
        </p>

        <div className={BLOCK}>
          <BlockLabel>A good QFocus meets four criteria</BlockLabel>
          <ul className={RULED_LIST}>
            <li className={RULED_ITEM}>It has a clear focus.</li>
            <li className={RULED_ITEM}>It is not a question.</li>
            <li className={RULED_ITEM}>It provokes and stimulates new lines of thinking.</li>
            <li className={RULED_ITEM}>It does not reveal the teacher’s preferences or bias.</li>
          </ul>
          <p className="mt-4 text-sm leading-relaxed text-ink-soft">
            From the slides, five pairs — the same idea framed two ways:
          </p>
          <ul className="mt-2 space-y-1.5 text-sm leading-relaxed text-ink">
            <li>The cell / The inside of a cell</li>
            <li>Math anxiety / Defeating math anxiety</li>
            <li>Choices / The choices we make</li>
            <li>
              The scientific method must be followed / Miranda Rights always
              protect the rights of the accused
            </li>
            <li>
              The negative effect of instrumentalism in education / The importance
              of instrumentalism in education
            </li>
          </ul>
        </div>

        <div className={BLOCK}>
          <BlockLabel>Try it — choose a QFocus</BlockLabel>
          <div className={SHEET}>
            <p className="text-sm leading-relaxed text-ink-soft">
              Six candidates on the topic of pollution. Weigh what each one gives
              you against what it costs, then pick one and say why.
            </p>
            <dl className="mt-4 divide-y divide-ink/15 border-y border-ink/15">
              {POLLUTION.map(([focus, works, fails]) => (
                <div key={focus} className="py-3">
                  <dt className="font-semibold text-ink">{focus}</dt>
                  <dd className="mt-1 space-y-1 text-sm leading-relaxed text-ink-soft">
                    <p>
                      <span className="font-semibold text-ink">Works —</span> {works}
                    </p>
                    <p>
                      <span className="font-semibold text-ink">Fails —</span> {fails}
                    </p>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <Tip>
          Write the QFocus as a statement. If it can be answered in a sentence,
          or if it points at the answer you want, it is still a teacher’s
          question.
        </Tip>
      </StepSection>

      <StepSection step={STEPS[1]}>
        <p className={LEAD}>
          Give every group newsprint and a marker. The only thing allowed is
          asking questions about the QFocus — no discussion, no answers, no
          judging.
        </p>

        <div className={BLOCK}>
          <BlockLabel>The four rules</BlockLabel>
          <ol className={RULED_LIST}>
            <li className={RULED_ITEM}>Ask as many questions as you can.</li>
            <li className={RULED_ITEM}>Do not stop to discuss, judge or answer.</li>
            <li className={RULED_ITEM}>Write every question exactly as it was stated.</li>
            <li className={RULED_ITEM}>Change statements into questions.</li>
          </ol>
        </div>

        <div className={BLOCK}>
          <BlockLabel>What it teaches</BlockLabel>
          <p className="mt-3 text-base leading-relaxed text-ink-soft">
            Each rule is doing a job. Together they give permission to ask, hold a
            safe space and a protection, keep a level playing field where every
            question and every voice is respected, and build the discipline of
            phrasing, asking and thinking in questions rather than statements.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-ink-soft">
            Eight minutes is enough. This step is not a competition to produce the
            most questions: one group wrote seven, another three times as many,
            and both were working the process.
          </p>
        </div>

        <Tip>
          Write every question exactly as it was said. The wording is the data,
          and step 3 needs it intact.
        </Tip>
      </StepSection>

      <StepSection step={STEPS[2]}>
        <p className={LEAD}>
          A closed-ended question can be answered with a yes, a no, or a single
          word. An open-ended question needs an explanation.
        </p>

        <div className={BLOCK}>
          <BlockLabel>The three moves</BlockLabel>
          <ol className={RULED_LIST}>
            <li className={RULED_ITEM}>
              <span className="font-semibold text-ink">Categorise.</span> Find the
              closed-ended questions and mark them <em>c</em>; the rest are
              open-ended, so mark them <em>o</em>.
            </li>
            <li className={RULED_ITEM}>
              <span className="font-semibold text-ink">Name the value.</span> Say
              what each type is good for and what it costs — closed-ended first,
              then open-ended.
            </li>
            <li className={RULED_ITEM}>
              <span className="font-semibold text-ink">Change the type.</span>{" "}
              Rewrite a question from one kind into the other.
            </li>
          </ol>
        </div>

        <div className={BLOCK}>
          <BlockLabel>Try it — follow one question as it changes</BlockLabel>
          <div className={SHEET}>
            <ul className="space-y-2 text-[15px] leading-relaxed text-ink">
              <li>Who is the president?</li>
              <li className="pl-5">→ Who is qualified?</li>
              <li className="pl-5">→ What is your opinion on who among the candidates is qualified?</li>
              <li className="pl-5">→ Who should be considered qualified to be president?</li>
            </ul>
            <p className="mt-4 border-t border-ink/15 pt-3 text-sm leading-relaxed text-ink-soft">
              Two more closed questions from the same slides: <em>When does the
              student council meet?</em> and <em>When can we ask questions at the
              public hearing?</em>
            </p>
          </div>
        </div>

        <div className={BLOCK}>
          <BlockLabel>What it teaches</BlockLabel>
          <ul className={TEACHES}>
            <li>Both kinds of question have value.</li>
            <li>Sometimes one kind helps more than the other.</li>
            <li>Being able to change between them matters.</li>
            <li>Changing a question’s type can reframe the issue.</li>
            <li>The wording shapes the information you get back.</li>
          </ul>
        </div>

        <Tip>
          Open question words: why, what and how. Close question words: when,
          where, who, is, can and do.
        </Tip>
      </StepSection>

      <StepSection step={STEPS[3]}>
        <p className={LEAD}>
          Each group chooses three questions from its list, and says why. Three
          is enough to argue about and few enough to keep the argument sharp.
        </p>

        <div className={BLOCK}>
          <BlockLabel>Pick on one of the teacher’s criteria</BlockLabel>
          <ul className={RULED_LIST}>
            <li className={RULED_ITEM}>The most important questions.</li>
            <li className={RULED_ITEM}>The ones you want or need to answer first.</li>
            <li className={RULED_ITEM}>The ones that most interest you.</li>
            <li className={RULED_ITEM}>The ones that help answer the driving question.</li>
          </ul>
        </div>

        <div className={BLOCK}>
          <BlockLabel>Try it — the group sheet</BlockLabel>
          <figure className={SHEET}>
            <div aria-hidden="true">
              <p className="text-sm font-semibold text-ink">Our three priority questions</p>
              <div className="mt-4 space-y-4">
                <div className="h-0 border-b border-ink/30" />
                <div className="h-0 border-b border-ink/30" />
                <div className="h-0 border-b border-ink/30" />
              </div>
              <p className="mt-5 text-sm text-ink-soft">
                Why did you choose these three as the most important?
              </p>
            </div>
            <figcaption className="sr-only">
              Worksheet: a heading, “Our three priority questions”, over three
              blank lines, with the prompt “Why did you choose these three as the
              most important?” underneath.
            </figcaption>
          </figure>
        </div>

        <div className={BLOCK}>
          <BlockLabel>What it teaches</BlockLabel>
          <ul className={TEACHES}>
            <li>Students prioritise against criteria the teacher sets.</li>
            <li>They learn from each other by debating their choices.</li>
            <li>
              The teacher monitors and keeps time, but does not model or
              over-direct.
            </li>
            <li>Every group has to give a rationale.</li>
          </ul>
        </div>

        <Tip>
          The reason is the point. Ask each group why it chose its three, and let
          the answers be argued out before you move on.
        </Tip>
      </StepSection>

      <StepSection step={STEPS[4]}>
        <p className={LEAD}>
          Each group reads out its three questions and its reason for choosing
          them. The class listens to every group before anyone reacts.
        </p>

        <div className={BLOCK}>
          <BlockLabel>What it teaches</BlockLabel>
          <ul className={TEACHES}>
            <li>
              Groups hear questions they had not thought of, in phrasings and
              angles they had not tried.
            </li>
            <li>
              They also hear their own question come back at them, spoken by
              another group.
            </li>
            <li>
              Someone records the questions the other groups raise; that list is
              the class’s next resource.
            </li>
            <li>
              The room reflects on what changed in its thinking, and what it would
              ask next.
            </li>
          </ul>
        </div>

        <Tip>
          Protection ends here. Reflection is where a group says out loud what
          the process did to its thinking.
        </Tip>
      </StepSection>

      <section aria-labelledby="qft-recap" className="bg-cream-deep">
        <div className="mx-auto max-w-6xl px-5 pt-14 pb-16 sm:px-8 sm:pt-16 sm:pb-20">
          <h2
            id="qft-recap"
            className="max-w-3xl font-display text-3xl leading-[1.05] tracking-[-0.02em] text-ink sm:text-4xl"
          >
            You can run this tomorrow
          </h2>
          <p className="mt-4 max-w-[56ch] text-base leading-relaxed text-ink-soft">
            One session, five moves. Here they are on one screen, so you can take
            the page into the room — each line jumps back to its step.
          </p>

          <ol className="mt-8 divide-y divide-ink/15 border-y border-ink/15">
            {RECAP.map((item) => (
              <li key={item.number}>
                <a
                  href={`#qft-step-${item.number}`}
                  className="grid gap-1 py-4 transition-colors hover:text-maroon focus-visible:outline-offset-[-3px] sm:grid-cols-[2.5rem_minmax(0,1fr)] sm:gap-4"
                >
                  <span aria-hidden="true" className="font-display text-2xl leading-none text-maroon">
                    {item.number}
                  </span>
                  <span>
                    <span className="block font-semibold text-ink">{item.title}</span>
                    <span className="mt-0.5 block text-sm leading-relaxed text-ink-soft">
                      {item.cue}
                    </span>
                  </span>
                </a>
              </li>
            ))}
          </ol>

          <p className="mt-6 max-w-[58ch] text-sm leading-relaxed text-ink">
            <span className="font-semibold text-maroon">The one habit —</span> write
            every question exactly as it was said. The wording is the data the rest
            of the routine works on.
          </p>
        </div>
      </section>

      <section className="bg-ink text-cream">
        <div className="mx-auto flex max-w-6xl flex-col gap-8 px-5 py-16 sm:flex-row sm:items-end sm:justify-between sm:px-8 sm:py-20">
          <div className="max-w-[38ch]">
            <p className="font-display text-3xl leading-[1.1] tracking-[-0.01em] text-cream sm:text-4xl">
              Next: the four moves for checking what a source actually says.
            </p>
            <a
              href={assetUrl("/story")}
              className="mt-4 inline-flex items-center gap-1.5 text-sm text-cream/80 underline underline-offset-4 transition-colors hover:text-cream focus-visible:outline-cream"
            >
              Or watch a class run all five steps
            </a>
          </div>
          <a
            href={assetUrl("/sift.html")}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-cream px-6 py-3 font-semibold text-ink transition-colors hover:bg-white focus-visible:outline-cream"
          >
            Practise SIFT <ArrowRight size={18} aria-hidden="true" />
          </a>
        </div>
      </section>
    </main>
  );
}
