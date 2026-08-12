#!/usr/bin/env bash
# Launch "CGPA Control" as a local desktop app.
#
# Serves the built production bundle (dist/) on a FIXED port so that your saved
# grades — kept in the browser's localStorage, which is per-origin — persist
# across every launch. Then opens the app in your default browser.
set -euo pipefail

PORT=8123
SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" >/dev/null 2>&1 && pwd)"
DIST="$SCRIPT_DIR/dist"
URL="http://localhost:$PORT/"

# Returns 0 if something is already listening on the port (uses bash /dev/tcp,
# so no curl/nc dependency).
port_open() { (exec 3<>"/dev/tcp/127.0.0.1/$PORT") 2>/dev/null; }

# Build on first run, or if the bundle was removed.
if [ ! -f "$DIST/index.html" ]; then
  echo "No production build found — building it now (npm run build)…"
  ( cd "$SCRIPT_DIR" && npm run build )
fi

SERVER_PID=""
if port_open; then
  echo "A server is already listening on port $PORT — reusing it."
else
  echo "Serving $DIST at $URL"
  if command -v python3 >/dev/null 2>&1; then
    # Stdlib server: no downloads, works fully offline.
    python3 -m http.server "$PORT" --bind 127.0.0.1 --directory "$DIST" >/dev/null 2>&1 &
  else
    npx --yes serve "$DIST" -l "$PORT" >/dev/null 2>&1 &
  fi
  SERVER_PID=$!
  # Wait (up to ~5s) for it to accept connections.
  for _ in $(seq 1 50); do port_open && break; sleep 0.1; done
fi

echo "Opening $URL …"
( xdg-open "$URL" >/dev/null 2>&1 || sensible-browser "$URL" >/dev/null 2>&1 || true ) &

if [ -n "$SERVER_PID" ]; then
  echo "CGPA Control is live at $URL — press Ctrl+C to stop the server."
  wait "$SERVER_PID"
else
  echo "CGPA Control is live at $URL"
fi
