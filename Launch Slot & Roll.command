#!/bin/bash
# Fleur de Dance — Slot & Roll (Local Launcher)
# Double-click this file to open Slot & Roll over http://localhost:8765
# so the embedded FDD 92 BPM YouTube player works right inside the page!

DIR="$(cd "$(dirname "$0")/app" && pwd)"
PORT=8765
URL="http://localhost:${PORT}/"

echo ""
echo "=========================================="
echo "  Fleur de Dance — Slot & Roll (WCS)"
echo "=========================================="
echo ""

# If the server isn't already running on PORT, start it
if ! lsof -iTCP:${PORT} -sTCP:LISTEN >/dev/null 2>&1; then
  echo "Starting local studio server at ${URL} ..."
  cd "${DIR}" || exit 1
  python3 -m http.server ${PORT} --bind 127.0.0.1 >/dev/null 2>&1 &
  SERVER_PID=$!
  sleep 0.6
  open "${URL}"
  echo "Slot & Roll is open in your browser!"
  echo "Keep this window open while using the embedded YouTube player."
  echo "Press Ctrl+C or close this window when you are done."
  echo ""
  wait ${SERVER_PID}
else
  echo "Slot & Roll server is already running — opening ${URL} ..."
  open "${URL}"
fi
