# Visual Story ("Would You Let Your Brother Swim There?") Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a standalone, full-screen visual story at `/story` — six illustrated scenes with narration, a horizontal thumbnail timeline, and a growing NTK question wall — as a sustained-inquiry training artefact.

**Architecture:** A typed content manifest (`story-manifest.ts`) is the single source of truth for scenes and questions. Pure functions in `story.ts` turn a scene index into a list of NTK wall cards, so the reveal schedule is testable without rendering. One container (`Story.tsx`) owns playback state and persistence; five presentational components render the timeline, stage, rail, player and end card. No DB or PHP changes beyond a MIME type.

**Tech Stack:** React 19 + TypeScript (strict), react-router-dom 7, Tailwind CSS v4 with `@theme` tokens, framer-motion 12, lucide-react, Vitest 3 + Testing Library.

**Spec:** This plan's spec is the settled grilling transcript in the conversation plus `story/Story 2.docx` (source of truth for all wording). Both must be read by the executor; the docx is extracted below in Task 2 so the executor never needs to parse it.

## Global Constraints

- **Copy is verbatim.** The Big Question and Q1–Q14 text are copied character-for-character from `story/Story 2.docx`. Do not paraphrase, re-punctuate, or "fix" grammar. Scene titles and UI labels are the only authored copy.
- **Canonical numbering is the Final trail.** Q6 = "What does \"clean\" mean, and who checked?", Q7 = "How old is the information a parent sees?", Q8 = official rating, Q9 = 35 vs 104, Q10 = 2018 study, Q11 = where sampled, Q12 = what the rating is missing, Q13 = Saturdays crowded, Q14 = would the sign change decisions. The docx's "converted form" table (Q1→Q6, Q2→Q7, Q3→Q8, Q4→Q9, Q5→Q10) is a **draft artefact** and is not used for numbering. This is because panel 6's artwork already prints `Q7 · HOW OLD IS THE INFORMATION A PARENT SEES?`.
- **No spoilers.** The wall shows only what is true at the current scene. Nothing from the unproduced Gather findings, Share or Conclusion appears before the end card.
- **Design tokens only.** Use the `@theme` tokens in `app/src/styles.css` (cream, cream-deep, ink, ink-soft, teal, teal-deep, plum, maroon, orange, orange-deep, moss, moss-deep, blush). Text on cream uses `*-deep` variants for AA. The only new tokens are `--color-note` and `--color-marker`.
- **Reduced motion.** Every animation is gated by `useReducedMotion()` or a CSS `prefers-reduced-motion` block.
- **No new dependencies.** Do not add animation, audio or icon libraries; framer-motion, lucide-react and native `<audio>` are sufficient.
- **Verbatim rule applies to `story/Story 2.docx` only.** Existing files (`content.ts`, `quiz.ts`) are untouched except where a task says so.

## Review Focus

1. **A narration that fails to load must not silently skip a scene.** A trainee on a bad network sees a block with Retry and a way out; progress must not advance past an unplayed scene. Pinned in Task 8.
2. **A trainee deep-linking `/story` with no session must land on `/`, not a blank screen or a crash.** Pinned in Task 5.
3. **A scene reveal must not depend on having actually watched the previous scenes.** Jumping back to scene 2 from scene 5 must show exactly the scene-2 wall, not a partial or cumulative one. Pinned in Task 4.
4. **The audio element must stop when the trainee leaves the story.** A component unmount is not enough if the `<audio>` is left playing in a detached tree; navigation away must halt playback and not fire an advance. Pinned in Task 9.
5. **A refresh mid-story must not relock the timeline.** Furthest-reached is persisted, so scene 5 stays reachable after a reload even though the current scene resets. Pinned in Task 7.

---

## File Structure

| File | Responsibility |
|---|---|
| `app/public/story/*.jpg`, `*.mp3` | Moved assets, renamed `scene-01.ext` … `scene-06.ext` |
| `app/src/data/story-manifest.ts` | All story content: scenes, NTK questions, parked notes, stage groups, end-card copy. Typed, no logic. |
| `app/src/data/story.ts` | Pure logic: `cardsAtScene()`, `isSceneUnlocked()`, `furthestFromState()`, `nextScene()`. No React. |
| `app/src/sections/Story.tsx` | Container. Owns scene index, playback state, persistence, keyboard shortcuts, begin/end states. |
| `app/src/components/story/StoryTimeline.tsx` | Thumbnail chip strip + stage labels + ghosted pending stages + locks. |
| `app/src/components/story/StoryStage.tsx` | Panel image, paper frame, caption strip, audio-failure block. |
| `app/src/components/story/StoryRail.tsx` | Sticky-note NTK wall grouped by the current stage. |
| `app/src/components/story/StoryPlayer.tsx` | Play/pause, replay, mute, captions toggle, progress. |
| `app/src/components/story/StoryEndCard.tsx` | End card with the big question, the week-six line, pending stages, final trail table. |
| `app/src/components/story/StoryBegin.tsx` | Begin gate title card. |
| `app/src/data/story.test.ts` | Unit tests for the pure functions and the manifest's integrity. |
| `app/src/sections/Story.test.tsx` | Behavioural tests for the container. |
| `app/src/story.css` (or `styles.css` addition) | Paper texture, sticky-note angles, marker line. |

Modified: `app/src/App.tsx` (route), `app/src/sections/Landing.tsx` (story card), `api/router.php` (mp3 MIME).

---

### Task 1: Move and rename story assets

**Files:**
- Create: `app/public/story/scene-01.jpg` … `scene-06.jpg`, `scene-01.mp3` … `scene-06.mp3`
- Create: `app/public/story/.gitkeep` (not needed if files present)
- Modify: `api/router.php:21`
- Move (delete originals): `story/1.jpg` … `6.jpg`, `story/1.mp3` … `6.mp3` → destination above
- Keep: `story/Story 2.docx` in place

**Interfaces:**
- Produces: static URLs `/story/scene-01.jpg` … `/story/scene-06.mp3`, consumed by `story-manifest.ts`.

- [ ] **Step 1: Create the destination directory and move the media**

```bash
cd "D:/OneDrive - Vocational Training Council - Staff/Tylor's CLT/Training and Workshop/PBL/W3/webapp"
mkdir -p app/public/story
for n in 1 2 3 4 5 6; do
  nn=$(printf "%02d" "$n")
  git mv "story/$n.jpg" "app/public/story/scene-$nn.jpg"
  git mv "story/$n.mp3" "app/public/story/scene-$nn.mp3"
done
ls app/public/story
```

Expected output: twelve files, `scene-01.jpg` … `scene-06.mp3`.

If `git mv` fails because the files are untracked (`?? story/`), use plain `mv` — they are new to the repo either way.

- [ ] **Step 2: Add the mp3 MIME type to the PHP demo router**

In `api/router.php`, the `$types` array ends with:

```php
        'mp4' => 'video/mp4', 'vtt' => 'text/vtt', 'txt' => 'text/plain',
```

Replace that line with:

```php
        'mp4' => 'video/mp4', 'mp3' => 'audio/mpeg', 'vtt' => 'text/vtt',
        'txt' => 'text/plain',
```

- [ ] **Step 3: Verify the dev server serves the files**

Run: `cd app && npm run dev` (in one terminal), then in another:

```bash
curl -sI http://localhost:5173/story/scene-01.mp3 | head -3
curl -sI http://localhost:5173/story/scene-01.jpg | head -3
```

Expected: both return `200` and a `Content-Type` of `audio/mpeg` and `image/jpeg`.

- [ ] **Step 4: Commit**

```bash
git add app/public/story api/router.php
git commit -m "chore: move story media into app/public and serve mp3"
```

---

### Task 2: The story manifest

**Files:**
- Create: `app/src/data/story-manifest.ts`
- Create: `app/src/data/story.test.ts` (manifest-integrity tests only in this task)
- Modify: `app/src/styles.css` (add the two new tokens)

