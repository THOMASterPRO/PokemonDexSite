@echo off
setlocal
cd /d "%~dp0"
echo Starting the Pokemon binder at http://localhost:8765
echo Keep this window open while using the binder. Press Ctrl+C to stop the server.
start "" http://localhost:8765
python -m http.server 8765 --bind 127.0.0.1
