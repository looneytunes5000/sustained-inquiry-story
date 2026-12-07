# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this repo is

Two Vite roots over one shared component tree:

| Path | What it is |
|---|---|
| `app/` | The React 19 + Vite + TS + Tailwind v4 sources (landing, story, QFT, SIFT). `app/public/` holds all runtime media. |
| `standalone/` | A second Vite root publishing **only** the public visual story. Imports the story screen from `../app/src` so the two builds cannot drift. |
| `site/` | A committed build of `standalone/` for the self-hosted server. |
| `story/`, `spec.docx` | Source material. Copy from these is verbatim content, not draft prose. |

`app/` and `standalone/` have separate `package.json`, `node_modules` and Vite configs — install and run them independently.

## Commands

```bash
# Standalone build (test gate; app/ builds the same component tree)
cd app && npm test                    # all Vitest suites
cd app && npx vitest run src/data/story.test.ts   # one file
cd app && npx vitest run -t "cardsAtScene"        # one test name
cd app && npm run build               # tsc -b && vite build → app/dist
```

```bash
cd standalone && npm run dev          # story only, :5174
cd standalone && npm run build        # → standalone/dist
cd standalone && npm run build:site   # → site/, baked base for the server
```

There is no linter configured; `npm run build` runs `tsc -b` and is the type gate.

`site/` must be rebuilt (`npm run build:site`) after any change to the story or
QFT pages and committed, because it is what the VTC server actually serves.

## Architecture

### Training app — `app/src` (sources; not published)

- `session.tsx` — `SessionProvider` + `useSession()` holds user/progress/responses/quiz and is the only writer of server state. Mutations are optimistic locally, then fire-and-forget to the API. `recordQuiz` freezes first-attempt correctness client-side to match the server rule.
- `useAutosave` (same file) — 10s debounce while typing, immediate flush on blur, for section text fields.
- `App.tsx` — routes. `/story` sits **outside** `AppShell` so playback has no app chrome; `/section/3` and `/section/5` are `Phase2Card` placeholders.
- `content.ts` / `quiz.ts` — all trainee-facing copy, section definitions (`REQUIRED_SECTIONS = [1,2,4,6]`; S3/S5 are phase 2), discipline→example mapping. `disciplineFromSubject()` free-text matches the trainee's declared subject area so S2 shows examples from their own discipline.
- `styles.css` — Tailwind v4 `@theme` tokens (cream/ink/teal/plum/orange/moss…). **Use tokens, not raw colours**; text on cream uses the `*-deep` variants for AA contrast.

### The visual story

Shares one screen between the two builds, so changes here affect both.

- `app/src/data/story-manifest.ts` — the single source of truth: scenes, narration audio/image paths, NTK question base texts, the per-scene `reveals` patch schedule, stage groups, end-card copy. Content, no logic.
- `app/src/data/story.ts` — pure functions, no React: `cardsAtScene()`, `isStageUnlocked()`, `furthestFromResponses()`, `nextScene()`. Tested directly against the manifest.
- `app/src/sections/Story.tsx` — container. Owns the `begin → playing → ended` phase machine, scene index, captions, keyboard shortcuts (←/→ scene, Space, C, M, Esc), and persistence.
- `app/src/components/story/*` — presentational: timeline, stage, rail (the NTK wall), player, begin gate, end card, `useStoryAudio` hook.
- **Host-agnostic via `StoryShell`.** The app binds a session-backed shell (`useAppStoryShell`: `admitted` gate, exit → `/`); `standalone/src/story.tsx` (served at `<base>story/`, beside the landing `standalone/src/landing.tsx` and the copied-in `sift.html`) binds a localStorage-backed shell with no gate. Do not import `useSession` or the router inside the story components — that breaks the standalone build.
- **Progress storage.** Furthest-reached scene is stored in the generic responses table under the reserved slot `responses["0"].story_furthest` (section `0` is unused by the training sections). It is monotonic: revisiting an earlier scene never relocks.
- **Asset paths must go through `assetUrl()`** (`app/src/data/asset.ts`), which folds in Vite's `BASE_URL`. A leading-slash path works in the app but 404s in the published standalone build.
- Adding a story media **type** means adding the file under `app/public/story/` (or `app/public/qft/`) and referencing it in the manifest; the static server serves `.mp3`/`.mp4`/`.jpg` by extension.

## Working rules for this repo

- **Copy is verbatim and reviewed.** Trainee-facing quiz/feedback text comes from `spec.docx`; Big Question and Q1–Q17 in `story-manifest.ts` come from `story/Story 2.docx`. Do not paraphrase, re-punctuate or "fix" grammar — the trainer signs off on wording changes. Scene titles and UI labels are the only authored copy.
- **No spoilers in the story.** The wall must show only what is true at the current scene; `cardsAtScene()` applies reveals cumulatively up to `scene` and never beyond, so jumping backwards matches watching forwards.

## Git

The working tree is a linked worktree on OneDrive; `.git` is a **file** pointing at `C:/Users/tylorlun/.git-repos/pbl-webapp`. Git commands work normally from this directory, but never `git init` here — OneDrive's file syncing corrupts a real git dir. Two remotes: `origin` (GitHub) and `gitea` (the VTC self-hosted mirror).

Commit messages and PR descriptions end with the attribution lines given in the session's system reminder.