**Interfaces:**
- Produces:
  ```ts
  export type SceneId = 1 | 2 | 3 | 4 | 5 | 6;
  export type Stage = "Launch" | "Gather" | "Share" | "Conclusion";
  export type QuestionStatus =
    | "raised" | "reframed" | "prioritised" | "parked" | "answered" | "discarded" | "open";
  export interface NtkQuestion {
    id: string;              // "Q1" … "Q14" — the canonical number
    text: string;            // verbatim from the docx
    owner: "Tom" | "Priya" | "Felix" | "";
    status: QuestionStatus;  // status AT the scene that reveals it
    fromId?: string;         // lineage, e.g. "Q1" on Q6
    reframedAs?: string;     // sharpened wording shown under the original
  }
  export interface StoryScene {
    id: SceneId;
    title: string;
    image: string;
    audio: string;
    transcript: string;      // empty string until scripts are supplied
    reveals: Partial<Record<string, Partial<NtkQuestion>>>;
  }
  export const BIG_QUESTION: string;
  export const STAGE_GROUPS: { stage: Stage; sceneIds: SceneId[] }[];
  export const PENDING_STAGES: { stage: Stage; label: string }[];
  export const NTK_QUESTIONS: NtkQuestion[];
  export const PARKED_NOTES: string[];
  export const STORY_SCENES: StoryScene[];
  export const END_CARD: { heading: string; line: string };
  ```
  `reveals` is a per-scene **patch** applied to the question by id; the scene at which a question first appears supplies its full fields.

- [ ] **Step 1: Add the two new design tokens**

In `app/src/styles.css`, inside `@theme { … }`, after `--color-blush`, add:

```css
  --color-note: #fdf0a6;         /* sticky-note yellow, decorative fills only */
  --color-note-edge: #e8d98a;    /* note border/shadow line */
  --color-marker: #b3402c;       /* marker-red connector lines */
```

The note yellow is decorative (behind ink text) and must never be used as a text colour.

- [ ] **Step 2: Write the failing manifest-integrity test**

Create `app/src/data/story.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import {
  BIG_QUESTION,
  NTK_QUESTIONS,
  PARKED_NOTES,
  PENDING_STAGES,
  STAGE_GROUPS,
  STORY_SCENES,
} from "./story-manifest";

describe("story manifest", () => {
  it("has exactly six scenes, numbered 1..6 in order", () => {
    expect(STORY_SCENES.map((s) => s.id)).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it("points every scene at its own numbered asset", () => {
    for (const scene of STORY_SCENES) {
      const nn = String(scene.id).padStart(2, "0");
      expect(scene.image).toBe(`/story/scene-${nn}.jpg`);
      expect(scene.audio).toBe(`/story/scene-${nn}.mp3`);
    }
  });

  it("uses canonical Q-numbers with no gaps and no duplicates", () => {
    const ids = NTK_QUESTIONS.map((q) => q.id).sort();
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toEqual(Array.from({ length: 14 }, (_, i) => `Q${i + 1}`));
  });

  it("keeps the big question verbatim", () => {
    expect(BIG_QUESTION).toBe(
      "Design a way to help a parent decide whether to let a child swim here, based on what the evidence can and can't tell them.",
    );
  });

  it("covers every scene id in exactly one stage group", () => {
    const grouped = STAGE_GROUPS.flatMap((g) => g.sceneIds);
    expect(grouped.sort()).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it("has three pending stages after the produced ones", () => {
    expect(PENDING_STAGES.map((p) => p.stage)).toEqual([
      "Gather",
      "Share",
      "Conclusion",
    ]);
  });

  it("has the six unnumbered parked notes from the scene-5 artwork", () => {
    expect(PARKED_NOTES).toHaveLength(6);
    expect(PARKED_NOTES[0]).toBe("costs?");
  });
});
```

- [ ] **Step 3: Run the test and confirm it fails**

Run: `cd app && npx vitest run src/data/story.test.ts`

Expected: FAIL — `Failed to resolve import "./story-manifest"`.

- [ ] **Step 4: Write the manifest**

Create `app/src/data/story-manifest.ts`. All question text and the big question are verbatim from `story/Story 2.docx`.

```ts
/* Story content. Wording is verbatim from story/Story 2.docx — do not
   paraphrase. Scene titles and UI labels are the only authored copy.
   Numbering follows the docx "Final trail" table (the canonical scheme);
   panel 6's artwork already prints Q7 for "how old is the information". */

export type SceneId = 1 | 2 | 3 | 4 | 5 | 6;
export type Stage = "Launch" | "Gather" | "Share" | "Conclusion";
export type QuestionStatus =
  | "raised"
  | "reframed"
  | "prioritised"
  | "parked"
  | "answered"
  | "discarded"
  | "open";

export interface NtkQuestion {
  id: string;
  text: string;
  owner: "Tom" | "Priya" | "Felix" | "";
  status: QuestionStatus;
  fromId?: string;
  reframedAs?: string;
}

export interface StoryScene {
  id: SceneId;
  title: string;
  image: string;
  audio: string;
  transcript: string;
  reveals: Partial<Record<string, Partial<NtkQuestion>>>;
}

export const BIG_QUESTION =
  "Design a way to help a parent decide whether to let a child swim here, based on what the evidence can and can't tell them.";

export const STAGE_GROUPS: { stage: Stage; sceneIds: SceneId[] }[] = [
  { stage: "Launch", sceneIds: [1, 2, 3, 4, 5] },
  { stage: "Gather", sceneIds: [6] },
];

export const PENDING_STAGES: { stage: Stage; label: string }[] = [
  { stage: "Gather", label: "findings" },
  { stage: "Share", label: "share" },
  { stage: "Conclusion", label: "conclude" },
];

/* Base texts/owners. `status` here is the status at reveal; later scenes patch
   it. Nothing below Q8 exists yet at scene 6 — stage-appropriate only. */
export const NTK_QUESTIONS: NtkQuestion[] = [
  { id: "Q1", text: "Is the water clean?", owner: "Tom", status: "raised" },
  { id: "Q2", text: "Is there a lifeguard?", owner: "Tom", status: "raised" },
  { id: "Q3", text: "Safe from what?", owner: "Priya", status: "raised" },
  { id: "Q4", text: "Safe for who?", owner: "Priya", status: "raised" },
  { id: "Q5", text: "How old is the information on that sign?", owner: "Felix", status: "raised" },
  { id: "Q6", text: "What does \u201cclean\u201d mean, and who checked?", owner: "Tom", status: "raised", fromId: "Q1" },
  { id: "Q7", text: "How old is the information a parent sees?", owner: "Felix", status: "raised", fromId: "Q5" },
  { id: "Q8", text: "Is there an official rating?", owner: "Tom", status: "raised" },
  { id: "Q9", text: "Why did the AI say 35 in one chat and 104 in another?", owner: "Tom", status: "raised" },
  { id: "Q10", text: "Does the 2018 five-day-bacteria study exist?", owner: "Priya", status: "raised" },
  { id: "Q11", text: "Where were samples taken, and where do the kids swim?", owner: "Felix", status: "raised" },
  { id: "Q12", text: "What is the rating missing?", owner: "Tom", status: "raised" },
  { id: "Q13", text: "Are Saturdays actually crowded at the west end?", owner: "Felix", status: "raised" },
  { id: "Q14", text: "Would a sign showing test date, rain, and lifeguard hours change what parents decide?", owner: "", status: "open" },
];

export const PARKED_NOTES: string[] = [
  "costs?",
  "location (distance)",
  "other water quality data?",
  "what if there's a storm?",
  "language (multi-lingual?)",
  "branding vs. facts",
];

/* Reveal schedule (settled in the design review):
   S1–S2 nothing. S3 Q1–Q5. S4 Q6, Q7 + reframes of Q2/Q3/Q4. S5 prioritise
   Q6/Q3/Q7, park Q4. S6 Q8 + owner assignments. */
export const STORY_SCENES: StoryScene[] = [
  {
    id: 1,
    title: "The Big Question",
    image: "/story/scene-01.jpg",
    audio: "/story/scene-01.mp3",
    transcript: "",
    reveals: {},
  },
  {
    id: 2,
    title: "Would You Let Him Swim?",
    image: "/story/scene-02.jpg",
    audio: "/story/scene-02.mp3",
    transcript: "",
    reveals: {},
  },
  {
    id: 3,
    title: "Rules for Asking",
    image: "/story/scene-03.jpg",
    audio: "/story/scene-03.mp3",
    transcript: "",
    reveals: {
      Q1: { status: "raised" },
      Q2: { status: "raised" },
      Q3: { status: "raised" },
      Q4: { status: "raised" },
      Q5: { status: "raised" },
    },
  },
  {
    id: 4,
    title: "Sharper Questions",
    image: "/story/scene-04.jpg",
    audio: "/story/scene-04.mp3",
    transcript: "",
    reveals: {
      Q2: {
        status: "reframed",
        reframedAs: "What hours are lifeguards on duty, and on which days?",
      },
      Q3: {
        status: "reframed",
        reframedAs: "Is bacteria the only risk to a swimmer here?",
      },
      Q4: {
        status: "reframed",
        reframedAs: "Is it safe for a 12-year-old who is an okay swimmer?",
      },
      Q6: { status: "raised" },
      Q7: { status: "raised" },
    },
  },
  {
    id: 5,
    title: "Three Questions on the Wall",
    image: "/story/scene-05.jpg",
    audio: "/story/scene-05.mp3",
    transcript: "",
    reveals: {
      Q6: { status: "prioritised" },
      Q3: { status: "prioritised" },
      Q7: { status: "prioritised" },
      Q4: { status: "parked" },
    },
  },
  {
    id: 6,
    title: "We Can Use AI?",
    image: "/story/scene-06.jpg",
    audio: "/story/scene-06.mp3",
    transcript: "",
    reveals: {
      Q8: { status: "raised" },
      Q6: { owner: "Tom" },
      Q3: { owner: "Priya" },
      Q7: { owner: "Felix" },
    },
  },
];

export const END_CARD = {
  heading: "That's where we stop \u2014 for now.",
  line: "That big question never changes. Everything around it should look different by week six.",
};
```

