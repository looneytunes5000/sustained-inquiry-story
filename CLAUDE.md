# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this repo is

Two front-ends over one small PHP API, all shipping from one folder:

| Path | What it is |
|---|---|
| `app/` | The training app — React 19 + Vite + TS + Tailwind v4 SPA (landing → S1–S6 → done, plus `/admin`). |
| `api/` | Thin PHP 8 API (PDO). SQLite locally, MySQL on the VTC server. Also serves the built SPA for the offline demo. |
| `standalone/` | A second Vite root publishing **only** the visual story for a public URL. Imports the story screen from `../app/src` so the two builds cannot drift. |
| `docs/superpowers/plans/` | The implementation plans; they carry the settled requirements and reviewer focus areas. |
| `story/`, `spec.docx` | Source material. Copy from these is verbatim content, not draft prose. |

`app/` and `standalone/` have separate `package.json`, `node_modules` and Vite configs — install and run them independently.

## Commands

```bash
# API on :8090 (portable PHP, no admin rights — see README for the one-time setup)
tools/php/php.exe -S 127.0.0.1:8090 api/router.php
```

```bash
# Training app dev server on :5173 (proxies /api → :8090)
cd app && npm run dev
```

```bash
cd app && npm test                    # all Vitest suites
cd app && npx vitest run src/data/story.test.ts   # one file
cd app && npx vitest run -t "cardsAtScene"        # one test name
cd app && npm run build               # tsc -b && vite build → app/dist
```

```bash
bash api/tests/run-all.sh             # API integration tests, scratch SQLite DB on :8091
```

```bash
cd standalone && npm run dev          # story only, :5174
cd standalone && npm run build        # → standalone/dist
```

There is no linter configured; `npm run build` runs `tsc -b` and is the type gate.

The offline demo is one port: `cd app && npm run build`, then run the PHP server above and open `http://127.0.0.1:8090` — `api/router.php` serves `app/dist` (with byte-range support so audio/video can seek) and falls back to `index.html`. `standalone/` is **not** served by that router; it is built separately for publishing under `STORY_BASE` (defaults to `/sustained-inquiry-story/`, matching a GitHub Pages project path).

## Architecture

### API — `api/index.php` is the whole surface

A single `match(true)` dispatcher on path + method. Endpoints: `/health`, `/config`, `/entry`, `/state`, `/response`, `/progress`, `/quiz`, and `/admin/*`. Everything returns `{ok: true, ...}` or `{ok: false, error}` with a 4xx/5xx; the typed client in `app/src/api.ts` throws on either.

- **No login.** A trainee is identified by email (`/entry` find-or-creates, lowercased). The client keeps the email in `localStorage` (`pbl:email`) and calls `/state` on boot, which is how the same email resumes progress.
- **Admin** is a secret URL + shared password compared with `hash_equals`, sent as `X-Admin-Password` (or `?p=` for the CSV export link, which cannot set a header).
- **`api/db.php` bootstraps the schema on every connection** (`CREATE TABLE IF NOT EXISTS` from the dialect-matching `schema.*.sql`), so there is no migration step — add columns by editing both schema files.
- **Queries must stay portable SQLite/MySQL.** `upsert_response` is a deliberate UPDATE-then-INSERT rather than `ON CONFLICT`/`ON DUPLICATE KEY`. Timestamps come from `CURRENT_TIMESTAMP` or `gmdate`, never database-specific functions.
- **First-attempt correctness is the scoring model.** `/quiz` appends a row per click; `full_state` and `admin_overview` both take `MIN(id)` per (user, question). The tail of `api/tests/test-admin.sh` pins this (a wrong retry must not clear credit already earned), as do `app/src/quiz.test.ts` and `app/src/session.test.tsx`.
- `api/config.php` is the single source of truth for trainee-facing runtime config (session date/venue/deadline, video block, admin password, `seed_enabled`). It reaches the SPA via `GET /api/config` — never hardcode these in components. The `video.enabled` flip swaps S1's written scenario comparison for the real clip with no code change or rebuild.

### Training app — `app/src`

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
- Adding a story media **type** means adding the extension to the `$types` map in `api/router.php` (that map is also what makes the offline demo serve `mp3`/`mp4` correctly).

## Working rules for this repo

- **Copy is verbatim and reviewed.** Trainee-facing quiz/feedback text comes from `spec.docx`; Big Question and Q1–Q17 in `story-manifest.ts` come from `story/Story 2.docx`. Do not paraphrase, re-punctuate or "fix" grammar — the trainer signs off on wording changes. Scene titles and UI labels are the only authored copy.
- **No spoilers in the story.** The wall must show only what is true at the current scene; `cardsAtScene()` applies reveals cumulatively up to `scene` and never beyond, so jumping backwards matches watching forwards.
- **`docs/backlog-critique.md` lists known open findings** (including findings that are deliberate detector false positives and must not be "fixed"). Check it before treating an odd-looking choice as a bug.

## Git

The working tree is a linked worktree on OneDrive; `.git` is a **file** pointing at `C:/Users/tylorlun/.git-repos/pbl-webapp`. Git commands work normally from this directory, but never `git init` here — OneDrive's file syncing corrupts a real git dir. There is no remote configured.

Commit messages and PR descriptions end with the attribution lines given in the session's system reminder.
