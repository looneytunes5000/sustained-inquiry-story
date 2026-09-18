# Sustained Inquiry: Pre-Session Prep

Self-paced interactive webapp that VTC teacher trainees complete **before** the live
1.5-hour PBL training session on Sustained Inquiry. It builds foundational understanding,
gives hands-on practice, and captures trainee responses so the trainer can personalise
the live session.

**Status: demo build** — sections 1, 2, 4, 6 + completion screen + trainer dashboard.
Sections 3 (Sort-It-Out) and 5 (QFT Practice) arrive in phase 2 and appear as locked
nav items. See `docs/superpowers/plans/2026-09-17-sustained-inquiry-prep-webapp.md`.

## Architecture

```
app/    React SPA (Vite + TypeScript + Tailwind v4) → builds to static files
api/    Thin PHP 8 API (PDO) — SQLite locally, MySQL on the VTC server
```

No login: trainees identify with name + email on the landing page; the same email
resumes their progress. The trainer dashboard lives at the secret URL `/admin`,
guarded by the password in `api/config.php`.

## Local development

One-time:

```bash
# 1. Portable PHP (no admin rights) — see plan Task 2 Step 1
mkdir -p tools && curl -L -o tools/php.zip <php-8.3-nts-win64-zip-url>
unzip -q tools/php.zip -d tools/php && rm tools/php.zip
cp tools/php/php.ini-development tools/php/php.ini
#   in php.ini: set extension_dir="ext", uncomment pdo_sqlite + sqlite3 + pdo_mysql

# 2. Frontend deps
cd app && npm install
```

Every day (two terminals):

```bash
# terminal 1 — API on :8090
api/../tools/php/php.exe -S 127.0.0.1:8090 api/router.php   # from repo root:
tools/php/php.exe -S 127.0.0.1:8090 api/router.php

# terminal 2 — Vite dev server on :5173 (proxies /api → :8090)
cd app && npm run dev
```

Open http://localhost:5173 · dashboard at http://localhost:5173/admin

### Tests

```bash
cd app && npm test          # Vitest (autosave timing, store logic, components)
bash api/tests/run-all.sh   # PHP API integration tests (scratch SQLite DB)
```

## Offline demo (workshop laptop)

```bash
cd app && npm run build       # → app/dist/
tools/php/php.exe -S 127.0.0.1:8090 api/router.php
```

One port serves everything at http://127.0.0.1:8090 — no internet needed
(fonts are self-hosted via npm). Click **Load demo data** in `/admin` first.

## Deploy to the VTC server (PHP + MySQL)

1. Create a MySQL database, import `api/schema.mysql.sql`.
2. Edit `api/config.php`:
   - `db.dsn` → `mysql:host=...;dbname=...;charset=utf8mb4` + user/pass
   - `admin_password` → change it
   - `seed_enabled` → `false`
   - `session.date/time/venue/deadline` → the real session details
3. Upload `app/dist/*` as the webroot (or subfolder) + the `api/` folder beside it.
4. Ask IT to enable `mod_rewrite` (see `api/.htaccess`), or map `/api` to `api/index.php`.
5. When the real provocation video exists: set `video.enabled=true` + `video.url`
   (+ captions) in `api/config.php` — S1 swaps its written scenario comparison
   (spec Appendix A) for the player automatically.

## Content editing guide

| What | Where |
|------|-------|
| Session date/time/venue/deadline, video, admin password, seed toggle | `api/config.php` |
| Section copy, quiz questions, inquiry-cycle nodes + discipline examples | `app/src/content.ts`, `app/src/quiz.ts` |
| Sort-It-Out cards, QFT content (phase 2) | `spec_tables.txt` / `spec_extract.txt` (source of truth) |

Trainee-facing quiz/feedback text is verbatim from `spec.docx` — change it only with
the trainer's sign-off.

## Trainer workflow before the live session

1. Open `/admin`, sign in.
2. **Overview**: completion tracker + quiz aggregates (% first-attempt correct per
   question — the spec's 80% success criterion is readable at a glance).
3. **Responses**: filter by subject area, search, **Export CSV** for the session prep doc.
