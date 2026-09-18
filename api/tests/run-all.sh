#!/usr/bin/env bash
# Runs the whole API test suite against a scratch SQLite database.
# Usage: bash api/tests/run-all.sh
set -e
cd "$(dirname "$0")/.."

PHP=${PHP:-../tools/php/php.exe}
if [ ! -f "$PHP" ]; then
  echo "Portable PHP not found at $PHP — see plan Task 2 Step 1." >&2
  exit 1
fi

rm -f data/app.db   # scratch DB so runs are repeatable

"$PHP" -S 127.0.0.1:8091 router.php >/dev/null 2>&1 &
SRV=$!
trap 'kill $SRV 2>/dev/null' EXIT

for i in $(seq 1 20); do
  if curl -s -o /dev/null http://127.0.0.1:8091/api/health; then break; fi
  sleep 0.25
done

export BASE=http://127.0.0.1:8091
for t in tests/test-*.sh; do
  bash "$t"
done
echo "ALL API TESTS PASSED"