- [ ] **Step 5: Run the manifest test**

Run: `cd app && npx vitest run src/data/story.test.ts`

Expected: PASS, 7 tests.

- [ ] **Step 6: Commit**

```bash
git add app/src/data/story-manifest.ts app/src/data/story.test.ts app/src/styles.css
git commit -m "feat: story manifest with six scenes and the NTK question set"
```

---

### Task 3: Pure story logic — cards at a scene, locks, resume

**Files:**
- Create: `app/src/data/story.ts`
- Test: `app/src/data/story.test.ts` (append)

**Interfaces:**
- Consumes: `NTK_QUESTIONS`, `STORY_SCENES`, `NtkQuestion`, `SceneId` from `./story-manifest`.
- Produces:
  ```ts
  export interface WallCard extends NtkQuestion { revealedAt: SceneId }
  export function cardsAtScene(scene: SceneId): WallCard[];
  export function isSceneUnlocked(scene: SceneId, furthest: SceneId): boolean;
  export function nextScene(scene: SceneId): SceneId | null;
  export function furthestFromResponses(
    responses: Record<string, Record<string, string>>,
  ): SceneId;
  ```
  Storage convention: `responses["0"]["story_furthest"]` holds the furthest scene as a string; `"0"` is the reserved story section id (the DB `section_id` column is an integer and 0 matches no real section).

- [ ] **Step 1: Write the failing tests**

Append to `app/src/data/story.test.ts`:

```ts
import {
  cardsAtScene,
  furthestFromResponses,
  isSceneUnlocked,
  nextScene,
} from "./story";

describe("story logic", () => {
  it("reveals nothing at scenes 1 and 2", () => {
    expect(cardsAtScene(1)).toEqual([]);
    expect(cardsAtScene(2)).toEqual([]);
  });

  it("reveals exactly Q1–Q5 at scene 3, all raised", () => {
    const cards = cardsAtScene(3);
    expect(cards.map((c) => c.id)).toEqual(["Q1", "Q2", "Q3", "Q4", "Q5"]);
    expect(cards.every((c) => c.status === "raised")).toBe(true);
  });

  it("adds Q6 and Q7 at scene 4 and reframes Q2/Q3/Q4 in place", () => {
    const cards = cardsAtScene(4);
    expect(cards.map((c) => c.id)).toEqual(["Q1", "Q2", "Q3", "Q4", "Q5", "Q6", "Q7"]);
    const q2 = cards.find((c) => c.id === "Q2")!;
    expect(q2.status).toBe("reframed");
    expect(q2.reframedAs).toBe("What hours are lifeguards on duty, and on which days?");
    expect(cards.find((c) => c.id === "Q6")!.fromId).toBe("Q1");
  });

  it("prioritises the top three and parks Q4 at scene 5", () => {
    const cards = cardsAtScene(5);
    expect(cards.find((c) => c.id === "Q6")!.status).toBe("prioritised");
    expect(cards.find((c) => c.id === "Q3")!.status).toBe("prioritised");
    expect(cards.find((c) => c.id === "Q7")!.status).toBe("prioritised");
    expect(cards.find((c) => c.id === "Q4")!.status).toBe("parked");
  });

  it("adds only Q8 at scene 6 — no spoilers from unproduced scenes", () => {
    const cards = cardsAtScene(6);
    expect(cards.map((c) => c.id)).toEqual([
      "Q1", "Q2", "Q3", "Q4", "Q5", "Q6", "Q7", "Q8",
    ]);
    expect(cards.some((c) => ["Q9", "Q10", "Q11", "Q12", "Q13", "Q14"].includes(c.id))).toBe(
      false,
    );
  });

  it("is not cumulative across jumps: scene 2 from scene 5 shows an empty wall", () => {
    expect(cardsAtScene(2)).toEqual([]);
  });

  it("unlocks only scenes at or before the furthest reached", () => {
    expect(isSceneUnlocked(3, 3)).toBe(true);
    expect(isSceneUnlocked(2, 3)).toBe(true);
    expect(isSceneUnlocked(4, 3)).toBe(false);
    expect(isSceneUnlocked(1, 1)).toBe(true);
    expect(isSceneUnlocked(6, 1)).toBe(false);
  });

  it("advances 1→2 … 5→6 and stops after 6", () => {
    expect(nextScene(1)).toBe(2);
    expect(nextScene(5)).toBe(6);
    expect(nextScene(6)).toBeNull();
  });

  it("round-trips furthest through the responses store", () => {
    expect(furthestFromResponses({})).toBe(1);
    expect(furthestFromResponses({ "0": { story_furthest: "4" } })).toBe(4);
    expect(furthestFromResponses({ "0": { story_furthest: "banana" } })).toBe(1);
    expect(furthestFromResponses({ "0": { story_furthest: "99" } })).toBe(6);
  });
});
```

- [ ] **Step 2: Run and confirm failure**

Run: `cd app && npx vitest run src/data/story.test.ts`

Expected: FAIL — `Failed to resolve import "./story"`.

- [ ] **Step 3: Write the pure logic**

Create `app/src/data/story.ts`:

```ts
/* Pure story logic — no React, no DOM. Keeping the reveal schedule and lock
   rules here lets them be tested against the manifest directly. */

import {
  NTK_QUESTIONS,
  STORY_SCENES,
  type NtkQuestion,
  type SceneId,
} from "./story-manifest";

export interface WallCard extends NtkQuestion {
  revealedAt: SceneId;
}

const SCENE_IDS: SceneId[] = [1, 2, 3, 4, 5, 6];

/** Applied patches are cumulative only up to `scene`, never beyond it, so
 *  jumping back shows exactly the same wall as watching forwards. */
export function cardsAtScene(scene: SceneId): WallCard[] {
  const revealed: Record<string, WallCard> = {};
  for (const s of STORY_SCENES) {
    if (s.id > scene) break;
    for (const [id, patch] of Object.entries(s.reveals)) {
      const base = NTK_QUESTIONS.find((q) => q.id === id);
      if (!base) continue;
      revealed[id] = { ...(revealed[id] ?? { ...base, revealedAt: s.id }), ...patch };
    }
  }
  return Object.values(revealed);
}

export function isSceneUnlocked(scene: SceneId, furthest: SceneId): boolean {
  return scene <= furthest;
}

export function nextScene(scene: SceneId): SceneId | null {
  return scene < 6 ? ((scene + 1) as SceneId) : null;
}

const clampScene = (n: number): SceneId =>
  Math.min(Math.max(n, 1), 6) as SceneId;

/** Furthest reached, read from the generic responses store. The DB column is an
 *  integer and 0 is not a real section, so ["0"] is the story's reserved slot. */
export function furthestFromResponses(
  responses: Record<string, Record<string, string>>,
): SceneId {
  const raw = responses["0"]?.story_furthest;
  const n = Number.parseInt(raw ?? "", 10);
  return Number.isFinite(n) ? clampScene(n) : 1;
}

export { SCENE_IDS };
```

- [ ] **Step 4: Run and confirm pass**

Run: `cd app && npx vitest run src/data/story.test.ts`

Expected: PASS, 16 tests total.

- [ ] **Step 5: Commit**

```bash
git add app/src/data/story.ts app/src/data/story.test.ts
git commit -m "feat: pure story logic — reveal schedule, locks, resume"
```

---

### Task 4: Timeline component

**Files:**
- Create: `app/src/components/story/StoryTimeline.tsx`
- Test: `app/src/components/story/StoryTimeline.test.tsx`

