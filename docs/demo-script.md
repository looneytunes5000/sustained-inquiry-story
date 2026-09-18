# Demo script — Sustained Inquiry pre-session prep (W3)

Everything below runs **offline from this laptop**. Two terminals are already
sufficient; nothing needs the internet.

## Before you present (5 minutes)

```bash
# 1. reset to a clean demo dataset (optional but recommended)
rm -f api/data/app.db

# 2. terminal 1 — API
tools/php/php.exe -S 127.0.0.1:8090 api/router.php
```

Open http://127.0.0.1:8090 — the API serves the built app too, so this single
port is the whole demo (no Vite needed):

```bash
# only if you have not built the frontend yet:
cd app && npm run build && cd ..
```

Then open `/admin`, sign in (`clt-pbl-2026`), click **Load demo data** to put 12
believable trainees in the dashboard. Close that tab — the trainee demo should
not start from the admin view.

## The 6-minute walkthrough

| Beat | What you do | What you say |
|------|-------------|--------------|
| 1. Landing | Open `/` | "Trainees get one link from Moodle. No login, no password — name and email is enough, and the same email resumes wherever they left off." |
| 2. Entry | Type a name + email, pick a discipline, **Start** | "Subject area is optional but it lets us show discipline-relevant examples — engineering trainee, engineering example." |
| 3. S1 Provocation | Read the two scenarios, type a short reflection | "Two teachers, the same topic — the spec's own text fallback, so nobody is asked to reflect on a video that does not exist yet. The video slot is still wired for when the clip arrives, captions included. The reflection is required — no passive pages anywhere." |
| 4. S2 Cycle **(money shot)** | Click all five nodes; switch discipline chips | "Every stage must be opened before they can move on, and each shows a real example from their own discipline. Their subject area is actually used — a hospitality teacher lands on the hotel example." |
| 5. S4 Quiz | Answer Q1 deliberately **wrong**, show the "Try again" feedback, then answer correctly | "It's a self-check, never a grade. Wrong answers explain why and invite a retry — and every attempt is stored, so I can see which idea to reinforce live." |
| 6. S6 Module | Fill one field | "This is the payoff: their own module, a real problem, an entry event idea. It lands in my dashboard before the session." |
| 7. Completion | Open **Finish → summary** | "Positive framing, their answers recapped, session details from config, and a print summary they can bring along." |
| 8. Dashboard | Open `/admin`, sign in | "Completion tracker, quiz aggregates per question — the 80% success criterion is visible at a glance — and every response, filterable and exportable to CSV." |

## Numbers to quote

- Spec target completion time 30–40 minutes; 6 sections (4 in this phase).
- Success criteria the dashboard makes measurable: 80%+ correct on quiz Q1–Q2,
  90%+ completion of the module reflection, 85%+ finish all sections.
- Seeded demo data: 12 trainees, 53% fully complete, 86% average first-attempt score.

## Questions you will get

**"Where does this live for real?"** — Same PHP + MySQL stack as the existing CLT
site: upload `app/dist/*` + `api/`, import `api/schema.mysql.sql`, change the
password in `api/config.php`, set `seed_enabled=false`. Trainee data stays on VTC
infrastructure.

**"What about the video?"** — S1 currently ships the spec's written scenario
comparison (Appendix A), so the section is complete and honest as-is. When the
clip exists, set `video.enabled=true` + `url` + `captions_url` in
`api/config.php` — no code change, no rebuild.

**"When do sections 3 and 5 arrive?"** — They're already in the nav as locked
"Phase 2" items: Sort-It-Out drag-and-drop and QFT practice. They were
deliberately deferred after sections 1/2/4/6 (the spec's own priority order).

## Reset between rehearsals

```bash
rm -f api/data/app.db      # server recreates the schema on the next request
```
Then reload `/admin` and click **Load demo data** again.
