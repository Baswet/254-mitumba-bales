@echo off
rem Bundles each page script into assets/js/dist so the site also works when opened
rem straight from a file (double-click), without a local server.
rem Run this after changing anything in assets/js.
cd /d "%~dp0.."
npx --yes esbuild@0.24.0 assets/js/pages/*.js --bundle --format=iife --target=es2019 --minify --outdir=assets/js/dist
