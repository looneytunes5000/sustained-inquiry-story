#!/usr/bin/env bash
set -e
BASE=${BASE:-http://127.0.0.1:8091}
J() { python -c "import sys,json; d=json.load(sys.stdin); $1"; }

# no password → 401
code=$(curl -s -o /dev/null -w '%{http_code}' "$BASE/api/admin/overview")
[ "$code" = "401" ] || { echo "FAIL: expected 401 without password, got $code"; exit 1; }

# wrong password → 401
code=$(curl -s -o /dev/null -w '%{http_code}' "$BASE/api/admin/overview" -H 'X-Admin-Password: wrong')
[ "$code" = "401" ] || { echo "FAIL: expected 401 with wrong password, got $code"; exit 1; }

# seed → inserts fake trainees, second call is a no-op
curl -sf -X POST "$BASE/api/admin/seed" -H 'X-Admin-Password: clt-pbl-2026' | J "assert d['ok'] and d['inserted']>=10, d"
curl -sf -X POST "$BASE/api/admin/seed" -H 'X-Admin-Password: clt-pbl-2026' | J "assert d['inserted']==0, d"

# overview aggregates
curl -sf "$BASE/api/admin/overview" -H 'X-Admin-Password: clt-pbl-2026' | J "
assert len(d['users'])>=10, len(d['users'])
assert d['quiz'][0]['total']>0 and 0<=d['quiz'][0]['pct']<=100, d['quiz'][0]"

# responses table
curl -sf "$BASE/api/admin/responses" -H 'X-Admin-Password: clt-pbl-2026' | J "
assert any(r['field_name']=='module_topic' for r in d['rows'])"

# CSV export: UTF-8 BOM + expected column content
curl -sf "$BASE/api/admin/export.csv?p=clt-pbl-2026" | head -c 3 | od -An -tx1 | grep -qi "ef bb bf"
curl -sf "$BASE/api/admin/export.csv?p=clt-pbl-2026" | grep -q 'module_topic'

# quiz endpoint: wrong first attempt recorded
curl -sf -X POST "$BASE/api/quiz" -H 'Content-Type: application/json' \
  -d '{"email":"alex.chan@example.com","question_id":1,"selected_option":"A","is_correct":false}'
curl -sf "$BASE/api/state?email=alex.chan@example.com" | J "
assert d['state']['quiz']['1']['attempts']>=2, d['state']['quiz']['1']
assert d['state']['quiz']['1']['is_correct'] is True"  # first attempt from seed was correct

echo "PASS admin+quiz"
