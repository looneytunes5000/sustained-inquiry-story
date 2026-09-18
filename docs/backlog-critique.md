# Backlog — design critique findings not yet fixed

Source: `$impeccable critique` run on 2026-09-18 (dual-agent: independent design
review + detector/browser evidence). Full report:
`.impeccable/critique/2026-09-18T03-50-05Z__app-src.md`.
Design health at that run: **27/40** (Acceptable).

## Fixed in the same session (2026-09-18)

- **P0** Mobile `.diag-cut` clipped the S1 hint mid-sentence → S1 redesigned around
  the spec's written scenario comparison (no clipped copy, nothing to reflect on blind).
- **P0** Quiz re-takes erased first-attempt credit (a 3/3 pass displayed "You got 0/3")
  → `recordQuiz` now freezes first-attempt correctness; verified by unit tests + an
  end-to-end 3/3 run.
- **P1** Admin kicker labels failed AA contrast (`text-teal` on cream = 3.4:1) →
  `text-teal-deep` (6.3:1).
- **P1** Subject area was collected but ignored → S2 now preselects the trainee's
  discipline from their subject area (`disciplineFromSubject`, alias-matched, falls
  back to Engineering, manual override kept, note shown).
- **P3 (copy)** Landing intro said "complete all 6 sections" while the progress bar
  counts 4 → reworded to the 4 core sections with the 2 later ones named.

## Open (prioritised)

### P1
1. **Mobile S2: tapping a node appears to do nothing** — the detail panel renders
   ~900px below the fold with no scroll-into-view. Fix: `scrollIntoView({behavior:'smooth'})`
   on select below `md` (skip under reduced motion).
2. **Interrupted-flow state loss** — `visited` node ids (S2) and quiz position (S4) are
   component state: returning to S2 shows 0/5 again; a quiz closed on the recap reopens
   at Question 1. Fix: persist both through the state API and rehydrate on mount.

### P2
3. **Disabled Continue states the requirement on S2 only** — S1, S4 and S6 gate silently.
   Port S2's dynamic `continueLabel` pattern.
4. **Mobile nav drawer clips its first item** — the header title wraps to ~4 lines while
   the drawer is pinned at `top-16`. Fix: shorter mobile title or a measured offset.
5. **Line length 90–117 characters** in the S2 detail panel, quiz scenario and admin
   tables (detector). Fix: cap prose around 65–75ch.
6. **Silent autosave failure** — `useAutosave.flush` has no catch; on a failed request the
   indicator sticks on "Saving…" and the rejection is unhandled.
7. **Admin cramped padding** (children flush to a background edge) and **S2 nested cards**
   (card inside card) — both detector findings.

### P3
8. **Dashboard answers "who finished?" but not "what do I reteach?"** — quiz bars carry no
   question text; Responses shows raw field names (`reflection_video`) in alphabetical order.
   Fix: truncated scenario text above each bar, human-readable field labels, section icons.
9. **"Phase 2" is internal roadmap language** shown to trainees; consider trainee-facing
   wording ("arrives later — nothing for you to do here").
10. **Quiz recap `border-l-4` accent** and the **`transition: width`** on the progress bar —
    swap for a subtler accent and a `scaleX` transform (also flagged by the detector as a
    recognisable generated-UI tell).
11. **Per-route `document.title`** — the browser tab never changes, which weakens History
    and screen-reader context.
12. **ARIA pattern completeness** — the S2 discipline row uses `role="tab"` without
    `aria-controls`/arrow-key roving focus; quiz `role="radio"` options rely on Tab.

## Deliberate detector false positives (do not "fix")

`cream-palette`, `kicker-above-heading`, `hero-eyebrow-chip`, `all-caps-body` — these are
the briefed "elevated inherit" language from the CLT PBL reference site (cream field,
kicker labels above headings, eyebrow chips). The detector cannot know the brief; changing
them would break the requested identity.

## Phase 2 (product scope, already agreed)

S3 Sort-It-Out drag-and-drop · S5 QFT practice · dashboard QFT view with anonymise toggle ·
real provocation video · PDF export beyond the print summary · multi-language · VTC SSO.
