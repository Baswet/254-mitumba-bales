@echo off
title 254 campaign manager
cd /d "%~dp0"
where node >nul 2>nul || (echo This tool needs Node.js. Install it from https://nodejs.org and try again.& pause & exit /b 1)
start "" http://127.0.0.1:5264/
node tools\campaigns\server.mjs
pause
