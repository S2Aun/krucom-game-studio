@echo off
cd /d "%~dp0"
node scripts/studio.mjs --export
pause
