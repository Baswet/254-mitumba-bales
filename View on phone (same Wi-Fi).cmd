@echo off
rem Serves the site to phones and other computers on the same Wi-Fi.
rem Close this window to stop it. Nothing is put on the internet.
cd /d "%~dp0"
set PORT=5254
echo.
echo  254 Mitumba Bales is running.
echo.
echo  On this computer:  http://localhost:%PORT%
echo  On your phone (same Wi-Fi), open one of these:
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /c:"IPv4"') do for /f "tokens=*" %%b in ("%%a") do echo     http://%%b:%PORT%
echo.
echo  If Windows asks about the firewall, allow "Private networks".
echo  Close this window to stop.
echo.
start "" http://localhost:%PORT%
python -m http.server %PORT% --bind 0.0.0.0
