#!/usr/bin/env bash
set -e
BASE=${BASE:-http://127.0.0.1:8091}

health=$(curl -sf "$BASE/api/health")
echo "$health" | python -c "import sys,json; d=json.load(sys.stdin); assert d['ok'] is True and d['dialect']=='sqlite', d"

cfg=$(curl -sf "$BASE/api/config")
echo "$cfg" | python -c "import sys,json; d=json.load(sys.stdin); assert d['config']['session']['date']=='TBC', d"
echo "PASS health+config"
