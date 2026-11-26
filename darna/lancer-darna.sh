#!/bin/sh
cd "$(dirname "$0")"
echo "Darna démarre sur http://localhost:8080"
( sleep 1; (open http://localhost:8080/index.html || xdg-open http://localhost:8080/index.html) >/dev/null 2>&1 ) &
python3 -m http.server 8080 || python -m http.server 8080