**Interfaces:**
- Consumes: `STORY_SCENES`, `STAGE_GROUPS`, `PENDING_STAGES` from `../../data/story-manifest`; `isSceneUnlocked` from `../../data/story`.
- Produces:
  ```tsx
  export default function StoryTimeline(props: {
    current: SceneId;
    furthest: SceneId;
    onSelect: (scene: SceneId) => void;
    onLockedSelect: (scene: SceneId) => void; // container shows the "watch to here first" hint
  }): JSX.Element;
  ```

**Design notes:** a `<nav aria-label="Story timeline">` containing a list of `<button>` chips. Visited chips show the thumbnail; future chips show a dimmed placeholder with a `Lock` icon; the current chip has `aria-current="step"` and a teal ring. Three ghosted, disabled pending stages follow. Below 1024px the strip scrolls horizontally with `overflow-x-auto` and `snap-x`.

- [ ] **Step 1: Write the failing test**

Create `app/src/components/story/StoryTimeline.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import StoryTimeline from "./StoryTimeline";

function renderTimeline(overrides: Partial<Parameters<typeof StoryTimeline>[0]> = {}) {
  const onSelect = vi.fn();
  const onLockedSelect = vi.fn();
  render(
    <StoryTimeline
      current={2}
      furthest={3}
      onSelect={onSelect}
      onLockedSelect={onLockedSelect}
      {...overrides}
    />,
  );
  return { onSelect, onLockedSelect };
}

describe("StoryTimeline", () => {
  it("renders six scene chips plus three pending stages", () => {
    renderTimeline();
    expect(screen.getAllByRole("button", { name: /scene \d/i })).toHaveLength(6);
    expect(screen.getByText("findings")).toBeInTheDocument();
    expect(screen.getByText("share")).toBeInTheDocument();
    expect(screen.getByText("conclude")).toBeInTheDocument();
  });

  it("marks the current scene with aria-current", () => {
    renderTimeline();
    const current = screen.getByRole("button", { name: /scene 2/i });
    expect(current).toHaveAttribute("aria-current", "step");
  });

  it("calls onSelect for an unlocked scene", async () => {
    const user = userEvent.setup();
    const { onSelect, onLockedSelect } = renderTimeline();
    await user.click(screen.getByRole("button", { name: /scene 3/i }));
    expect(onSelect).toHaveBeenCalledWith(3);
    expect(onLockedSelect).not.toHaveBeenCalled();
  });

  it("routes a locked scene to onLockedSelect and never onSelect", async () => {
    const user = userEvent.setup();
    const { onSelect, onLockedSelect } = renderTimeline();
    await user.click(screen.getByRole("button", { name: /scene 5/i }));
    expect(onLockedSelect).toHaveBeenCalledWith(5);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("exposes locks to assistive technology via aria-disabled", () => {
    renderTimeline();
    expect(screen.getByRole("button", { name: /scene 5/i })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    expect(screen.getByRole("button", { name: /scene 2/i })).toHaveAttribute(
      "aria-disabled",
      "false",
    );
  });

  it("keeps the unproduced stages non-interactive", () => {
    renderTimeline();
    for (const label of ["findings", "share", "conclude"]) {
      expect(screen.getByText(label).closest("li")).toHaveAttribute("aria-hidden", "true");
    }
  });
});
```

- [ ] **Step 2: Run and confirm failure**

Run: `cd app && npx vitest run src/components/story/StoryTimeline.test.tsx`

Expected: FAIL — cannot resolve `./StoryTimeline`.

- [ ] **Step 3: Implement the timeline**

Create `app/src/components/story/StoryTimeline.tsx`:

```tsx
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
```

- [ ] **Step 4: Run and confirm pass**

Run: `cd app && npx vitest run src/components/story/StoryTimeline.test.tsx`

Expected: PASS, 6 tests.

- [ ] **Step 5: Commit**

```bash
git add app/src/components/story/StoryTimeline.tsx app/src/components/story/StoryTimeline.test.tsx
git commit -m "feat: story timeline with thumbnail chips, locks and pending stages"
```

---

### Task 5: Story route and the landing page entry card

**Files:**
- Create: `app/src/sections/Story.tsx` (minimal shell at this stage)
- Modify: `app/src/App.tsx:12,28`
- Modify: `app/src/sections/Landing.tsx:178-194`
- Test: `app/src/sections/Story.test.tsx`

**Interfaces:**
- Produces: `/story` route; `Story()` default export; landing card linking to it.
- Consumes: `useSession()`.

**At this task the story renders a placeholder stage** — real playback lands in Task 8. The point of this task is the route + the session gate, so the redirect is testable early.

- [ ] **Step 1: Write the failing tests**

Create `app/src/sections/Story.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import Story from "./Story";

const mocks = vi.hoisted(() => ({
  ready: true,
  user: { name: "Alex Chan", email: "alex@school.edu.hk", subject_area: "Engineering" },
  responses: {} as Record<string, Record<string, string>>,
  saveResponse: vi.fn(),
}));

vi.mock("../session", () => ({
  useSession: () => ({
    ready: mocks.ready,
    user: mocks.user,
    responses: mocks.responses,
    saveResponse: mocks.saveResponse,
  }),
}));

function renderStory() {
  return render(
    <MemoryRouter initialEntries={["/story"]}>
      <Routes>
        <Route path="/story" element={<Story />} />
        <Route path="/" element={<h1>Landing</h1>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("Story route", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.user = { name: "Alex Chan", email: "alex@school.edu.hk", subject_area: "Engineering" };
    mocks.ready = true;
  });

  it("sends an unauthenticated trainee back to the landing page", () => {
    mocks.user = null as never;
    renderStory();
    expect(screen.getByRole("heading", { name: "Landing" })).toBeInTheDocument();
  });

  it("does not render the story while the session is still loading", () => {
    mocks.ready = false;
    renderStory();
    expect(screen.getByRole("status", { name: /loading/i })).toBeInTheDocument();
  });

  it("renders the story shell for an entered trainee", () => {
    renderStory();
    expect(screen.getByRole("heading", { name: /sustained inquiry/i })).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run and confirm failure**

Run: `cd app && npx vitest run src/sections/Story.test.tsx`

Expected: FAIL — cannot resolve `./Story`.

- [ ] **Step 3: Create the Story shell**

Create `app/src/sections/Story.tsx`:

```tsx
import { ArrowLeft } from "lucide-react";
import { Navigate, useNavigate } from "react-router-dom";
import { useSession } from "../session";

/**
 * /story — full-screen visual story. Deliberately outside AppShell: no app nav
 * during playback. Requires an entered session so furthest-scene persists
 * server-side; deep links without one bounce to the landing page.
 */
export default function Story() {
  const { ready, user } = useSession();
  const navigate = useNavigate();

  if (!ready) {
    return (
      <main className="grid min-h-screen place-items-center bg-cream">
        <span
          role="status"
          aria-label="Loading"
          className="size-10 animate-spin rounded-full border-[3px] border-teal border-t-transparent"
        />
      </main>
    );
  }
  if (!user) return <Navigate to="/" replace state={{ from: "/story" }} />;

  return (
    <main className="min-h-screen bg-cream px-4 py-6">
      <header className="mx-auto flex max-w-4xl items-center justify-between">
        <button
          type="button"
          onClick={() => navigate("/")}
          className="inline-flex items-center gap-2 text-sm font-medium text-ink-soft hover:text-plum"
        >
          <ArrowLeft size={16} aria-hidden="true" /> Back
        </button>
        <h1 className="font-display text-lg text-plum">Sustained Inquiry · The Story</h1>
      </header>
      <p className="mx-auto mt-16 max-w-md text-center text-ink-soft">
        Scene playback arrives in the next task.
      </p>
    </main>
  );
}
```

- [ ] **Step 4: Add the route**

In `app/src/App.tsx`, add the import after line 10:

```tsx
import Story from "./sections/Story";
```

Then add, immediately after the `<Route path="/" …/>` line (line 18):

```tsx
          <Route path="/story" element={<Story />} />
```

It must sit **outside** the `<Route element={<AppShell />}>` group so no sidebar renders.

- [ ] **Step 5: Run the route tests**

Run: `cd app && npx vitest run src/sections/Story.test.tsx`

Expected: PASS, 3 tests.

- [ ] **Step 6: Add the landing entry card**

In `app/src/sections/Landing.tsx`, immediately after the closing `</section>` of the resume card / `</form>` (line 279) and before the closing `</motion.div>`, insert:

```tsx
          {user ? (
            <section
              aria-label="The Story"
              className="mt-6 max-w-xl rounded-2xl border border-note-edge bg-note p-6 shadow-sm sm:p-8"
            >
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-orange-deep">
                Optional · 2 minutes
              </p>
              <h2 className="mt-2 font-display text-2xl text-plum">
                Would you let your brother swim there?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink">
                Watch a class work one big question through six scenes — and watch their
                questions change as they go.
              </p>
              <button
                type="button"
                onClick={() => navigate("/story")}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-teal-deep px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-teal-deep/90"
              >
                Open the story <ArrowRight size={16} aria-hidden="true" />
              </button>
            </section>
          ) : null}
