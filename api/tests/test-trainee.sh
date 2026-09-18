#!/usr/bin/env bash
set -e
BASE=${BASE:-http://127.0.0.1:8091}
J() { python -c "import sys,json; d=json.load(sys.stdin); $1"; }

# entry → creates user
curl -sf -X POST "$BASE/api/entry" -H 'Content-Type: application/json' \
  -d '{"name":"Test Teacher","email":"test.teacher@example.com","subject_area":"Engineering"}' \
  | J "assert d['state']['user']['name']=='Test Teacher'"

# same email (case-insensitive) → same user, resume works
curl -sf -X POST "$BASE/api/entry" -H 'Content-Type: application/json' \
  -d '{"name":"T. Teacher","email":"TEST.TEACHER@example.com"}' \
  | J "assert d['state']['user']['name']=='T. Teacher' and d['state']['user']['email']=='test.teacher@example.com'"

# invalid email → 422
code=$(curl -s -o /dev/null -w '%{http_code}' -X POST "$BASE/api/entry" -H 'Content-Type: application/json' -d '{"name":"X","email":"nope"}')
[ "$code" = "422" ] || { echo "FAIL: expected 422 for bad email, got $code"; exit 1; }

# response upsert: insert then overwrite
curl -sf -X PUT "$BASE/api/response" -H 'Content-Type: application/json' \
  -d '{"email":"test.teacher@example.com","section_id":1,"field_name":"reflection_video","value":"A asks, B discovers."}'
curl -sf -X PUT "$BASE/api/response" -H 'Content-Type: application/json' \
  -d '{"email":"test.teacher@example.com","section_id":1,"field_name":"reflection_video","value":"A tells, B asks."}'

# progress: started then completed
curl -sf -X POST "$BASE/api/progress" -H 'Content-Type: application/json' \
  -d '{"email":"test.teacher@example.com","section_id":1,"event":"started"}'
curl -sf -X POST "$BASE/api/progress" -H 'Content-Type: application/json' \
  -d '{"email":"test.teacher@example.com","section_id":1,"event":"completed"}'

# state reflects everything
curl -sf "$BASE/api/state?email=test.teacher@example.com" | J "
assert d['state']['responses']['1']['reflection_video']=='A tells, B asks.'
assert d['state']['progress']['1']['completed'] is True
assert d['state']['progress']['1']['started'] is True"

# unknown user → 404
code=$(curl -s -o /dev/null -w '%{http_code}' "$BASE/api/state?email=nobody@example.com")
[ "$code" = "404" ] || { echo "FAIL: expected 404 for unknown user, got $code"; exit 1; }

echo "PASS trainee lifecycle"
