@echo off
REM Buka hub Mercusuar di laptop (http://localhost:8080). Tutup jendela server untuk berhenti.
cd /d "%~dp0"
where py >nul 2>nul && (set PY=py) || (set PY=python)
start "Server hub (jangan ditutup)" /min %PY% -m http.server 8080 --bind 127.0.0.1
timeout /t 2 >nul
start "" http://localhost:8080/