```

`ArrowRight` is already imported at `Landing.tsx:3`, and `navigate` is already in scope (`Landing.tsx:79`).

The card appears only for an entered trainee, matching the route's session gate.

- [ ] **Step 7: Run the full suite**

Run: `cd app && npm test`

Expected: all existing tests plus the new ones pass.

- [ ] **Step 8: Commit**

```bash
git add app/src/App.tsx app/src/sections/Story.tsx app/src/sections/Story.test.tsx app/src/sections/Landing.tsx
git commit -m "feat: /story route with session gate and a landing entry card"
```

---

### Task 6: NTK rail

**Files:**
- Create: `app/src/components/story/StoryRail.tsx`
- Test: `app/src/components/story/StoryRail.test.tsx`

**Interfaces:**
- Consumes: `cardsAtScene` from `../../data/story`; `BIG_QUESTION`, `PARKED_NOTES`, `type SceneId` from `../../data/story-manifest`.
- Produces:
  ```tsx
  export default function StoryRail(props: { scene: SceneId }): JSX.Element;
  ```

**Design notes:** each card is a sticky note — `--color-note` fill, a 1.5–2° rotation alternating by index, `shadow-sm`, a handwritten-ish `font-display` question text. Status renders as a small uppercase chip. A `fromId` shows as `↳ from Q1`. `reframedAs` renders beneath in italic `text-ink-soft`. The big question is pinned at the top on a cream card with a marker-red left border. Parked notes appear only at scene ≥ 5.

- [ ] **Step 1: Write the failing test**

Create `app/src/components/story/StoryRail.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import StoryRail from "./StoryRail";

describe("StoryRail", () => {
  it("says no questions yet at scene 1, with the big question pinned", () => {
    render(<StoryRail scene={1} />);
    expect(screen.getByText(/design a way to help a parent decide/i)).toBeInTheDocument();
    expect(screen.getByText(/no questions raised yet/i)).toBeInTheDocument();
    expect(screen.queryByText("Q1")).not.toBeInTheDocument();
  });

  it("lists Q1–Q5 at scene 3", () => {
    render(<StoryRail scene={3} />);
    for (const id of ["Q1", "Q2", "Q3", "Q4", "Q5"]) {
      expect(screen.getByText(id)).toBeInTheDocument();
    }
    expect(screen.queryByText("Q6")).not.toBeInTheDocument();
  });

  it("shows the reframed wording under the original number", () => {
    render(<StoryRail scene={4} />);
    expect(
      screen.getByText(/what hours are lifeguards on duty, and on which days\?/i),
    ).toBeInTheDocument();
    expect(screen.getAllByText(/reframed/i).length).toBeGreaterThan(0);
  });

  it("shows lineage for questions born from another", () => {
    render(<StoryRail scene={4} />);
    expect(screen.getByText(/from Q1/i)).toBeInTheDocument();
    expect(screen.getByText(/from Q5/i)).toBeInTheDocument();
  });

  it("adds the unnumbered parked notes only from scene 5", () => {
    const { rerender } = render(<StoryRail scene={4} />);
    expect(screen.queryByText("costs?")).not.toBeInTheDocument();
    rerender(<StoryRail scene={5} />);
    expect(screen.getByText("costs?")).toBeInTheDocument();
    expect(screen.getByText("branding vs. facts")).toBeInTheDocument();
  });

  it("marks Q4 parked at scene 5", () => {
    render(<StoryRail scene={5} />);
    const q4 = screen.getByText("Q4").closest("article")!;
    expect(q4).toHaveTextContent(/parked/i);
  });

  it("never leaks questions from later scenes", () => {
    render(<StoryRail scene={6} />);
    for (const id of ["Q9", "Q10", "Q11", "Q12", "Q13", "Q14"]) {
      expect(screen.queryByText(id)).not.toBeInTheDocument();
    }
  });
});
```

- [ ] **Step 2: Run and confirm failure**

Run: `cd app && npx vitest run src/components/story/StoryRail.test.tsx`

Expected: FAIL — cannot resolve `./StoryRail`.

- [ ] **Step 3: Implement the rail**

Create `app/src/components/story/StoryRail.tsx`:

```tsx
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
            className="rounded-md border border-note-edge bg-note p-3 shadow-sm"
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
```

- [ ] **Step 4: Run and confirm pass**

Run: `cd app && npx vitest run src/components/story/StoryRail.test.tsx`

Expected: PASS, 7 tests.

- [ ] **Step 5: Commit**

```bash
git add app/src/components/story/StoryRail.tsx app/src/components/story/StoryRail.test.tsx
git commit -m "feat: NTK sticky-note wall showing the question trail at each scene"
```

---

### Task 7: Stage, player and audio hook

**Files:**
- Create: `app/src/components/story/StoryStage.tsx`
- Create: `app/src/components/story/StoryPlayer.tsx`
- Create: `app/src/components/story/useStoryAudio.ts`
- Test: `app/src/components/story/StoryStage.test.tsx`

**Interfaces:**
- Consumes: `StoryScene` from `../../data/story-manifest`.
- Produces:
  ```tsx
  // StoryStage
  export default function StoryStage(props: {
    scene: StoryScene;
    captions: boolean;
    showError: boolean;
    onRetry: () => void;
    onLeave: () => void;
  }): JSX.Element;
  // StoryPlayer
  export default function StoryPlayer(props: {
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
  }): JSX.Element;
  // useStoryAudio — owns the HTMLAudioElement
  export function useStoryAudio(src: string): {
    el: React.RefObject<HTMLAudioElement | null>;
    playing: boolean;
    muted: boolean;
    elapsed: number;
    duration: number;
    error: boolean;
    play: () => Promise<void>;
    pause: () => void;
    replay: () => void;
    toggleMute: () => void;
    onEnded: (cb: () => void) => void;
  };
  ```

**Audio-failure rule:** `error` flips true on the media element's `error` event (genuine load/decode failure) — **not** on a rejected `play()` promise, which is the browser's autoplay policy and is already handled by the Begin gate's user gesture.

- [ ] **Step 1: Write the failing stage test**

Create `app/src/components/story/StoryStage.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import StoryStage from "./StoryStage";
import { STORY_SCENES } from "../../data/story-manifest";

const scene = STORY_SCENES[2];

