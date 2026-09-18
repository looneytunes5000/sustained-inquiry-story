# Sustained Inquiry Pre-Session Prep Webapp — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A self-paced interactive webapp (demo-first MVP) that VTC teacher trainees complete before a live PBL session on Sustained Inquiry, with a trainer dashboard capturing their responses.

**Architecture:** React SPA (Vite + TypeScript + Tailwind v4) built to static files, backed by a thin PHP 8 API (PDO: SQLite locally, MySQL on the VTC server). Trainees are identified by name + email on the landing page (no login); the same email resumes progress. All content is config/data-driven so the trainer can edit dates, video, and copy without touching components.

**Tech Stack:** React 18, Vite 5, TypeScript, Tailwind CSS v4, react-router-dom v7, framer-motion, lucide-react, @fontsource-variable (Fraunces, Inter); PHP 8 (portable zip on Windows), PDO (sqlite locally / mysql in production), Vitest + Testing Library.

**Spec:** `spec.docx` in the repo root (extracted text in `spec_extract.txt`, tables in `spec_tables.txt`). Decisions settled with the client in the grilling interview (2026-09-17), summarized below.

## Settled Decisions (from grilling interview — treat as binding)

1. **Purpose:** Demo/prototype first (present at a workshop), real cohort later.
2. **Scope this pass:** S0 landing, S1 video-stub + reflection, S2 inquiry-cycle (design showpiece), S4 quiz, S6 module reflection, S7 completion + basic dashboard. **S3 drag-and-drop and S5 QFT are deferred to phase 2** and appear in the nav as "Phase 2" locked items.
3. **Hosting:** VTC internal server only — PHP + MySQL (matches existing CLT site stack). Demo also runs offline from the user's laptop.
4. **Trainee login:** none — name + email + subject area on landing page; same email resumes progress (accepted risk: anyone can type a colleague's email).
5. **Dashboard access:** secret `/admin` URL + one password from `api/config.php` (`X-Admin-Password` header; export link uses `?p=` query param as the only exception).
6. **Seed data:** fake trainees so the dashboard looks alive; toggleable via config.
7. **Stack:** as above; portable PHP (no admin rights) for local dev.
8. **S1 video:** stub slot ("provocation video coming soon", config-driven label) with a fully working reflection prompt.
9. **Design:** "Elevated inherit" of https://clt.vtc.edu.hk/pbl/resources.php — cream background, teal/plum/orange accents, diagonal-cut section motifs, green check badges — with much stronger typography, hierarchy, motion, and interaction craft.

## Global Constraints

- Browser support: latest 2 versions of Chrome, Edge, Safari, Firefox (spec §7).
- Responsive: desktop, tablet, mobile — S2 diagram must stack vertically on small screens (spec §7, §4-S2).
- Accessibility: keyboard navigable, WCAG AA contrast on all text, semantic HTML, focus-visible styles everywhere (spec §7).
- Auto-save: every trainee interaction persists; exit and resume works (spec §7).
- Auto-save timing for text: save on blur AND every 10 s while typing (spec §4-S1).
- English only (multi-language is out of scope per spec §9).
- No CDN dependencies at runtime — fonts self-hosted via npm; app must work fully offline for the laptop demo.
- All trainee-facing copy comes verbatim from the spec (see `spec_extract.txt`); do not paraphrase spec-drafted content (quiz questions, feedback, card statements, section copy).
- Session date, time, venue, video-stub label, and seed toggle live ONLY in `api/config.php` and reach the frontend via `GET /api/config` — never hardcode them in components.
- PHP code targets PHP 8.0+ with `strict_types`; no Composer dependencies; stdlib PDO only.
- SQL stays portable between SQLite and MySQL: no dialect-specific upsert syntax (use UPDATE-then-INSERT), schema provided in two dialect files.
- Completion of required sections 1, 2, 4, 6 unlocks `/done`; sections 3 and 5 never block progress in this phase.
- Git: conventional-commit messages (`feat:`, `test:`, `chore:`…), commit after every task. Do not commit `tools/php/`, `app/node_modules/`, `app/dist/`, `api/data/`.

## File Structure

```
webapp/
├── app/                          # React SPA
│   ├── package.json              # deps: react, react-dom, react-router-dom, framer-motion, lucide-react,
│   │                             #      @fontsource-variable/fraunces, @fontsource-variable/inter
│   │                             # devDeps: vite, @vitejs/plugin-react, typescript, tailwindcss, @tailwindcss/vite,
│   │                             #          vitest, jsdom, @testing-library/react, @testing-library/jest-dom, @types/react(-dom)
│   ├── vite.config.ts            # react plugin, tailwind plugin, /api proxy, vitest config (jsdom)
│   ├── index.html
│   └── src/
│       ├── main.tsx              # router bootstrap
│       ├── App.tsx               # routes: /, /section/:id, /done, /admin
│       ├── styles.css            # @import "tailwindcss"; @theme design tokens; print styles
│       ├── content.ts            # ALL trainee-facing copy: sections, cycle nodes, discipline examples, quiz, config defaults
│       ├── api.ts                # typed fetch client, all endpoints
│       ├── session.tsx           # SessionContext + reducer + useAutosave hook
│       ├── components/
│       │   ├── AppShell.tsx      # left nav + progress bar + <Outlet/>
│       │   ├── Nav.tsx           # section list w/ checkmarks, Phase-2 locks
│       │   ├── ProgressBar.tsx
│       │   ├── SectionShell.tsx  # per-section header, kicker, next/prev buttons, completion gate
│       │   ├── TextField.tsx     # label + textarea/input + saved indicator
│       │   └── CheckBadge.tsx    # green circular check motif (reference-site inheritance)
│       ├── sections/
│       │   ├── Landing.tsx       # S0
│       │   ├── Video.tsx         # S1
│       │   ├── Cycle.tsx         # S2 (showpiece)
│       │   ├── CycleDiagram.tsx  # SVG ring + HTML node buttons
│       │   ├── Quiz.tsx          # S4
│       │   ├── Module.tsx        # S6
│       │   └── Done.tsx          # S7 + print summary
│       └── admin/Admin.tsx       # dashboard (gate + overview + responses + CSV)
├── api/
│   ├── index.php                 # front controller: all routes
│   ├── router.php                # router script for `php -S` (API + static dist + SPA fallback)
│   ├── config.php                # DB dsn, admin password, session info, seed toggle
│   ├── db.php                    # PDO connect + schema bootstrap
│   ├── schema.sqlite.sql
│   ├── schema.mysql.sql
│   ├── seed.php                  # fake trainees
│   ├── .htaccess                 # production Apache rewrite (api vs static)
│   ├── data/                     # SQLite db lives here (gitignored)
│   └── tests/
│       ├── run-all.sh            # starts server on :8091, runs all test-*.sh, kills it
│       ├── test-health.sh
│       ├── test-trainee.sh
│       └── test-admin.sh
├── tools/php/                    # portable PHP zip extraction (gitignored)
├── README.md                     # dev + deploy guide
└── docs/superpowers/plans/2026-09-17-sustained-inquiry-prep-webapp.md
```

---

### Task 1: Repo scaffold, design tokens, app shell smoke test

**Files:**
- Create: `.gitignore`, `app/package.json`, `app/vite.config.ts`, `app/tsconfig.json`, `app/index.html`, `app/src/main.tsx`, `app/src/App.tsx`, `app/src/styles.css`, `app/src/content.ts` (skeleton), `app/src/App.test.tsx`

**Interfaces:**
- Produces: npm scripts `dev`, `build`, `test`; design tokens in `styles.css` (@theme); `SECTIONS` array in `content.ts` (used by Task 5's Nav); empty-shell `App` that Task 5 replaces.

- [ ] **Step 1: Init git and ignore file**

```bash
cd "D:\OneDrive - Vocational Training Council - Staff\Tylor's CLT\Training and Workshop\PBL\W3\webapp"
git init
```

`.gitignore`:
```
node_modules/
dist/
tools/php/
api/data/
*.db
.playwright-mcp/
spec_extract.txt
spec_tables.txt
pbl-resources-full.png
```

- [ ] **Step 2: Scaffold Vite app**

```bash
npm create vite@latest app -- --template react-ts
cd app && npm install
npm install react-router-dom framer-motion lucide-react @fontsource-variable/fraunces @fontsource-variable/inter
npm install -D tailwindcss @tailwindcss/vite vitest jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event
```

Delete Vite boilerplate (`src/assets`, `src/App.css`, `src/index.css` contents replaced by `styles.css`).

- [ ] **Step 3: Design tokens — `app/src/styles.css`**

```css
@import "tailwindcss";
@import "@fontsource-variable/fraunces";
@import "@fontsource-variable/inter";

@theme {
  /* Elevated-inherit palette, sampled from clt.vtc.edu.hk/pbl */
  --color-cream: #f6f1e5;        /* page background */
  --color-cream-deep: #ece3cd;   /* alternating panels */
  --color-ink: #23242b;          /* primary text */
  --color-ink-soft: #5b5b64;     /* secondary text */
  --color-teal: #23908b;         /* primary brand */
  --color-teal-deep: #166b67;
  --color-plum: #5d2a3c;         /* headings, emphasis */
  --color-maroon: #6b2737;
  --color-orange: #e58a3c;       /* accents, highlights */
  --color-moss: #4f9d5d;         /* check badges, success */
  --color-blush: #f3d9c4;        /* subtle fills */

  --font-display: "Fraunces Variable", Georgia, serif;
  --font-sans: "Inter Variable", system-ui, sans-serif;
}

html { background: var(--color-cream); color: var(--color-ink);
       font-family: var(--font-sans); }
h1,h2,h3,.font-display { font-family: var(--font-display); }
:focus-visible { outline: 3px solid var(--color-teal); outline-offset: 2px; }
```

- [ ] **Section registry — `app/src/content.ts` (skeleton; Task 6+ fills the rest)**

```ts
export type SectionId = 1 | 2 | 3 | 4 | 5 | 6;
export interface SectionDef {
  id: SectionId;
  kicker: string;      // e.g. "Section 1"
  title: string;
  route: string;
  phase2?: boolean;    // deferred: locked in nav
  requiresVideo?: boolean;
}
export const SECTIONS: SectionDef[] = [
  { id: 1, kicker: "Section 1", title: "The Provocation", route: "/section/1" },
  { id: 2, kicker: "Section 2", title: "The Inquiry Cycle", route: "/section/2" },
  { id: 3, kicker: "Section 3", title: "Sort-It-Out", route: "/section/3", phase2: true },
  { id: 4, kicker: "Section 4", title: "Self-Check Quiz", route: "/section/4" },
  { id: 5, kicker: "Section 5", title: "QFT Practice", route: "/section/5", phase2: true },
  { id: 6, kicker: "Section 6", title: "Your Module", route: "/section/6" },
];
export const REQUIRED_SECTIONS: SectionId[] = [1, 2, 4, 6];
```

- [ ] **Step 4: Minimal App + smoke test**

`app/src/App.tsx`:
```tsx
export default function App() {
  return (
    <main className="min-h-screen p-8">
      <h1 className="text-4xl font-display text-plum">Sustained Inquiry: Pre-Session Prep</h1>
    </main>
  );
}
```

`app/src/App.test.tsx`:
```tsx
import { render, screen } from "@testing-library/react";
import App from "./App";

test("renders the app title", () => {
  render(<App />);
  expect(screen.getByRole("heading", { name: /sustained inquiry/i })).toBeInTheDocument();
});
```

`app/vite.config.ts` (vitest + proxy included now; proxy target is Task 2's server):
```ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { proxy: { "/api": "http://127.0.0.1:8090" } },
  test: { environment: "jsdom", setupFiles: "./src/test-setup.ts" },
});
```

`app/src/test-setup.ts`:
```ts
import "@testing-library/jest-dom/vitest";
```

- [ ] **Step 5: Run tests**

Run: `cd app && npx vitest run`
Expected: 1 test PASS.

- [ ] **Step 6: Commit**

```bash
git add -A && git commit -m "chore: scaffold React SPA with design tokens and smoke test"
```

---

### Task 2: Portable PHP + API skeleton (health endpoint, schema, config)

**Files:**
- Create: `tools/php/` (downloaded), `api/index.php`, `api/config.php`, `api/db.php`, `api/schema.sqlite.sql`, `api/schema.mysql.sql`, `api/router.php`, `api/.htaccess`, `api/tests/run-all.sh`, `api/tests/test-health.sh`

**Interfaces:**
- Produces: `db(): PDO` in `db.php`; `$CONFIG` array in `config.php`; JSON convention `{ok: bool, ...}` used by every later endpoint; `GET /api/health` → `{ok:true,dialect:"sqlite"|"mysql"}`.
- Produces: `api/router.php` serving the SPA from `app/dist/` in production/demo mode.

- [ ] **Step 1: Download portable PHP (no admin rights needed)**

```bash
mkdir -p tools && cd tools
curl -L -o php.zip https://downloads.php.net/~windows/releases/archives/php-8.3.14-nts-Win32-vs16-x64.zip
# if that URL 404s, list archives at https://downloads.php.net/~windows/releases/archives/
# and pick the latest php-8.3.x-nts-Win32-vs16-x64.zip
unzip -q php.zip -d php && rm php.zip
cd php && cp php.ini-development php.ini
```

Edit `tools/php/php.ini`: set `extension_dir = "ext"` and uncomment `extension=pdo_sqlite`, `extension=sqlite3`, `extension=pdo_mysql` (for the VTC server).

Verify:
```bash
./tools/php/php.exe -v
```
Expected: `PHP 8.3.x (cli)`.

- [ ] **Step 2: `api/config.php`**

```php
<?php
declare(strict_types=1);

// Single source of truth for demo-configurable values.
// The frontend fetches these via GET /api/config — never hardcode them in components.
return $CONFIG = [
    // On the VTC server switch to MySQL, e.g.:
    // 'mysql:host=localhost;dbname=pbl_prep;charset=utf8mb4', 'user', 'pass'
    'db' => ['dsn' => 'sqlite:' . __DIR__ . '/data/app.db', 'user' => null, 'pass' => null],

    'admin_password' => 'clt-pbl-2026',   // CHANGE before go-live
    'seed_enabled'   => true,             // demo only; set false for real cohort

    'session' => [
        'title'  => 'Sustained Inquiry: Pre-Session Prep',
        'date'   => 'TBC',   // e.g. 'Friday 14 November 2026'
        'time'   => 'TBC',
        'venue'  => 'TBC',
        'deadline' => 'TBC', // shown as "Complete this before …"
    ],
    'video' => [
        'enabled' => false,           // flip to true + set url when the real video arrives
        'url'     => '',
        'captions_url' => '',
    ],
];
```

- [ ] **Step 3: `api/schema.sqlite.sql`**

```sql
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  subject_area TEXT DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  last_active_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS responses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id),
  section_id INTEGER NOT NULL,
  field_name TEXT NOT NULL,
  value TEXT DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (user_id, section_id, field_name)
);
CREATE TABLE IF NOT EXISTS quiz_answers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id),
  question_id INTEGER NOT NULL,
  selected_option TEXT NOT NULL,
  is_correct INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS progress (
  user_id INTEGER NOT NULL REFERENCES users(id),
  section_id INTEGER NOT NULL,
  started_at TEXT,
  completed INTEGER NOT NULL DEFAULT 0,
  completed_at TEXT,
  UNIQUE (user_id, section_id)
);
```

- [ ] **Step 4: `api/schema.mysql.sql`** — same statements with `AUTO_INCREMENT`, `DEFAULT CURRENT_TIMESTAMP`, `ENGINE=InnoDB DEFAULT CHARSET=utf8mb4` per table.

- [ ] **Step 5: `api/db.php`**

```php
<?php
declare(strict_types=1);
require __DIR__ . '/config.php';

function db(): PDO {
    static $pdo = null;
    if ($pdo !== null) return $pdo;
    global $CONFIG;
    $c = $CONFIG['db'];
    $pdo = new PDO($c['dsn'], $c['user'], $c['pass'], [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);
    $isMysql = str_starts_with($c['dsn'], 'mysql:');
    $schema = __DIR__ . ($isMysql ? '/schema.mysql.sql' : '/schema.sqlite.sql');
    if (!$isMysql) {
        $dir = __DIR__ . '/data';
        if (!is_dir($dir)) mkdir($dir, 0777, true);
    }
    $pdo->exec(file_get_contents($schema));
    return $pdo;
}

function db_dialect(): string {
    global $CONFIG;
    return str_starts_with($CONFIG['db']['dsn'], 'mysql:') ? 'mysql' : 'sqlite';
}
```

- [ ] **Step 6: `api/index.php` — front controller with health + config routes**

```php
<?php
declare(strict_types=1);
require __DIR__ . '/db.php';

function json_out(array $data, int $status = 200): void {
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}
function body(): array {
    $raw = file_get_contents('php://input');
    $b = json_decode($raw ?: '[]', true);
    return is_array($b) ? $b : [];
}
function require_fields(array $b, array $fields): void {
    foreach ($fields as $f)
        if (!isset($b[$f]) || $b[$f] === '')
            json_out(['ok' => false, 'error' => "Missing field: $f"], 422);
}

$path = rtrim(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) ?? '/', '/');
if (str_starts_with($path, '/api')) $path = substr($path, 4);
$path = $path === '' ? '/' : $path;
$method = $_SERVER['REQUEST_METHOD'];

match (true) {
    $path === '/health' && $method === 'GET'
        => json_out(['ok' => true, 'dialect' => db_dialect()]),
    $path === '/config' && $method === 'GET'
        => json_out(['ok' => true, 'config' => [
            'session' => $CONFIG['session'], 'video' => ['enabled' => $CONFIG['video']['enabled']],
            'seed_enabled' => $CONFIG['seed_enabled'],
        ]]),
    default => json_out(['ok' => false, 'error' => 'Not found'], 404),
};
```

- [ ] **Step 7: `api/router.php` for the PHP built-in server (and offline demo)**

```php
<?php
// php -S 127.0.0.1:8090 api/router.php
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
if (str_starts_with($path, '/api')) { require __DIR__ . '/index.php'; return true; }
$static = __DIR__ . '/../app/dist' . $path;
if ($path !== '/' && file_exists($static)) return false; // serve real files
require __DIR__ . '/../app/dist/index.html';             // SPA fallback
```

- [ ] **Step 8: `api/.htaccess` for production Apache**

```apache
RewriteEngine On
RewriteRule ^api/index\.php$ - [L]
RewriteRule ^api/(.*)$ api/index.php [L]
# SPA fallback for everything else
RewriteCond %{REQUEST_FILENAME} !-f
RewriteRule ^ index.php [L]
```

(Deploy note: on the VTC server the docroot gets `app/dist/*` plus the `api/` folder; adjust the rewrite base with IT.)

- [ ] **Step 9: Write the failing test first — `api/tests/test-health.sh`**

```bash
#!/usr/bin/env bash
set -e
BASE=${BASE:-http://127.0.0.1:8091}
health=$(curl -sf "$BASE/api/health")
echo "$health" | python -c "import sys,json; d=json.load(sys.stdin); assert d['ok'] is True and d['dialect']=='sqlite', d"
cfg=$(curl -sf "$BASE/api/config")
echo "$cfg" | python -c "import sys,json; d=json.load(sys.stdin); assert d['config']['session']['date']=='TBC', d"
echo "PASS health+config"
```

`api/tests/run-all.sh`:
```bash
#!/usr/bin/env bash
set -e
cd "$(dirname "$0")/.."
PHP=${PHP:-../tools/php/php.exe}
"$PHP" -S 127.0.0.1:8091 router.php >/dev/null 2>&1 &
SRV=$!
trap "kill $SRV 2>/dev/null" EXIT
sleep 1
for t in test-*.sh; do bash "$t"; done
echo "ALL API TESTS PASSED"
```

- [ ] **Step 10: Run it**

Run: `bash api/tests/run-all.sh` (server must not be running on 8091; port only used by tests)
Expected: `PASS health+config` then `ALL API TESTS PASSED`. If `curl`/`python` missing, verify they exist with `which curl python`.

- [ ] **Step 11: Commit**

```bash
git add api .gitignore && git commit -m "feat: PHP API skeleton with config, schema bootstrap, health endpoint"
```

---

### Task 3: Trainee state API — entry, resume, responses, progress

**Files:**
- Modify: `api/index.php` (add routes)
- Create: `api/lib/state.php`, `api/tests/test-trainee.sh`

**Interfaces:**
- Produces (all consumed by Task 5's `api.ts` and Task 12's admin):
  - `POST /api/entry` `{name,email,subject_area}` → `{ok:true,state:State}` (find-or-create by lowercased email; refreshes `last_active_at`)
  - `GET /api/state?email=` → `{ok:true,state:State}` (404 `{ok:false}` if unknown email)
  - `PUT /api/response` `{email,section_id,field_name,value}` → `{ok:true}`
  - `POST /api/progress` `{email,section_id,event:"started"|"completed"}` → `{ok:true}`
  - `State = { user:{name,email,subject_area}, progress:Record<string,{started:boolean,completed:boolean}>, responses:Record<string,Record<string,string>>, quiz:Record<string,{selected_option:string,is_correct:boolean,attempts:number}> }` (progress/responses keyed by section id as string).

- [ ] **Step 1: `api/lib/state.php` — shared state builder + upserts**

```php
<?php
declare(strict_types=1);

function find_user(PDO $pdo, string $email): ?array {
    $st = $pdo->prepare('SELECT * FROM users WHERE email = ?');
    $st->execute([$email]);
    return $st->fetch() ?: null;
}

function full_state(PDO $pdo, array $user): array {
    $st = $pdo->prepare('SELECT section_id, field_name, value FROM responses WHERE user_id = ?');
    $st->execute([$user['id']]);
    $responses = [];
    foreach ($st->fetchAll() as $r)
        $responses[(string)$r['section_id']][$r['field_name']] = (string)$r['value'];

    $st = $pdo->prepare('SELECT question_id, selected_option, is_correct, created_at FROM quiz_answers WHERE user_id = ? ORDER BY id');
    $st->execute([$user['id']]);
    $quiz = [];
    foreach ($st->fetchAll() as $q) {
        $qid = (string)$q['question_id'];
        $quiz[$qid] ??= ['selected_option' => $q['selected_option'], 'is_correct' => (bool)$q['is_correct'], 'attempts' => 0];
        $quiz[$qid]['attempts']++;
    }

    $st = $pdo->prepare('SELECT section_id, started_at, completed FROM progress WHERE user_id = ?');
    $st->execute([$user['id']]);
    $progress = [];
    foreach ($st->fetchAll() as $p)
        $progress[(string)$p['section_id']] = ['started' => $p['started_at'] !== null, 'completed' => (bool)$p['completed']];

    return [
        'user' => ['name' => $user['name'], 'email' => $user['email'], 'subject_area' => (string)$user['subject_area']],
        'progress' => $progress, 'responses' => $responses, 'quiz' => $quiz,
    ];
}

// Portable upsert: UPDATE first, INSERT if nothing matched (avoids dialect-specific syntax).
function upsert_response(PDO $pdo, int $userId, int $sectionId, string $field, string $value): void {
    $st = $pdo->prepare("UPDATE responses SET value = ?, updated_at = datetime('now') WHERE user_id = ? AND section_id = ? AND field_name = ?");
    $st->execute([$value, $userId, $sectionId, $field]);
    if ($st->rowCount() === 0) {
        $st = $pdo->prepare('INSERT INTO responses (user_id, section_id, field_name, value) VALUES (?,?,?,?)');
        $st->execute([$userId, $sectionId, $field, $value]);
    }
}

function touch_progress(PDO $pdo, int $userId, int $sectionId, string $event): void {
    $now = gmdate('Y-m-d H:i:s');
    $st = $pdo->prepare('SELECT id, started_at, completed FROM progress WHERE user_id = ? AND section_id = ?');
    $st->execute([$userId, $sectionId]);
    $row = $st->fetch();
    if (!$row) {
        $pdo->prepare('INSERT INTO progress (user_id, section_id, started_at, completed) VALUES (?,?,?,0)')
            ->execute([$userId, $sectionId, $now]);
        $row = ['id' => $pdo->lastInsertId(), 'started_at' => $now, 'completed' => 0];
    }
    if ($event === 'completed') {
        $pdo->prepare("UPDATE progress SET completed = 1, completed_at = ? WHERE user_id = ? AND section_id = ?")
            ->execute([$now, $userId, $sectionId]);
    }
}
```

(MySQL note: the two `datetime('now')` literals in upsert are SQLite-only — for portability replace `updated_at = datetime('now')` with `updated_at = CURRENT_TIMESTAMP`; `CURRENT_TIMESTAMP` also works on SQLite, so use it in the final code.)

- [ ] **Step 2: Add routes to `api/index.php` (before the 404 default)**

```php
require __DIR__ . '/lib/state.php';

$pdo = db();
match (true) {
    // ...health and config cases stay first...

    $path === '/entry' && $method === 'POST' => (function () use ($pdo) {
        $b = body();
        require_fields($b, ['name', 'email']);
        $email = strtolower(trim((string)$b['email']));
        if (!filter_var($email, FILTER_VALIDATE_EMAIL))
            json_out(['ok' => false, 'error' => 'Invalid email'], 422);
        $user = find_user($pdo, $email);
        if (!$user) {
            $st = $pdo->prepare('INSERT INTO users (name, email, subject_area) VALUES (?,?,?)');
            $st->execute([trim((string)$b['name']), $email, trim((string)($b['subject_area'] ?? ''))]);
            $user = find_user($pdo, $email);
        }
        $pdo->prepare("UPDATE users SET last_active_at = CURRENT_TIMESTAMP WHERE id = ?")->execute([$user['id']]);
        json_out(['ok' => true, 'state' => full_state($pdo, $user)]);
    })(),

    $path === '/state' && $method === 'GET' => (function () use ($pdo) {
        $email = strtolower(trim((string)($_GET['email'] ?? '')));
        $user = $email ? find_user($pdo, $email) : null;
        if (!$user) json_out(['ok' => false, 'error' => 'Unknown user'], 404);
        json_out(['ok' => true, 'state' => full_state($pdo, $user)]);
    })(),

    $path === '/response' && $method === 'PUT' => (function () use ($pdo) {
        $b = body();
        require_fields($b, ['email', 'section_id', 'field_name']);
        $user = find_user($pdo, strtolower(trim((string)$b['email'])));
        if (!$user) json_out(['ok' => false, 'error' => 'Unknown user'], 404);
        upsert_response($pdo, (int)$user['id'], (int)$b['section_id'], (string)$b['field_name'], (string)($b['value'] ?? ''));
        json_out(['ok' => true]);
    })(),

    $path === '/progress' && $method === 'POST' => (function () use ($pdo) {
        $b = body();
        require_fields($b, ['email', 'section_id', 'event']);
        if (!in_array($b['event'], ['started', 'completed'], true))
            json_out(['ok' => false, 'error' => 'Bad event'], 422);
        $user = find_user($pdo, strtolower(trim((string)$b['email'])));
        if (!$user) json_out(['ok' => false, 'error' => 'Unknown user'], 404);
        touch_progress($pdo, (int)$user['id'], (int)$b['section_id'], (string)$b['event']);
        json_out(['ok' => true]);
    })(),

    default => json_out(['ok' => false, 'error' => 'Not found'], 404),
};
```

- [ ] **Step 3: `api/tests/test-trainee.sh` — full trainee lifecycle**

```bash
#!/usr/bin/env bash
set -e
BASE=${BASE:-http://127.0.0.1:8091}
J() { python -c "import sys,json; d=json.load(sys.stdin); $1"; }

s=$(curl -sf -X POST "$BASE/api/entry" -H 'Content-Type: application/json' \
  -d '{"name":"Test Teacher","email":"test.teacher@example.com","subject_area":"Engineering"}')
echo "$s" | J "assert d['state']['user']['name']=='Test Teacher'"

# resume: same email, changed name spelling — keeps user, updates nothing else
curl -sf -X POST "$BASE/api/entry" -H 'Content-Type: application/json' \
  -d '{"name":"T. Teacher","email":"TEST.TEACHER@example.com"}' | J "assert d['state']['user']['name']=='T. Teacher'"

curl -sf -X PUT "$BASE/api/response" -H 'Content-Type: application/json' \
  -d '{"email":"test.teacher@example.com","section_id":1,"field_name":"reflection_video","value":"A asks, B discovers."}'
curl -sf -X PUT "$BASE/api/response" -H 'Content-Type: application/json' \
  -d '{"email":"test.teacher@example.com","section_id":1,"field_name":"reflection_video","value":"A tells, B asks."}'
curl -sf -X POST "$BASE/api/progress" -H 'Content-Type: application/json' \
  -d '{"email":"test.teacher@example.com","section_id":1,"event":"started"}'
curl -sf -X POST "$BASE/api/progress" -H 'Content-Type: application/json' \
  -d '{"email":"test.teacher@example.com","section_id":1,"event":"completed"}'

curl -sf "$BASE/api/state?email=test.teacher@example.com" | J "
assert d['state']['responses']['1']['reflection_video']=='A tells, B asks.'
assert d['state']['progress']['1']['completed'] is True"
curl -s -o /dev/null -w '%{http_code}' "$BASE/api/state?email=nobody@example.com" | grep -q 404
echo "PASS trainee lifecycle"
```

- [ ] **Step 4: Run all API tests**

Run: `bash api/tests/run-all.sh`
Expected: `PASS health+config`, `PASS trainee lifecycle`, `ALL API TESTS PASSED`.
(Note: SQLite db in `api/data/` persists between runs — for repeatable tests, delete `api/data/app.db` before the run; add that to `run-all.sh`: `rm -f data/app.db`.)

- [ ] **Step 5: Commit**

```bash
git add api && git commit -m "feat: trainee entry, resume, response autosave, progress endpoints"
```

---

### Task 4: Quiz endpoint, admin API, CSV export, seed data

**Files:**
- Modify: `api/index.php`, `api/tests/run-all.sh`
- Create: `api/lib/admin.php`, `api/seed.php`, `api/tests/test-admin.sh`

**Interfaces:**
- Produces:
  - `POST /api/quiz` `{email,question_id,selected_option,is_correct}` → `{ok:true}` (one row per attempt; `full_state` exposes first attempt's correctness + attempt count)
  - Admin guard: all `/api/admin/*` calls require header `X-Admin-Password` matching `$CONFIG['admin_password']`, else 401.
  - `GET /api/admin/overview` → `{ok, users:[{name,email,subject_area,completed_count,last_active_at}], quiz:[{question_id,total,correct,pct}]}` (pct = % of users whose FIRST attempt was correct)
  - `GET /api/admin/responses` → `{ok, rows:[{name,email,subject_area,section_id,field_name,value,updated_at}]}`
  - `GET /api/admin/export.csv?p=PASSWORD` → `text/csv` with UTF-8 BOM (Excel in HK opens it cleanly)
  - `POST /api/admin/seed` → `{ok:true,inserted:n}` (no-op `{ok:true,inserted:0}` if users already ≥ 13 or seed disabled)

- [ ] **Step 1: Add quiz + admin routes to `api/index.php`**

```php
require __DIR__ . '/lib/admin.php';

// inside the match(true):
    $path === '/quiz' && $method === 'POST' => (function () use ($pdo) {
        $b = body();
        require_fields($b, ['email', 'question_id', 'selected_option']);
        $user = find_user($pdo, strtolower(trim((string)$b['email'])));
        if (!$user) json_out(['ok' => false, 'error' => 'Unknown user'], 404);
        $pdo->prepare('INSERT INTO quiz_answers (user_id, question_id, selected_option, is_correct) VALUES (?,?,?,?)')
            ->execute([$user['id'], (int)$b['question_id'], (string)$b['selected_option'], !empty($b['is_correct']) ? 1 : 0]);
        json_out(['ok' => true]);
    })(),

    str_starts_with($path, '/admin') => (function () use ($pdo, $path, $method) {
        global $CONFIG;
        $pw = $_SERVER['HTTP_X_ADMIN_PASSWORD'] ?? ($_GET['p'] ?? '');
        if (!hash_equals($CONFIG['admin_password'], (string)$pw))
            json_out(['ok' => false, 'error' => 'Unauthorized'], 401);
        match (true) {
            $path === '/admin/overview' && $method === 'GET'   => json_out(admin_overview($pdo)),
            $path === '/admin/responses' && $method === 'GET'  => json_out(admin_responses($pdo)),
            $path === '/admin/export.csv' && $method === 'GET' => admin_csv($pdo),
            $path === '/admin/seed' && $method === 'POST'      => json_out(admin_seed($pdo)),
            default => json_out(['ok' => false, 'error' => 'Not found'], 404),
        };
    })(),
```

- [ ] **Step 2: `api/lib/admin.php`**

```php
<?php
declare(strict_types=1);
require_once __DIR__ . '/../lib/state.php';

function admin_overview(PDO $pdo): array {
    $users = $pdo->query(
        'SELECT u.name, u.email, u.subject_area, u.last_active_at,
                COALESCE(SUM(p.completed), 0) AS completed_count
         FROM users u LEFT JOIN progress p ON p.user_id = u.id
         GROUP BY u.id ORDER BY u.name'
    )->fetchAll();
    foreach ($users as &$u) $u['completed_count'] = (int)$u['completed_count'];

    $quiz = $pdo->query(
        "SELECT question_id, COUNT(*) AS total,
                SUM(CASE WHEN is_correct = 1 THEN 1 ELSE 0 END) AS correct
         FROM quiz_answers
         WHERE id IN (SELECT MIN(id) FROM quiz_answers GROUP BY user_id, question_id)
         GROUP BY question_id ORDER BY question_id"
    )->fetchAll();
    foreach ($quiz as &$q) {
        $q['total'] = (int)$q['total']; $q['correct'] = (int)$q['correct'];
        $q['pct'] = $q['total'] ? round($q['correct'] * 100 / $q['total']) : 0;
    }
    return ['ok' => true, 'users' => $users, 'quiz' => $quiz];
}

function admin_responses(PDO $pdo): array {
    $rows = $pdo->query(
        'SELECT u.name, u.email, u.subject_area, r.section_id, r.field_name, r.value, r.updated_at
         FROM responses r JOIN users u ON u.id = r.user_id ORDER BY u.name, r.section_id, r.field_name'
    )->fetchAll();
    return ['ok' => true, 'rows' => $rows];
}

function admin_csv(PDO $pdo): void {
    header('Content-Type: text/csv; charset=utf-8');
    header('Content-Disposition: attachment; filename="pbl-prep-responses.csv"');
    echo "\xEF\xBB\xBF"; // UTF-8 BOM for Excel
    $out = fopen('php://output', 'w');
    fputcsv($out, ['name', 'email', 'subject_area', 'section_id', 'field_name', 'value', 'updated_at']);
    foreach (admin_responses($pdo)['rows'] as $r) fputcsv($out, array_values($r));
    fclose($out);
    exit;
}

function admin_seed(PDO $pdo): array {
    global $CONFIG;
    if (!$CONFIG['seed_enabled']) return ['ok' => true, 'inserted' => 0];
    $count = (int)$pdo->query('SELECT COUNT(*) FROM users')->fetchColumn();
    if ($count >= 13) return ['ok' => true, 'inserted' => 0]; // don't double-seed
    require __DIR__ . '/../seed.php';
    return ['ok' => true, 'inserted' => seed_fake_trainees($pdo)];
}
```

- [ ] **Step 3: `api/seed.php` — 12 fake trainees with believable data**

```php
<?php
declare(strict_types=1);

function seed_fake_trainees(PDO $pdo): int {
    // name, subject, q1/q2/q3 first-attempt correct (T/F), progress: completed sections,
    // reflection snippets. Quiz answers map question_id → [selected_option, is_correct].
    $people = [
        ['Alex Chan', 'Engineering', ['B','B','B'], [1,2,4,6], 'I noticed Scenario A gives answers first, Scenario B lets students find them.', 'CAD/CAM Systems', 'Students see wasted material in our workshop scraps', 'Show failed 3D prints from past student projects'],
        ['Priscilla Wong', 'Business', ['B','B','B'], [1,2,4,6], 'In B the teacher responds to student questions instead of delivering content.', 'Principles of Marketing', 'A local café near campus is losing customers to a new chain', 'Invite the café owner to speak about their falling sales'],
        ['Jason Lee', 'Information Technology', ['B','A','B'], [1,2,4], 'Sustained inquiry keeps returning to new questions; one-off research stops at the report.', 'Web Application Development', 'Student data was exposed in a phishing incident last year', 'A sanitised real breach case study with the actual emails'],
        ['Michelle Leung', 'Health Sciences', ['B','B','B'], [1,2,4,6], 'The cycle matters more than the topic — without new questions it is just research.', 'Anatomy and Physiology', 'Many elderly patients stop taking medication correctly', 'A anonymised case study of a patient with hypertension'],
        ['Ken Ho', 'Design', ['B','B','A'], [1,2], 'B creates curiosity before knowledge; A creates compliance.', 'Product Design Studio', 'Campus wayfinding confuses first-time visitors', 'Film a lost visitor trying to find Room 312'],
        ['Fiona Cheung', 'Hospitality', ['B','B','B'], [1,4,6], 'Testing reveals gaps that restart inquiry — that is the sustaining part.', 'Front Office Operations', 'Guest check-in queues peak at 3pm daily', 'Real complaint data from our training hotel'],
        ['Marco Ng', 'Engineering', ['A','B','B'], [1,2,4,6], 'Duration is irrelevant; the question cycle is the point.', 'Electrical Installations', 'Frequent circuit-breaker trips in older campus buildings', 'A site visit to the campus main switch room'],
        ['Ivy Tam', 'Business', ['B','B','B'], [2,4,6], 'Open questions tied to real problems sustain investigation.', 'Business Communication', 'Graduates struggle with workplace email tone', 'Screenshot a real (anonymised) confusing email thread'],
        ['Samuel Yip', 'Information Technology', ['B','B','B'], [1,2,4,6], 'The teacher designs the environment, not the answer.', 'Database Systems', 'Our class register system has duplicate records', 'Demo the broken duplicate-entry flow live'],
        ['Cathy Lau', 'Health Sciences', ['B','B','A'], [1,6], 'Scenario B repeats the cycle — A ends at submission.', 'Nutrition and Dietetics', 'Students skip breakfast before practicals', 'A quick anonymous poll of the class eating habits'],
        ['Derek Lam', 'Design', ['B','B','B'], [1,2,4,6], 'New questions emerging from testing is what makes it sustained.', 'Visual Communication', 'Posters around campus are ignored by students', 'Count how many students look at a poster in 10 minutes'],
        ['Wendy Chiu', 'Hospitality', ['B','A','B'], [1,2,4,6], 'Curiosity first, content second — that ordering changes everything.', 'Food and Beverage Services', 'High food waste in the training restaurant', 'Show yesterday’s food-waste bin to the class'],
    ];
    $optFor = fn(int $qid, bool $correct): array => match ($qid) {
        1 => $correct ? ['B', 1] : (str_contains($people[0][0], '' ) ? ['A', 0] : ['C', 0]),
        2 => $correct ? ['B', 1] : ['A', 0],
        3 => $correct ? ['B', 1] : ['C', 0],
        default => ['A', 0],
    };
    $inserted = 0;
    foreach ($people as [$name, $subject, $quiz, $done, $s1, $topic, $problem, $entry]) {
        $email = strtolower(str_replace(' ', '.', $name)) . '@example.com';
        if (find_user($pdo, $email)) continue;
        $pdo->prepare('INSERT INTO users (name, email, subject_area) VALUES (?,?,?)')->execute([$name, $email, $subject]);
        $uid = (int)$pdo->lastInsertId();
        upsert_response($pdo, $uid, 1, 'reflection_video', $s1);
        upsert_response($pdo, $uid, 6, 'module_topic', $topic);
        upsert_response($pdo, $uid, 6, 'module_problem', $problem);
        upsert_response($pdo, $uid, 6, 'module_entry_event', $entry);
        foreach ([1, 2, 3] as $qid) {
            [$opt, $ok] = $optFor($qid, $quiz[$qid - 1] === 'B');
            $pdo->prepare('INSERT INTO quiz_answers (user_id, question_id, selected_option, is_correct) VALUES (?,?,?,?)')
                ->execute([$uid, $qid, $opt, $ok]);
        }
        foreach ($done as $sec) touch_progress($pdo, $uid, $sec, 'completed');
        $inserted++;
    }
    return $inserted;
}
```

(Simplify `$optFor` in final code — pick a deterministic wrong option per person, e.g. alternate A/C, instead of the odd `str_contains` placeholder above. Do not commit the placeholder line as-is.)

- [ ] **Step 4: `api/tests/test-admin.sh`**

```bash
#!/usr/bin/env bash
set -e
BASE=${BASE:-http://127.0.0.1:8091}
J() { python -c "import sys,json; d=json.load(sys.stdin); $1"; }

code=$(curl -s -o /dev/null -w '%{http_code}' "$BASE/api/admin/overview")
[ "$code" = "401" ] || { echo "FAIL: expected 401 without password, got $code"; exit 1; }

curl -sf -X POST "$BASE/api/admin/seed" -H 'X-Admin-Password: clt-pbl-2026' | J "assert d['ok'] and d['inserted']>=10"
curl -sf -X POST "$BASE/api/admin/seed" -H 'X-Admin-Password: clt-pbl-2026' | J "assert d['inserted']==0"   # idempotent

curl -sf "$BASE/api/admin/overview" -H 'X-Admin-Password: clt-pbl-2026' | J "
assert len(d['users'])>=10
assert d['quiz'][0]['total']>0 and 0<=d['quiz'][0]['pct']<=100"

curl -sf "$BASE/api/admin/responses" -H 'X-Admin-Password: clt-pbl-2026' | J "
assert any(r['field_name']=='module_topic' for r in d['rows'])"

curl -sf "$BASE/api/admin/export.csv?p=clt-pbl-2026" | head -c 3 | od -An -tx1 | grep -qi "ef bb bf"
curl -sf "$BASE/api/admin/export.csv?p=clt-pbl-2026" | grep -q 'module_topic'

curl -sf -X POST "$BASE/api/quiz" -H 'Content-Type: application/json' \
  -d '{"email":"alex.chan@example.com","question_id":1,"selected_option":"A","is_correct":false}'
curl -sf "$BASE/api/state?email=alex.chan@example.com" | J "assert d['state']['quiz']['1']['attempts']>=1"
echo "PASS admin+quiz"
```

- [ ] **Step 5: Run and commit**

Run: `bash api/tests/run-all.sh` → all three test files pass.
```bash
git add api && git commit -m "feat: quiz endpoint, admin overview/responses/CSV/seed with password guard"
```

---

### Task 5: SPA shell — router, left nav, progress bar, session store, API client

**Files:**
- Create: `app/src/api.ts`, `app/src/session.tsx`, `app/src/components/AppShell.tsx`, `app/src/components/Nav.tsx`, `app/src/components/ProgressBar.tsx`, `app/src/components/CheckBadge.tsx`, `app/src/components/SectionShell.tsx`, `app/src/session.test.tsx`
- Modify: `app/src/App.tsx`, `app/src/content.ts`

**Interfaces:**
- Consumes: API endpoints from Tasks 2–4; `SECTIONS`/`REQUIRED_SECTIONS` from Task 1.
- Produces:
  - `api.ts`: `fetchConfig()`, `enter(name,email,subject)`, `getState(email)`, `saveResponse(email,sectionId,field,value)`, `saveProgress(email,sectionId,event)`, `saveQuiz(email,questionId,selected,isCorrect)` — all resolve typed `{ok, ...}` payloads, throw on `!ok`.
  - `session.tsx`: `<SessionProvider>`, `useSession()` → `{ ready, user, progress, responses, quiz, config, enter, saveResponse, markStarted, markCompleted, recordQuiz, resetTo(email) }`. `progressCompleted(id): boolean`, `completedCount` derived. localStorage keys `pbl:email` for resume.
  - `useAutosave(value, onSave, delayMs=10000)` → `{ status: "idle"|"saving"|"saved", flush(): void }` — flush on blur, timer while dirty (spec §4-S1).
  - `<AppShell>` layout: fixed-width left nav (collapses to top bar on mobile), top progress bar, `<Outlet/>`.
  - `<SectionShell section={SectionDef}>`: kicker + title header, children, Next/Back controls, fires `markStarted` on mount.
  - `<CheckBadge done>`: circular moss-green check, the reference-site motif.

- [ ] **Step 1: `app/src/api.ts`**

```ts
export interface TraineeState {
  user: { name: string; email: string; subject_area: string };
  progress: Record<string, { started: boolean; completed: boolean }>;
  responses: Record<string, Record<string, string>>;
  quiz: Record<string, { selected_option: string; is_correct: boolean; attempts: number }>;
}
export interface AppConfig {
  session: { title: string; date: string; time: string; venue: string; deadline: string };
  video: { enabled: boolean };
  seed_enabled: boolean;
}

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`/api${path}`, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  const data = await res.json();
  if (!res.ok || !data.ok) throw new Error(data.error ?? `HTTP ${res.status}`);
  return data as T;
}

export const api = {
  config: () => call<{ ok: true; config: AppConfig }>("/config").then((d) => d.config),
  entry: (name: string, email: string, subject_area: string) =>
    call<{ ok: true; state: TraineeState }>("/entry", {
      method: "POST", body: JSON.stringify({ name, email, subject_area }),
    }).then((d) => d.state),
  state: (email: string) =>
    call<{ ok: true; state: TraineeState }>(`/state?email=${encodeURIComponent(email)}`).then((d) => d.state),
  response: (email: string, section_id: number, field_name: string, value: string) =>
    call<{ ok: true }>("/response", { method: "PUT", body: JSON.stringify({ email, section_id, field_name, value }) }),
  progress: (email: string, section_id: number, event: "started" | "completed") =>
    call<{ ok: true }>("/progress", { method: "POST", body: JSON.stringify({ email, section_id, event }) }),
  quiz: (email: string, question_id: number, selected_option: string, is_correct: boolean) =>
    call<{ ok: true }>("/quiz", { method: "POST", body: JSON.stringify({ email, question_id, selected_option, is_correct }) }),
};
```

- [ ] **Step 2: `app/src/session.tsx` — context, reducer, autosave**

```tsx
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { api, type AppConfig, type TraineeState } from "./api";
import { REQUIRED_SECTIONS, type SectionId } from "./content";

interface SessionCtx {
  ready: boolean;
  user: TraineeState["user"] | null;
  progress: TraineeState["progress"];
  responses: TraineeState["responses"];
  quiz: TraineeState["quiz"];
  config: AppConfig | null;
  completedCount: number;
  isComplete: (id: SectionId) => boolean;
  enter: (name: string, email: string, subject: string) => Promise<void>;
  saveResponse: (sectionId: number, field: string, value: string) => Promise<void>;
  markStarted: (id: SectionId) => void;
  markCompleted: (id: SectionId) => void;
  recordQuiz: (questionId: number, selected: string, isCorrect: boolean) => void;
  applyState: (s: TraineeState) => void;
}
const Ctx = createContext<SessionCtx | null>(null);
export function useSession() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useSession outside SessionProvider");
  return v;
}

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [state, setState] = useState<TraineeState | null>(null);
  const [config, setConfig] = useState<AppConfig | null>(null);
  const email = useRef<string>("");

  useEffect(() => {
    const saved = localStorage.getItem("pbl:email");
    (saved ? api.state(saved) : Promise.reject(new Error("no session")))
      .then((s) => { email.current = s.user.email; setState(s); })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  const applyState = useCallback((s: TraineeState) => {
    email.current = s.user.email;
    localStorage.setItem("pbl:email", s.user.email);
    setState(s);
  }, []);

  const value: SessionCtx = useMemo(() => ({
    ready, config, user: state?.user ?? null,
    progress: state?.progress ?? {}, responses: state?.responses ?? {}, quiz: state?.quiz ?? {},
    completedCount: REQUIRED_SECTIONS.filter((id) => state?.progress[String(id)]?.completed).length,
    isComplete: (id) => !!state?.progress[String(id)]?.completed,
    enter: async (name, mail, subject) => applyState(await api.entry(name, mail, subject)),
    applyState,
    saveResponse: async (sectionId, field, val) => {
      setState((s) => s && ({
        ...s, responses: { ...s.responses, [sectionId]: { ...s.responses[sectionId], [field]: val } },
      }));
      await api.response(email.current, sectionId, field, val);
    },
    markStarted: (id) => { void api.progress(email.current, id, "started"); },
    markCompleted: (id) => {
      void api.progress(email.current, id, "completed");
      setState((s) => s && ({
        ...s, progress: { ...s.progress, [id]: { started: true, completed: true } },
      }));
    },
    recordQuiz: (qid, selected, isCorrect) => {
      void api.quiz(email.current, qid, selected, isCorrect);
      setState((s) => s && ({
        ...s,
        quiz: { ...s.quiz, [qid]: {
          selected_option: selected, is_correct: s.quiz[qid]?.is_correct || isCorrect,
          attempts: (s.quiz[qid]?.attempts ?? 0) + 1,
        } },
      }));
    },
  }), [ready, config, state, applyState]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** Autosave: debounced save while typing (10s), immediate on blur. Spec §4-S1. */
export function useAutosave(value: string, onSave: (v: string) => Promise<void> | void, delayMs = 10000) {
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");
  const lastSaved = useRef(value);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const dirty = value !== lastSaved.current;

  const flush = useCallback(async () => {
    if (lastSaved.current === value) return;
    setStatus("saving");
    await onSave(value);
    lastSaved.current = value;
    setStatus("saved");
  }, [value, onSave]);

  useEffect(() => {
    if (!dirty) return;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => { void flush(); }, delayMs);
    return () => clearTimeout(timer.current);
  }, [dirty, delayMs, flush]);

  return { status, flush };
}
```

- [ ] **Step 3: Shell components** — `AppShell` (nav + progress + outlet), `Nav` (renders `SECTIONS`, check badges via `useSession().isComplete`, "Phase 2" lock chip for `phase2` items, link to `/done` labeled "Finish"), `ProgressBar` (`completedCount`/`REQUIRED_SECTIONS.length`, animated width, aria-valuetext "x of 4 sections complete"), `CheckBadge`, `SectionShell` (fires `markStarted` on mount via `useEffect`, header with kicker/title, Back/Next buttons, gate: `phase2` routes render a friendly "coming in the next phase" card).

- [ ] **Step 4: Routes — `app/src/App.tsx`**

```tsx
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { SessionProvider } from "./session";
import AppShell from "./components/AppShell";
import Landing from "./sections/Landing";
import Video from "./sections/Video";
import Cycle from "./sections/Cycle";
import Quiz from "./sections/Quiz";
import Module from "./sections/Module";
import Done from "./sections/Done";
import Admin from "./admin/Admin";

export default function App() {
  return (
    <SessionProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route element={<AppShell />}>
            <Route path="/section/1" element={<Video />} />
            <Route path="/section/2" element={<Cycle />} />
            <Route path="/section/3" element={<Video />} />  {/* placeholder; Phase 2 card via SectionShell */}
            <Route path="/section/4" element={<Quiz />} />
            <Route path="/section/5" element={<Cycle />} />  {/* placeholder; Phase 2 card via SectionShell */}
            <Route path="/section/6" element={<Module />} />
            <Route path="/done" element={<Done />} />
          </Route>
          <Route path="/admin" element={<Admin />} />
        </Routes>
      </BrowserRouter>
    </SessionProvider>
  );
}
```

(Phase-2 placeholder routes get a dedicated `<Phase2Card/>` element in final code; sections 3/5 never render Video/Cycle — this is corrected during implementation, noted so the executor does not copy-paste the placeholder mapping.)

- [ ] **Step 5: Tests — `app/src/session.test.tsx`**

```tsx
import { renderHook, act } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { SessionProvider, useSession, useAutosave } from "./session";

// mock api module
vi.mock("./api", () => ({
  api: {
    config: vi.fn().mockResolvedValue({ session: { date: "Friday 14 November 2026" }, video: { enabled: false }, seed_enabled: true }),
    state: vi.fn().mockRejectedValue(new Error("no session")),
    entry: vi.fn().mockResolvedValue({ user: { name: "T", email: "t@x.com", subject_area: "" }, progress: {}, responses: {}, quiz: {} }),
    response: vi.fn().mockResolvedValue({ ok: true }),
    progress: vi.fn().mockResolvedValue({ ok: true }),
    quiz: vi.fn().mockResolvedValue({ ok: true }),
  },
}));

describe("useAutosave", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("saves after the debounce delay while dirty", async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    const { rerender } = renderHook(({ v }) => useAutosave(v, onSave), { initialProps: { v: "" } });
    rerender({ v: "hello" });
    expect(onSave).not.toHaveBeenCalled();
    await act(() => { vi.advanceTimersByTime(10_000); });
    expect(onSave).toHaveBeenCalledWith("hello");
  });

  it("does not save when unchanged", async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    renderHook(() => useAutosave("same", onSave));
    await act(() => { vi.advanceTimersByTime(10_000); });
    expect(onSave).not.toHaveBeenCalled();
  });
});
```

Run: `cd app && npx vitest run` → PASS (autosave timing is the risky logic; store tests for quiz first-attempt semantics and completedCount added alongside).

- [ ] **Step 6: Commit**

```bash
git add app && git commit -m "feat: SPA shell with routing, nav, progress, session store, autosave"
```

---

### Task 6: S0 Landing — entry form + resume

**Files:**
- Create: `app/src/sections/Landing.tsx`, `app/src/sections/Landing.test.tsx`

**Interfaces:**
- Consumes: `useSession().enter/ready/user/completedCount`, `config.session`, `api.config()`.
- Produces: none downstream (sets session).

Content (verbatim from spec §4-S0):
- Title: "Sustained Inquiry: Pre-Session Prep"
- Subtitle: `Complete this before ${config.session.deadline} — approx. 30–40 minutes`
- Intro: "In our upcoming session, we'll practice designing inquiry-driven projects. This pre-work will introduce the key concept — Sustained Inquiry — so we can spend our live time practicing, not lecturing. Please complete all 6 sections before the session."
- Progress bar, "Start" button.

- [ ] **Step 1: Implement** — full-screen landing: display-serif headline, teal kicker chip, intro paragraph, entry form (Name / Email / Subject area — subject is a free-text input with datalist of the 6 disciplines from Appendix B), validation (name required, valid email, subject optional), `enter()` then navigate to first incomplete required section. If `user` already set (returning): show "Welcome back, {first name}" + Continue button + "Not you? Switch" (clears `pbl:email`). Show live progress bar with n/4 once entered.
- [ ] **Step 2: Test — `Landing.test.tsx`** — validation blocks empty submit; happy path calls `enter` and navigates (mock `useNavigate`); returning-user path renders Continue.
- [ ] **Step 3: Visual pass** — run dev servers, open Playwright at `/`, iterate against the design language: cream field, oversized Fraunces headline, teal accent underline, diagonal cream-deep panel on the right third, check-badge motif. Verify 375px width.
- [ ] **Step 4: Commit** — `feat: landing page with entry form and resume`

---

### Task 7: S1 Provocation — video stub + reflection

**Files:**
- Create: `app/src/sections/Video.tsx`, `app/src/sections/Video.test.tsx`

**Interfaces:**
- Consumes: `useAutosave`, `saveResponse`, `markCompleted`, `config.video`.
- Produces: response field `reflection_video` (section 1).

Content (spec §4-S1): prompt "What differences did you notice between the two approaches? (2-3 sentences)" — required, no character limit.

- [ ] **Step 1: Implement** — `<SectionShell>`: 16:9 stub panel (cream-deep, diagonal clip motif, teal play icon, config-driven label "Provocation video — coming soon"; renders `<video>` with captions when `config.video.enabled` flips true). Below: reflection `<TextField>` bound to `responses["1"].reflection_video`, autosaved (blur + 10 s), saved-indicator text ("Saved ✓" in moss). "Continue" enabled only when non-empty (trim); on click → `markCompleted(1)` → navigate `/section/2`.
- [ ] **Step 2: Test** — continue disabled while empty; enabling calls `saveResponse` (debounced) and `markCompleted`; typed value reaches the API mock. 
- [ ] **Step 3: Visual pass** (Playwright, desktop + 375px) and **Commit** — `feat: provocation section with video stub and required reflection`

---

### Task 8: S2 The Inquiry Cycle — showpiece

**Files:**
- Create: `app/src/content.ts` additions (nodes + examples), `app/src/sections/Cycle.tsx`, `app/src/sections/CycleDiagram.tsx`, `app/src/sections/Cycle.test.tsx`

**Interfaces:**
- Consumes: `markCompleted`, `markStarted`.
- Produces: `CYCLE_NODES` (5), `DISCIPLINES` (6), `CYCLE_EXAMPLES[nodeId][discipline]` (all content below).

- [ ] **Step 1: Content — append to `app/src/content.ts`**

```ts
export const CYCLE_NODES = [
  { id: "entry-event", n: 1, title: "Entry Event", definition: "A provocation (video, object, guest, field trip) that sparks curiosity about a real problem." },
  { id: "generate-questions", n: 2, title: "Generate Questions", definition: "Students ask what they need to know — not the teacher telling them." },
  { id: "investigate", n: 3, title: "Investigate", definition: "Students research, interview, experiment to find answers." },
  { id: "apply-test", n: 4, title: "Apply & Test", definition: "Students use findings in a prototype, draft, or solution — then test it." },
  { id: "new-questions", n: 5, title: "New Questions Emerge", definition: "Testing reveals gaps → cycle repeats." },
] as const;
export type CycleNodeId = (typeof CYCLE_NODES)[number]["id"];
export type Discipline = "engineering" | "business" | "health" | "it" | "design" | "hospitality";
export const DISCIPLINES: { id: Discipline; label: string }[] = [
  { id: "engineering", label: "Engineering" }, { id: "business", label: "Business" },
  { id: "health", label: "Health Sciences" }, { id: "it", label: "IT" },
  { id: "design", label: "Design" }, { id: "hospitality", label: "Hospitality" },
];
// Appendix B (spec Table 4) + stage-consistent extensions, one line per node per discipline.
export const CYCLE_EXAMPLES: Record<CycleNodeId, Record<Discipline, string>> = {
  "entry-event": {
    engineering: "Show a video of a real bridge or structure failure.",
    business: "A struggling local small business visits as guest speaker.",
    health: "A case study of a patient living with a chronic condition.",
    it: "A sanitised real-world data breach case.",
    design: "A client brief from a real local company.",
    hospitality: "Real guest-complaint data from a hotel.",
  },
  "generate-questions": {
    engineering: "“How might we design a structure that withstands X load using minimal material?”",
    business: "“How can we help [Business Name] increase customer retention?”",
    health: "“How might we design a care plan that improves adherence to treatment?”",
    it: "“How can we design a system that better protects user data?”",
    design: "“How might we redesign this product to be more accessible for elderly users?”",
    hospitality: "“How can we redesign the guest check-in experience to reduce wait times?”",
  },
  "investigate": {
    engineering: "Teams research loads and materials, and interview a practising engineer.",
    business: "Students survey customers and analyse sales data to find why people leave.",
    health: "Students research treatment barriers and interview a practising nurse.",
    it: "Students trace how the breach happened and study authentication best practice.",
    design: "Students observe elderly users with the product and note where they struggle.",
    hospitality: "Students time the check-in process and shadow front-desk staff.",
  },
  "apply-test": {
    engineering: "Build a scale bridge and load it to failure — compare with predictions.",
    business: "Pitch a retention plan to the owner and trial it for two weeks.",
    health: "Draft a care plan and pilot it with simulated patients for feedback.",
    it: "Build a hardened prototype, then run a mock phishing test against it.",
    design: "Prototype the redesign and usability-test it with elderly users.",
    hospitality: "Redesign the check-in flow and role-play it with classmates as guests.",
  },
  "new-questions": {
    engineering: "The joint failed before the beam — why? New questions about connections.",
    business: "The trial kept regulars but not new customers — what problem is this really?",
    health: "Patients understood the plan but still forgot doses — what else drives adherence?",
    it: "The mock attack came through email, not the login page — where else are we exposed?",
    design: "Elderly users managed it, but gave up before finding the key feature — why?",
    hospitality: "Queues shortened but complaints rose — what did the new flow lose?",
  },
};
```

- [ ] **Step 2: Geometry — `CycleDiagram.tsx`** — viewBox `0 0 480 480`, ring center (240,240) r=150. Node i at angle `(-90 + i*72)°`. Nodes are HTML `<button>`s positioned in % over the SVG (not SVG handlers) for a11y: node centers at `left: (240 + 150cosθ)/480*100%`, same for top. SVG draws: dashed teal ring, curved arrows between consecutive nodes (marker arrowheads), and a distinct plum dashed arc from node 5 back to node 2 (the loop-back, spec §4-S2). Each node button: 88px circle, cream fill, 3px teal border, number in Fraunces + short label below; visited = moss border + `<CheckBadge>` at top-right corner; active = teal fill, cream text. Mobile (<768px): hide SVG, vertical list of node buttons with a left border line — same buttons, same state.
- [ ] **Step 3: Detail panel — `Cycle.tsx`** — clicking a node expands (framer-motion `AnimatePresence`, height/opacity) a panel to the right (below on mobile): node title (plum, Fraunces), definition (ink, large), discipline chip tabs (6) with the example line for that node+discipline; mark node visited on first open. "Continue" gated on all 5 visited (spec: all 5 nodes must be clicked); on click → `markCompleted(2)` → `/section/4` (with a note that S3 arrives in phase 2). Keyboard: buttons are natively focusable, panel is `role="region"` + `aria-label={node.title}`.
- [ ] **Step 4: Test — `Cycle.test.tsx`** — visited-set reducer: visiting 4 nodes leaves Continue disabled; 5th enables. Example switches with discipline chip.
- [ ] **Step 5: Visual pass** (the centerpiece — spend real iterations here: motion timing ~250ms ease-out, arrow draw animation on first mount, ring slow-rotates dashes subtly) and **Commit** — `feat: interactive inquiry cycle diagram with discipline examples`

---

### Task 9: S4 Diagnostic Quiz

**Files:**
- Create: `app/src/sections/Quiz.tsx`, `app/src/quiz.ts` (data + logic), `app/src/quiz.test.ts`

**Interfaces:**
- Consumes: `recordQuiz`, `markCompleted`.
- Produces: `QUIZ_QUESTIONS` (3, verbatim), `firstAttemptScore(quiz): number`.

- [ ] **Step 1: Content + logic — `app/src/quiz.ts`** (all text verbatim from spec §4, including the ✓ correct options and both feedback texts for Q1, feedback for B on Q2/Q3):

```ts
export interface QuizQuestion {
  id: number; scenario: string; options: { key: "A" | "B" | "C"; text: string }[];
  correct: "A" | "B" | "C";
  feedbackCorrect: string; feedbackWrong: string;
}
export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    scenario: "A teacher gives students a project topic, has them research it for 1 week individually, then present. Is this Sustained Inquiry?",
    options: [
      { key: "A", text: "Yes, because they did research" },
      { key: "B", text: "No, because there's no cycle of questioning, testing, and returning to inquiry" },
      { key: "C", text: "Yes, because it took a full week" },
    ],
    correct: "B",
    feedbackCorrect: "Correct — sustained inquiry requires a cycle: question → investigate → apply → new questions. A single research pass without returning to inquiry isn't sustained.",
    feedbackWrong: "Not quite — the key issue isn't how long they researched, but whether they returned to ask more questions after applying their findings. Try again.",
  },
  {
    id: 2,
    scenario: "Which of these is more likely to sustain inquiry over several weeks?",
    options: [
      { key: "A", text: "“What is the capital of France?”" },
      { key: "B", text: "“How might we redesign our canteen's queue system to reduce wait times?”" },
      { key: "C", text: "“What year was the printing press invented?”" },
    ],
    correct: "B",
    feedbackCorrect: "Correct — this is open-ended, tied to a real problem, and likely requires ongoing investigation, testing, and revision.",
    feedbackWrong: "Not quite — closed, fact-based questions are answered once and stop. Look for the open-ended question tied to a real problem.",
  },
  {
    id: 3,
    scenario: "A student's project stalls because they don't know what to research next. What's the best way to restart their inquiry?",
    options: [
      { key: "A", text: "Give them the answer directly" },
      { key: "B", text: "Have them test their current draft/prototype and see what questions arise from the results" },
      { key: "C", text: "Tell them to look it up on Google" },
    ],
    correct: "B",
    feedbackCorrect: "Correct — testing/critique is often what generates the next round of questions, restarting the inquiry cycle.",
    feedbackWrong: "Not quite — the restart comes from testing what they already have and letting the results pose new questions.",
  },
];
export function firstAttemptScore(quiz: Record<string, { is_correct: boolean; attempts: number }>): number {
  return Object.entries(quiz).filter(([, q]) => q.is_correct && q.attempts === 1).length;
}
```

(Note: spec gives wrong-option feedback only for Q1; for Q2/Q3 the plan provides equivalent "Not quite —" texts in the same voice. Keep spec text byte-identical where it exists.)

- [ ] **Step 2: Implement `Quiz.tsx`** — one question card at a time: scenario (Fraunces, quote-styled), options as large radio buttons (A/B/C keys in plum circles). On select: correct → moss feedback panel + "Next question"; wrong → blush feedback panel with spec text + "Try again" (options re-enabled, chosen one dims; each attempt POSTs via `recordQuiz`). After Q3: summary card "You got X/3 — here's a quick recap of the key idea" + two-sentence reinforcement ("Sustained inquiry is a cycle: questions drive investigation, findings get applied and tested, and testing raises new questions. If the cycle never restarts, it's research, not inquiry.") + Continue → `markCompleted(4)` → `/section/6`. Frame as self-check per spec (no red grading language).
- [ ] **Step 3: Test — `quiz.test.ts`** — `firstAttemptScore`: correct-on-2nd counts 0, correct-on-1st counts 1, mixed case scores correctly.
- [ ] **Step 4: Visual pass + Commit** — `feat: diagnostic quiz with immediate feedback and summary`

---

### Task 10: S6 "Your Module" Reflection

**Files:**
- Create: `app/src/sections/Module.tsx`, `app/src/sections/Module.test.tsx`

**Interfaces:**
- Consumes: `useAutosave`, `saveResponse`, `markCompleted`.
- Produces: response fields (section 6): `module_topic`, `module_problem`, `module_entry_event`, `module_questions` (optional). **These exact field names are what the dashboard (Task 12) and CSV columns use.**

Content (spec §4-S6, verbatim): framing "Think about a module you currently teach. This reflection will be pulled into our live session, so be as specific as you can — no need for a polished answer." Fields: "What module/subject do you teach?" (short), "What's one real-world problem related to this module that could interest students?" (long), "What's one entry event idea (video, object, guest speaker, field trip) that could introduce this problem?" (long), optional: "What questions do you think students might naturally ask about this problem?" (long).

- [ ] **Step 1: Implement** — four `TextField`s, each with own autosave + saved indicator; Continue gated on the three required (optional field skipped); per-field progress hints (e.g. min length 10 chars for long fields, gentle inline nudge, not blocking completion of typing — only blocks Continue). Continue → `markCompleted(6)` → `/done`.
- [ ] **Step 2: Test** — gating logic: required empty → disabled; filled → enabled and `markCompleted` called; optional ignored.
- [ ] **Step 3: Visual pass + Commit** — `feat: module reflection with autosave and required gating`

---

### Task 11: S7 Completion + print summary

**Files:**
- Create: `app/src/sections/Done.tsx`
- Modify: `app/src/styles.css` (print styles)

**Interfaces:**
- Consumes: session state (quiz, responses, progress), `config.session`.

- [ ] **Step 1: Implement** — guard: if any required section incomplete, show a friendly redirect card ("Finish sections X first") instead of the recap. Recap card (spec §4-S7): headline "You're ready for the session! Here's a summary of what you explored."; quiz line framed positively per spec ("You got 2/3 — we'll cover this idea again live" — always phrase the gap as future live coverage); their top module answers; session date/time/venue from config; "Print summary" button → `window.print()`; print stylesheet (`@media print`): hide nav/progress/buttons, white background, single-column summary with name/email header. Nice touch: completion confetti-free, but a check-badge draw animation (SVG stroke) — quiet, not gamified (spec §9 outlaws badges).
- [ ] **Step 2: Verify in Playwright** — print preview emulation (`page.emulateMedia({ media: 'print' })`) shows clean summary; then **Commit** — `feat: completion screen with recap and print summary`

---

### Task 12: Trainer dashboard

**Files:**
- Create: `app/src/admin/Admin.tsx`, `app/src/admin/Admin.test.tsx`

**Interfaces:**
- Consumes: admin endpoints (Task 4). `VITE_ADMIN_PASSWORD` is NOT used — the trainer types the password; it lives only in `api/config.php` + sessionStorage.

- [ ] **Step 1: Implement gate** — `/admin` shows password form; verify by calling `GET /api/admin/overview` with `X-Admin-Password`; store in `sessionStorage("pbl:admin")`; 401 → inline error "Incorrect password". No link to `/admin` from the trainee UI (secret URL per settled decision).
- [ ] **Step 2: Overview tab** — stat tiles: Enrolled, Fully complete (n + %), Avg first-attempt quiz score; completion tracker table (name, email, subject, "n/4", last active); quiz aggregate bars per question (Q1–Q3 with % first-attempt correct — spec's "80%+ on Q1-Q2" success criterion readable at a glance); "Load demo data" button (visible only when `config.seed_enabled`, calls `POST /api/admin/seed`, then refetches).
- [ ] **Step 3: Responses tab** — table of all responses (name, subject, section, field, value, updated); client-side filter: subject dropdown (distinct), text search across name/email/value; "Export CSV" `<a href="/api/admin/export.csv?p={password}">`.
- [ ] **Step 4: Test — `Admin.test.tsx`** — gate: wrong password shows error; correct renders overview (mock fetch); seed button calls seed endpoint.
- [ ] **Step 5: Visual pass + Commit** — `feat: trainer dashboard with completion tracker, quiz aggregates, CSV export`

---

### Task 13: Integration pass, deploy notes, demo readiness

**Files:**
- Modify: `README.md`
- Create: `make-demo-zip.sh` (optional helper)

- [ ] **Step 1: Full E2E walkthrough in Playwright** — fresh profile: landing → enter → S1 reflection → S2 all 5 nodes → S4 quiz (deliberately wrong once on Q1, verify feedback + summary count) → S6 → done → print preview; reopen same browser, re-enter same email → resume at first incomplete; wrong-email typo → fresh start behaves correctly. Check 375px and 768px widths at each section; check keyboard-only pass through S2 and S4.
- [ ] **Step 2: Dashboard E2E** — seed → overview numbers match the walkthrough user; CSV downloads and opens (BOM + columns); wrong password rejected.
- [ ] **Step 3: README** — dev quickstart (two terminals), offline demo instructions (`npm run build` + single `php -S 127.0.0.1:8090 api/router.php` serves everything), VTC deploy checklist (MySQL dsn in config.php, import `schema.mysql.sql`, change admin password, set seed_enabled=false, upload `app/dist/*` + `api/`, .htaccess), content-swap guide (session date, video config, quiz/copy in `content.ts`).
- [ ] **Step 4: Final commit** — `chore: demo readiness, deploy notes`

---

## Deferred (Phase 2 — build later, do not scaffold now)

- S3 Sort-It-Out drag-and-drop (6 cards + 2 bins from spec Table 1; tap-to-place accessibility fallback)
- S5 QFT Practice parts A/B/C (question focus image — custom SVG placeholder —, min 5 questions, open/closed categorize, top-3 prioritize)
- Dashboard QFT samples view with anonymize toggle
- Real provocation video (config flip + captions file)
- PDF export beyond print stylesheet; multi-language; VTC SSO; analytics beyond timestamps

## Self-Review

- **Spec coverage:** S0→Task 6, S1→Task 7 (stub per decision 8), S2→Task 8, S4→Task 9 (all three questions + feedback verbatim), S6→Task 10, S7→Task 11, Dashboard §5→Tasks 4+12 (completion tracker, quiz aggregates, reflections table+CSV; QFT view deferred), §6 data model→schema (users/responses/quiz_answers/progress), §7 requirements→global constraints (responsive, auto-save, a11y, CSV, hosting, browser). S3/S5 deferred per decision 2. Success criteria §2 measurable via dashboard. ✓
- **Placeholder scan:** one flagged inline — `seed.php`'s `$optFor` has a nonsense `str_contains` line; the task instructs replacing it with a deterministic wrong-option pick. Task 5's route table has placeholder mappings for /section/3 and /5, flagged inline with the correction (dedicated `Phase2Card`). Everything else is concrete. ✓
- **Type consistency:** `TraineeState` (Task 5) matches `full_state()` (Task 3) key-for-key; response field names (`reflection_video`, `module_topic`, `module_problem`, `module_entry_event`, `module_questions`) consistent between Tasks 7/10/12 and seed (Task 4); `X-Admin-Password` header used in API tests and Admin client; `REQUIRED_SECTIONS = [1,2,4,6]` consistent everywhere. ✓
