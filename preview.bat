@echo off
rem Double-click this file to open the app on this computer (needs Node.js).
rem Close this black window to stop the preview.
cd /d "%~dp0"
start "" http://localhost:5173/?nosw
node tools\serve.mjs 5173