describe("StoryStage", () => {
  it("renders the panel image with a meaningful alt", () => {
    render(
      <StoryStage scene={scene} captions={true} showError={false} onRetry={vi.fn()} onLeave={vi.fn()} />,
    );
    expect(screen.getByRole("img", { name: scene.title })).toHaveAttribute("src", scene.image);
  });

  it("hides the caption strip when captions are off", () => {
    render(
      <StoryStage scene={scene} captions={false} showError={false} onRetry={vi.fn()} onLeave={vi.fn()} />,
    );
    expect(screen.queryByTestId("caption-strip")).not.toBeInTheDocument();
  });

  it("shows the caption strip when captions are on", () => {
    render(
      <StoryStage scene={scene} captions={true} showError={false} onRetry={vi.fn()} onLeave={vi.fn()} />,
    );
    expect(screen.getByTestId("caption-strip")).toBeInTheDocument();
  });

  it("renders the failure block with Retry and Leave, and no advancing on its own", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    const onLeave = vi.fn();
    render(
      <StoryStage scene={scene} captions={false} showError={true} onRetry={onRetry} onLeave={onLeave} />,
    );

    expect(screen.getByRole("alert")).toHaveTextContent(/narration didn't load/i);
    expect(screen.getByRole("img", { name: scene.title })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /retry/i }));
    expect(onRetry).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole("button", { name: /leave the story/i }));
    expect(onLeave).toHaveBeenCalledTimes(1);
  });

  it("does not show the failure block on a healthy scene", () => {
    render(
      <StoryStage scene={scene} captions={false} showError={false} onRetry={vi.fn()} onLeave={vi.fn()} />,
    );
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run and confirm failure**

Run: `cd app && npx vitest run src/components/story/StoryStage.test.tsx`

Expected: FAIL — cannot resolve `./StoryStage`.

- [ ] **Step 3: Implement StoryStage**

Create `app/src/components/story/StoryStage.tsx`:

```tsx
import { AlertTriangle, ArrowLeft, RotateCcw } from "lucide-react";
import type { StoryScene } from "../../data/story-manifest";

/**
 * The panel: image in a paper frame, optional caption strip beneath, and — on a
 * genuine media failure only — a blocking card with Retry and a way out.
 */
export default function StoryStage({
  scene,
  captions,
  showError,
  onRetry,
  onLeave,
}: {
  scene: StoryScene;
  captions: boolean;
  showError: boolean;
  onRetry: () => void;
  onLeave: () => void;
}) {
  return (
    <div className="relative">
      <figure className="overflow-hidden rounded-xl border border-ink/10 bg-white p-2 shadow-md">
        <img
          src={scene.image}
          alt={scene.title}
          className="block w-full rounded-lg"
          draggable={false}
        />
        <figcaption className="sr-only">{scene.title}</figcaption>
      </figure>

      {captions && (
        <div
          data-testid="caption-strip"
          className="mt-2 rounded-lg bg-ink px-4 py-3 text-[14px] leading-relaxed text-cream"
        >
          {scene.transcript ? (
            scene.transcript
          ) : (
            <span className="opacity-70">Caption script for this scene is not loaded yet.</span>
          )}
        </div>
      )}

      {showError && (
        <div
          role="alert"
          className="absolute inset-0 grid place-items-center rounded-xl bg-cream/95 p-6"
        >
          <div className="max-w-sm text-center">
            <AlertTriangle className="mx-auto text-orange" size={28} aria-hidden="true" />
            <p className="mt-3 font-display text-xl text-plum">
              This scene's narration didn't load
            </p>
            <p className="mt-2 text-sm text-ink-soft">
              The story can't continue until the audio plays. Check your connection, then
              retry.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex items-center gap-2 rounded-xl bg-teal-deep px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-teal-deep/90"
              >
                <RotateCcw size={16} aria-hidden="true" /> Retry
              </button>
              <button
                type="button"
                onClick={onLeave}
                className="inline-flex items-center gap-2 text-sm font-medium text-ink-soft underline decoration-ink/30 underline-offset-4 hover:text-plum"
              >
                <ArrowLeft size={16} aria-hidden="true" /> Leave the story
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 4: Implement StoryPlayer**

Create `app/src/components/story/StoryPlayer.tsx`:

```tsx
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
  children: React.ReactNode;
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
```

- [ ] **Step 5: Implement useStoryAudio**

Create `app/src/components/story/useStoryAudio.ts`:

```ts
import { useCallback, useEffect, useRef, useState } from "react";

/**
 * One HTMLAudioElement per mounted story screen. `src` changes swap the track
 * and restart playback. `error` is driven only by the media element's own error
 * event — a rejected play() is the autoplay policy, which the Begin gate's
 * gesture already satisfies, so it must not be mistaken for a broken file.
 */
export function useStoryAudio(src: string) {
  const el = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState(false);
  const [nonce, setNonce] = useState(0); // bump to re-fetch the same file

  useEffect(() => {
    const audio = new Audio();
    audio.preload = "auto";
    audio.src = `${src}?v=${nonce}`;
    el.current = audio;

    const onTime = () => setElapsed(audio.currentTime);
    const onDur = () => setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const onErr = () => setError(true);
    const onLoaded = () => setError(false);

    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("durationchange", onDur);
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("error", onErr);
    audio.addEventListener("loadeddata", onLoaded);

    setElapsed(0);
    setDuration(0);
    setPlaying(false);
    setError(false);

    // Unmount must stop sound: a detached element keeps playing otherwise.
    return () => {
      audio.pause();
      audio.src = "";
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("durationchange", onDur);
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("error", onErr);
      audio.removeEventListener("loadeddata", onLoaded);
      el.current = null;
    };
  }, [src, nonce]);

  const play = useCallback(async () => {
    try {
      await el.current?.play();
    } catch {
      // Autoplay policy — the Begin gate's gesture normally prevents this.
      // Not a load failure, so it must not raise the error block.
    }
  }, []);

  const pause = useCallback(() => {
    el.current?.pause();
  }, []);

  const replay = useCallback(() => {
    const audio = el.current;
    if (!audio) return;
    audio.currentTime = 0;
    void play();
  }, [play]);

  const toggleMute = useCallback(() => {
    const audio = el.current;
    if (!audio) return;
    audio.muted = !audio.muted;
    setMuted(audio.muted);
  }, []);

  const onEnded = useCallback((cb: () => void) => {
    const audio = el.current;
    if (!audio) return () => {};
    const handler = () => cb();
    audio.addEventListener("ended", handler);
    return () => audio.removeEventListener("ended", handler);
  }, []);

  return { el, playing, muted, elapsed, duration, error, play, pause, replay, toggleMute, onEnded };
}
```

Note: `onEnded` registers against the element that exists at call time; the container re-registers whenever the scene changes (Task 9).

- [ ] **Step 6: Run and confirm pass**

Run: `cd app && npx vitest run src/components/story/StoryStage.test.tsx`

Expected: PASS, 5 tests.

- [ ] **Step 7: Typecheck**

Run: `cd app && npx tsc -b --noEmit`

Expected: no errors.

- [ ] **Step 8: Commit**

```bash
git add app/src/components/story/StoryStage.tsx app/src/components/story/StoryPlayer.tsx app/src/components/story/useStoryAudio.ts app/src/components/story/StoryStage.test.tsx
git commit -m "feat: story stage, control bar and audio hook with failure handling"
```

---

### Task 8: The Story container — playback, persistence, keyboard

**Files:**
- Modify: `app/src/sections/Story.tsx`
- Create: `app/src/components/story/StoryBegin.tsx`
- Test: `app/src/sections/Story.test.tsx` (append)

**Interfaces:**
- Consumes: `useStoryAudio`, `StoryTimeline`, `StoryStage`, `StoryRail`, `StoryPlayer`; `cardsAtScene` is used only via `StoryRail`; `nextScene`, `furthestFromResponses`, `isSceneUnlocked` from `../../data/story`; `STORY_SCENES`, `END_CARD`.
- Produces: full story behaviour at `/story`.

**State machine:** `phase: "begin" | "playing" | "ended"`. `scene: SceneId`, `furthest: SceneId`, `resumeFrom: SceneId | null`, `captions: boolean`, `lockedHint: SceneId | null`.

- [ ] **Step 1: Write the failing behavioural tests**

Append to `app/src/sections/Story.test.tsx` (replace the placeholder-shell assertion with the real ones):

```tsx
it("shows the Begin gate first and starts at scene 1 after Begin", async () => {
  mocks.responses = {};
  const user = userEvent.setup();
  renderStory();

  const begin = screen.getByRole("button", { name: /begin/i });
  await user.click(begin);

  expect(screen.getByRole("img", { name: "The Big Question" })).toBeInTheDocument();
  expect(screen.getByText("No questions raised yet.")).toBeInTheDocument();
});

it("offers Continue from the saved scene and Start from the beginning", () => {
  mocks.responses = { "0": { story_furthest: "4" } };
  renderStory();
  expect(screen.getByRole("button", { name: /continue from scene 4/i })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /start from the beginning/i })).toBeInTheDocument();
});

it("advances to the next scene when the narration ends", async () => {
  mocks.responses = {};
  const user = userEvent.setup();
  renderStory();
  await user.click(screen.getByRole("button", { name: /begin/i }));

  advanceAudioToEnd();
  expect(await screen.findByRole("img", { name: "Would You Let Him Swim?" })).toBeInTheDocument();
});

it("persists the furthest scene reached through saveResponse", async () => {
  mocks.responses = {};
  const user = userEvent.setup();
  renderStory();
  await user.click(screen.getByRole("button", { name: /begin/i }));
  advanceAudioToEnd();

  expect(mocks.saveResponse).toHaveBeenCalledWith(0, "story_furthest", "2");
});

