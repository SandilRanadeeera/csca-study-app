@echo off
title CSCA Study App - Dev Server (always on)
echo ============================================
echo  CSCA Study App is running:
echo  http://localhost:3000
echo
echo  Close this window to stop the server.
echo ============================================
cd /d C:\Users\sandi\csca-study-app
npm run dev -- --port 3000
pause
