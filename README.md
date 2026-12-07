# Sustained Inquiry: Story, QFT and SIFT

A single public site for VTC teachers, in the order the workshop uses it:

1. **The Story** — a ten-scene visual story of one class carrying a driving
   question through QFT, gathering and critique, with narration, captions and
   four optional micro videos.
2. **Question Formulation Technique** — the five QFT steps, in the order you
   would run them, each with its rules, tip, slide exercise and clip, closing on
   a one-screen recap. The Silver Beach class runs through the five clips.
3. **SIFT Search Simulator** — a self-contained page for practising the SIFT
   fact-checking moves (Stop, Investigate the source, Find better coverage,
   Trace to the original).

The landing at `/` introduces all three and links to them; `/story` is the
player, `/qft` the teaching page and `/sift` the simulator (which mounts
`sift.html`, kept as a self-contained page). There is no
sign-in: story progress is kept in `localStorage` (`pbl:story_progress`), so a
returning viewer is offered resume or restart.

The earlier self-paced pre-work flow (S0 entry form, S1–S6, quiz, completion
screen, `/admin` dashboard) has been retired; its sources are kept in
`archive/pre-work/` for reference only.

## Architecture

```
app/         React 19 SPA (Vite + TypeScript + Tailwind v4) → app/dist
app/public/  Runtime assets: story media (public/story/), QFT clips
             (public/qft/) + sift.html
standalone/  Second Vite root publishing the same landing + story + QFT + SIFT
site/        Committed build of standalone/, ready to serve
```

`app/public/story/` is the single media root both builds copy from. To replace a
scene image, drop the new file over the same filename there and rebuild — never
edit a `dist/`.

`site/` is a committed copy of the standalone build for the self-hosted server,
served at `/aiapplication/PBL_facilitation_series_w3/sustained_inquiry/`. After
changing the site, run `cd standalone && npm run build:site` and commit `site/`
again.

## Local development

```bash
cd app && npm install     # once per root
cd app && npm run dev     # Vite on :5173 — landing, /story, /qft, /sift

cd standalone && npm install
cd standalone && npm run dev   # same pages under /sustained-inquiry-story/
```

### Tests and builds

```bash
cd app && npm test            # Vitest + Testing Library
cd app && npm run build       # tsc -b && vite build → app/dist
cd standalone && npm run build                                  # → standalone/dist
cd standalone && npm run build:site                             # → site/, production base
```

## Deploy to the VTC server

Upload the contents of `site/` to the folder served at
`clt.vtc.edu.hk/aiapplication/PBL_facilitation_series_w3/sustained_inquiry/`.
Everything is static — the four pages are real files (`index.html`,
`story/index.html`, `qft/index.html`, `sift/index.html`, plus the self-contained
`sift.html`), so only directory-index serving is required, no rewrite rules.

The `--base` is baked into `build:site`, so the server path and the build must
agree. If the folder changes, change `standalone/package.json`'s `build:site`
and rebuild.

## Content editing

| What | Where |
|------|-------|
| Scenes, stages, questions, driving question, captions | `app/src/data/story-manifest.ts` |
| Scene narration + images | `app/public/story/` (`scene-01…10.mp3/.jpg`) |
| QFT step posters | `app/public/qft/` (`step-1…5.jpg`) |
| QFT step clips | Panopto (`vtc.ap.panopto.com`); session ids live in `QFT.tsx` |
| QFT page copy | `app/src/sections/QFT.tsx` |
| SIFT simulator | `app/public/sift.html` |
| Landing copy | `app/src/sections/Landing.tsx` |

Story copy is verbatim from `story/Story 2.docx`; change it only with the
trainer's sign-off. Scene 6 is two panels under one filename pair
(`scene-06a.jpg` 0–12 s, `scene-06b.jpg` 13–30 s) that cross-fade at the audio
midpoint.