it("blocks a locked scene and explains why", async () => {
  mocks.responses = {};
  const user = userEvent.setup();
  renderStory();
  await user.click(screen.getByRole("button", { name: /begin/i }));

  await user.click(screen.getByRole("button", { name: /scene 5/i }));
  expect(screen.getByText(/watch to here first/i)).toBeInTheDocument();
  expect(screen.getByRole("img", { name: "The Big Question" })).toBeInTheDocument();
});
```

Add the audio stub helper near the top of the test file (outside `describe`):

```tsx
/** jsdom has no media stack: drive the container's <audio> handlers by hand. */
function advanceAudioToEnd() {
  const audio = document.querySelector("audio") as HTMLAudioElement | null;
  // The hook creates the element via `new Audio()`, which is not in the DOM;
  // the container mirrors it in a hidden <audio> for tests and a11y.
  const el = audio ?? (window as unknown as { __storyAudio?: HTMLAudioElement }).__storyAudio;
  el?.dispatchEvent(new Event("ended"));
}
```

Because the hook uses `new Audio()` (not attached to the document), the container must render a hidden `<audio>` mirroring the source and, in test mode, expose the element. **Simpler and less test-only:** the container renders a real `<audio ref>` in the DOM (see Step 3) and the hook attaches to that ref rather than constructing its own. Update `useStoryAudio` accordingly in this task:

```ts
export function useStoryAudio(src: string) {
  const el = useRef<HTMLAudioElement | null>(null);
  // …same state…
  useEffect(() => {
    const audio = el.current;
    if (!audio) return;
    audio.src = `${src}?v=${nonce}`;
    audio.preload = "auto";
    // …same listeners…
  }, [src, nonce]);
  // …same callbacks…
}
```

Then `advanceAudioToEnd()` becomes:

```tsx
function advanceAudioToEnd() {
  const audio = document.querySelector("audio") as HTMLAudioElement;
  audio.dispatchEvent(new Event("ended"));
}
```

- [ ] **Step 2: Run and confirm failure**

Run: `cd app && npx vitest run src/sections/Story.test.tsx`

Expected: FAIL — no Begin button / no `<audio>`.

- [ ] **Step 3: Update the hook to bind to a DOM ref**

Modify `app/src/components/story/useStoryAudio.ts`: replace the `useEffect` body that does `const audio = new Audio()` with `const audio = el.current; if (!audio) return;`. Keep the rest identical.

- [ ] **Step 4: Implement StoryBegin**

Create `app/src/components/story/StoryBegin.tsx`:

```tsx
import { Play } from "lucide-react";

/** Begin gate: the user gesture browsers require before audio may play, plus
 *  the expectations (6 scenes, ~2 minutes) and the resume fork. */
export default function StoryBegin({
  resumeFrom,
  onBegin,
  onRestart,
}: {
  resumeFrom: number | null;
  onBegin: () => void;
  onRestart: () => void;
}) {
  return (
    <div className="mx-auto max-w-xl py-16 text-center">
      <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-orange-deep">
        Sustained inquiry · a six-scene story
      </p>
      <h2 className="mt-3 font-display text-4xl leading-tight text-plum">
        Would you let your brother swim there?
      </h2>
      <p className="mt-4 text-[15px] leading-relaxed text-ink-soft">
        One class, one big question, six scenes. Watch their questions change as they go —
        the big question never does.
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
      <p className="mt-6 text-xs text-ink-soft">About 2 minutes · sound on</p>
    </div>
  );
}
```

- [ ] **Step 5: Rewrite the Story container**

Replace `app/src/sections/Story.tsx`:

```tsx
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { Navigate, useNavigate } from "react-router-dom";
import { useSession } from "../session";
import { STORY_SCENES, type SceneId } from "../data/story-manifest";
import { furthestFromResponses, isSceneUnlocked, nextScene } from "../data/story";
import StoryBegin from "../components/story/StoryBegin";
import StoryTimeline from "../components/story/StoryTimeline";
import StoryStage from "../components/story/StoryStage";
import StoryRail from "../components/story/StoryRail";
import StoryPlayer from "../components/story/StoryPlayer";
import StoryEndCard from "../components/story/StoryEndCard";
import { useStoryAudio } from "../components/story/useStoryAudio";

const ease = { duration: 0.25, ease: "easeOut" as const };
const STORY_FIELD = "story_furthest";

