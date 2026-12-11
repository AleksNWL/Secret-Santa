#!/usr/bin/env bash
set -euo pipefail

WEB_BASE="${1:-http://localhost:5173}"
API_BASE="${2:-http://localhost:3100}"

echo "== Health =="
curl -fsS "$API_BASE/health" | head -c 200
echo

echo "== Legal pages (web) =="
curl -fsS -o /dev/null -w "privacy %{http_code}\n" "$WEB_BASE/privacy" || true
curl -fsS -o /dev/null -w "terms %{http_code}\n" "$WEB_BASE/terms" || true

echo "== Auth start redirect (expect 302/303 or HTML redirect) =="
code=$(curl -sS -o /dev/null -w "%{http_code}" "$API_BASE/auth/yandex" || true)
echo "GET /auth/yandex -> $code"

echo "== Unauthenticated games (expect 401) =="
code=$(curl -sS -o /dev/null -w "%{http_code}" "$API_BASE/games" || true)
echo "GET /games -> $code"

echo "Smoke finished. Complete manual checklist in docs/development/launch-checklist.md"
