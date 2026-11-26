@echo off
cd /d "%~dp0"
where node >nul 2>nul
if %errorlevel%==0 (
  echo Darna demarre avec le serveur central sur http://localhost:8080
  start "" http://localhost:8080/index.html
  node --no-warnings server\server.js
) else (
  echo Node.js introuvable : lancement en mode demo locale, sans serveur central.
  echo Installe Node.js 22 ou plus recent depuis https://nodejs.org pour le mode complet.
  start "" http://localhost:8080/index.html
  python -m http.server 8080 || py -m http.server 8080
)
pause