export default function Story() {
  const { ready, user, responses, saveResponse } = useSession();
  const navigate = useNavigate();
  const reduced = useReducedMotion();

  const savedFurthest = useMemo(() => furthestFromResponses(responses), [responses]);
  const [furthest, setFurthest] = useState<SceneId>(savedFurthest);
  const [phase, setPhase] = useState<"begin" | "playing" | "ended">("begin");
  const [scene, setScene] = useState<SceneId>(savedFurthest);
  const [captions, setCaptions] = useState(false);
  const [lockedHint, setLockedHint] = useState<SceneId | null>(null);

  const sceneDef = STORY_SCENES[scene - 1];
  const audio = useStoryAudio(sceneDef.audio);

  // Furthest reached is monotonic: revisiting an earlier scene never relocks.
  const reach = (id: SceneId) => {
    setFurthest((f) => {
      if (id <= f) return f;
      void saveResponse(0, STORY_FIELD, String(id));
      return id;
    });
  };

  const goTo = useCallback(
    (id: SceneId) => {
      if (!isSceneUnlocked(id, furthest)) {
        setLockedHint(id);
        return;
      }
      setLockedHint(null);
      setScene(id);
    },
    [furthest],
  );

  // Advance when the narration ends; stop at the end card.
  useEffect(() => {
    return audio.onEnded(() => {
      const next = nextScene(scene);
      if (next) {
        setScene(next);
        reach(next);
      } else {
        setPhase("ended");
      }
    });
    // re-register whenever the scene (and therefore the element) changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene, audio.onEnded]);

  // Start each scene's audio once in the playing phase.
  useEffect(() => {
    if (phase === "playing") void audio.play();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene, phase]);

  useEffect(() => {
    setLockedHint(null);
  }, [scene]);

  // Keyboard: Left/Right scene, Space play, C captions, M mute, Esc exit.
  const captionsRef = useRef(captions);
  captionsRef.current = captions;
  useEffect(() => {
    if (phase !== "playing") return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key === "ArrowRight") {
        const next = nextScene(scene);
        if (next) goTo(next);
      } else if (e.key === "ArrowLeft") {
        if (scene > 1) goTo((scene - 1) as SceneId);
      } else if (e.key === " ") {
        e.preventDefault();
        audio.playing ? audio.pause() : void audio.play();
      } else if (e.key.toLowerCase() === "c") {
        setCaptions((c) => !c);
      } else if (e.key.toLowerCase() === "m") {
        audio.toggleMute();
      } else if (e.key === "Escape") {
        navigate("/");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, scene, goTo, audio, navigate]);

  if (!ready) {
    return (
      <main className="grid min-h-screen place-items-center bg-cream">
        <span
          role="status"
          aria-label="Loading"
          className="size-10 animate-spin rounded-full border-[3px] border-teal border-t-transparent"
        />
      </main>
    );
  }
  if (!user) return <Navigate to="/" replace state={{ from: "/story" }} />;

  return (
    <main className="min-h-screen bg-cream">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={() => navigate("/")}
          className="inline-flex items-center gap-2 text-sm font-medium text-ink-soft hover:text-plum"
        >
          <ArrowLeft size={16} aria-hidden="true" /> Back
        </button>
        <h1 className="font-display text-base text-plum sm:text-lg">
          Sustained Inquiry · The Story
        </h1>
        <span className="w-16" aria-hidden="true" />
      </header>

      <div className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
        {phase === "begin" && (
          <StoryBegin
            resumeFrom={savedFurthest > 1 ? savedFurthest : null}
            onBegin={() => setPhase("playing")}
            onRestart={() => {
              setScene(1);
              setPhase("playing");
            }}
          />
        )}

        {phase === "playing" && (
          <>
            <StoryTimeline
              current={scene}
              furthest={furthest}
              onSelect={goTo}
              onLockedSelect={(id) => setLockedHint(id)}
            />

            {lockedHint && (
              <p role="status" className="mb-2 mt-1 text-sm text-orange-deep">
                Watch to here first — scene {lockedHint} unlocks once you reach it.
              </p>
            )}

            <div className="mt-4 grid gap-5 lg:grid-cols-[1fr_22rem] xl:grid-cols-[1fr_24rem]">
              <div className="min-w-0">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={scene}
                    initial={reduced ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={reduced ? undefined : { opacity: 0 }}
                    transition={ease}
                  >
                    <StoryStage
                      scene={sceneDef}
                      captions={captions}
                      showError={audio.error}
                      onRetry={() => window.location.reload()}
                      onLeave={() => navigate("/")}
                    />
                  </motion.div>
                </AnimatePresence>

                <StoryPlayer
                  playing={audio.playing}
                  muted={audio.muted}
                  captions={captions}
                  onTogglePlay={() => (audio.playing ? audio.pause() : void audio.play())}
                  onReplay={audio.replay}
                  onToggleMute={audio.toggleMute}
                  onToggleCaptions={() => setCaptions((c) => !c)}
                  onExit={() => navigate("/")}
                  elapsed={audio.elapsed}
                  duration={audio.duration}
                />

                <audio ref={audio.el} hidden={true} aria-hidden="true" />
              </div>

              <aside className="lage:sticky lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)]">
                <StoryRail scene={scene} />
              </aside>
            </div>
          </>
        )}

        {phase === "ended" && (
          <StoryEndCard
            onReplay={() => {
              setScene(1);
              setPhase("playing");
            }}
            onExit={() => navigate("/")}
          />
        )}
      </div>

      <p className="sr-only" role="status">
        {phase === "playing" ? `Scene ${scene}: ${sceneDef.title}` : ""}
      </p>
    </main>
  );
}
```

Two cleanups before running: remove the stray `lage:sticky` class (a typo) so the aside reads `className="lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)]"`, and note that `onRetry` should re-fetch the same file rather than reload the page — use the hook's nonce:

Add to `useStoryAudio`'s return: `retry: () => setNonce((n) => n + 1)`, and pass `onRetry={audio.retry}`.

- [ ] **Step 6: Implement StoryEndCard**

Create `app/src/components/story/StoryEndCard.tsx`:

```tsx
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
```

- [ ] **Step 7: Run the story tests**

Run: `cd app && npx vitest run src/sections/Story.test.tsx`

Expected: PASS — begin gate, resume fork, audio-ended advance, persistence, lock hint.

- [ ] **Step 8: Typecheck and run the whole suite**

Run: `cd app && npx tsc -b --noEmit && npm test`

Expected: no type errors; every test passes.

- [ ] **Step 9: Commit**

```bash
git add app/src/sections/Story.tsx app/src/sections/Story.test.tsx app/src/components/story/StoryBegin.tsx app/src/components/story/StoryEndCard.tsx app/src/components/story/useStoryAudio.ts
git commit -m "feat: story playback — begin gate, auto-advance, persistence, keyboard"
```

---

### Task 9: Aesthetic polish — paper, notes, marker lines

**Files:**
- Modify: `app/src/styles.css`
- Modify: `app/src/components/story/StoryRail.tsx` (class only)
- Modify: `app/src/sections/Story.tsx` (page class only)

**Interfaces:** none new.

- [ ] **Step 1: Add the paper texture and reduced-motion rules**

Append to `app/src/styles.css`:

```css
/* Story: a faint laid-paper grain, drawn with gradients so no image ships. */
.story-paper {
  background-color: var(--color-cream);
  background-image:
    repeating-linear-gradient(
      0deg,
      rgba(35, 36, 43, 0.022) 0 1px,
      transparent 1px 4px
    ),
    radial-gradient(circle at 20% 10%, rgba(255, 255, 255, 0.55), transparent 45%);
}

/* Sticky notes sit slightly askew; honour reduced motion by removing the tilt
   transition only (the tilt itself is static, not motion). */
.story-note {
  transition: transform 160ms ease-out, box-shadow 160ms ease-out;
}
.story-note:hover {
  transform: translateY(-1px);
  box-shadow: 0 6px 16px rgba(35, 36, 43, 0.12);
}

@media (prefers-reduced-motion: reduce) {
  .story-note {
    transition: none;
  }
}
```

- [ ] **Step 2: Apply the paper class to the story main element**

In `app/src/sections/Story.tsx`, change the outer `<main className="min-h-screen bg-cream">` to:

```tsx
    <main className="story-paper min-h-screen">
```

- [ ] **Step 3: Give the rail cards the note class**

In `app/src/components/story/StoryRail.tsx`, change the card article's className from:

```tsx
            className="rounded-md border border-note-edge bg-note p-3 shadow-sm"
```

to:

```tsx
            className="story-note rounded-md border border-note-edge bg-note p-3 shadow-sm"
```

- [ ] **Step 4: Verify the build**

Run: `cd app && npm run build`

Expected: `tsc -b` clean, Vite build succeeds, and `app/dist/story/scene-01.jpg` exists:

```bash
ls app/dist/story | head
```

- [ ] **Step 5: Manual check in the browser**

Run: `cd app && npm run dev`, enter as a trainee, open the story from the landing card, then confirm:

1. Begin gate appears; Begin starts scene 1 with sound.
2. Scene advances automatically at the end of each narration; the timeline chip updates.
3. The wall is empty at scenes 1–2, shows Q1–Q5 at scene 3, adds reframes + Q6/Q7 at scene 4, prioritises and parks at scene 5, adds Q8 at scene 6.
4. Clicking a locked chip shows the "Watch to here first" hint and does not change the scene.
5. Captions toggle reveals the strip (placeholder text until scripts arrive).
6. After scene 6 the end card shows the full trail.
7. Reload mid-story: the Begin card offers "Continue from scene N".
8. Tab to a chip and press Enter; press Left/Right, Space, C, M, Esc.
9. In devtools, block `*.mp3` and reload: the failure block appears with Retry and Leave, and the story does not advance.

- [ ] **Step 6: Commit**

```bash
git add app/src/styles.css app/src/components/story/StoryRail.tsx app/src/sections/Story.tsx
git commit -m "style: story paper texture and sticky-note interactions"
```

---

## Self-Review

**Spec coverage**
- Standalone `/story`, session-gated, landing card → Task 5, pinning Review Focus 2.
- Six scenes, auto-advance, no interruption → Task 8.
- Timeline: thumbnail chips, stage groups, three pending stages, locks → Task 4.
- Growing wall, canonical numbering, reframes in place, parked notes → Task 6 + Task 3.
- Case-file aesthetic, tokens, reduced motion → Task 2 (tokens) + Task 9.
- Assets moved, mp3 MIME → Task 1.
- Resume + restart fork → Task 8.
- Hard block on genuine audio failure → Task 7 + Task 8 wiring.
- Keyboard + live region + AA-safe tokens → Task 8.
- Behavioural tests → Tasks 3, 4, 5, 6, 7, 8.
- Captions toggle present; transcripts pending user-supplied scripts → Task 2 (`transcript: ""`), Task 7 renders a placeholder.
- Verbatim wording → Task 2 manifest, pinned by the big-question test.

**Placeholder scan**
- `transcript: ""` is a deliberate data state, not a plan placeholder, and is handled in Task 7 with an explicit fallback string. The user has agreed to supply scripts.
- No "TBD"/"implement later" remain. The one typo I flagged (`lage:sticky`) is called out with the corrected class in Task 8 Step 5.

**Type consistency**
- `SceneId` is used identically in the manifest, `story.ts`, all components and the container. `WallCard` extends `NtkQuestion`. `saveResponse(0, …)` matches the `sectionId: number` signature in `session.tsx:23`. `useStoryAudio`'s return is consumed exactly as declared (plus `retry`, added in Task 8 Step 5 and declared in the same step).

**Review Focus coverage**
1. Audio failure → Task 7 (`StoryStage` failure block test) + Task 9 manual step 9.
2. Deep link without session → Task 5 test "sends an unauthenticated trainee back to the landing page".
3. Non-cumulative jumps → Task 3 test "scene 2 from scene 5 shows an empty wall" + Task 6 last test.
4. Audio stops on leave → the hook's unmount teardown (`audio.pause(); audio.src = ""`). **Gap found:** no test pins it. Add to Task 7 a test that unmounting the hook pauses the element — this requires rendering a tiny harness component and asserting `pause` was called via a spy on `HTMLMediaElement.prototype.pause`.
5. Refresh must not relock → Task 8 test "offers Continue from the saved scene", plus `reach()` being monotonic.

Fixing gap 4 inline: `app/src/components/story/useStoryAudio.test.tsx` (create in Task 7) asserts that unmount calls `pause()` and clears `src`:

```tsx
import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useStoryAudio } from "./useStoryAudio";

describe("useStoryAudio teardown", () => {
  it("pauses and clears the element on unmount", () => {
    const pause = vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
    const audio = document.createElement("audio");
    // The hook binds to a ref; mount through a wrapper that assigns it.
    function Harness() {
      const a = useStoryAudio("/story/scene-01.mp3");
      a.el.current = audio;
      return null;
    }
    const { unmount } = renderHook(() => Harness());
    unmount();
    expect(pause).toHaveBeenCalled();
    expect(audio.getAttribute("src") ?? audio.src).toBe("");
  });
});
```

(If `renderHook` is not exported by the installed version, use `render` with the same `Harness` and unmount from the render result — the assertions are unchanged.)
