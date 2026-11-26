#!/bin/sh
cd "$(dirname "$0")"
open_browser() { ( sleep 1; (open http://localhost:8080/index.html || xdg-open http://localhost:8080/index.html) >/dev/null 2>&1 ) & }
if command -v node >/dev/null 2>&1; then
  echo "Darna démarre avec le serveur central sur http://localhost:8080"
  open_browser
  node --no-warnings server/server.js
else
  echo "Node.js introuvable : mode démo locale, sans serveur central."
  echo "Installe Node.js 22 ou plus récent (https://nodejs.org) pour le mode complet."
  open_browser
  python3 -m http.server 8080 || python -m http.server 8080
fi
