#!/bin/zsh
set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

if ! command -v npm >/dev/null 2>&1; then
  echo "Node.js/npm not found. Install LTS from https://nodejs.org then run: cd \"$ROOT\" && npm install"
  read "?Press Enter to close."
  exit 1
fi

if [[ ! -d node_modules ]]; then
  echo "First time setup: npm install (may take a minute)…"
  npm install
fi

LOCAL_IP="$(ipconfig getifaddr en0 2>/dev/null || ipconfig getifaddr en1 2>/dev/null || true)"
export NEXT_PUBLIC_FIRST_LIGHT_LAB=1

echo ""
echo "══════════════════════════════════════════════"
echo "  First Light LAB — keep this window open"
echo "══════════════════════════════════════════════"
echo ""
echo "  On this Mac:"
echo "    http://localhost:3000/first-light"
echo ""
if [[ -n "$LOCAL_IP" ]]; then
  echo "  Same Wi‑Fi (phones/tablets):"
  echo "    http://${LOCAL_IP}:3000/first-light"
  echo ""
fi
echo "  Stop: press Ctrl+C or close this window."
echo ""

exec npm run dev -- -H 0.0.0.0 -p 3000