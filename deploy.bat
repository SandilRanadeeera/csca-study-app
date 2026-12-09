@echo off
title Deploy CSCA Study App to Vercel (via GitHub)
echo ============================================
echo  Deploying to Vercel via GitHub...
echo ============================================
cd /d C:\Users\sandi\csca-study-app

echo.
echo [1/4] Checking for changes...
git status --short
if errorlevel 1 (
    echo ERROR: Not a git repo or git not found.
    pause
    exit /b 1
)

echo.
echo [2/4] Adding all changes...
git add .

echo.
echo [3/4] Committing...
set /p msg="Enter commit message (or press Enter for auto): "
if "%msg%"=="" (
    git commit -m "Auto-deploy: %DATE% %TIME%"
) else (
    git commit -m "%msg%"
)

echo.
echo [4/4] Pushing to GitHub (triggers Vercel auto-deploy)...
git push

echo.
echo ============================================
echo  DONE! Vercel is now building...
echo  Check: https://vercel.com/dashboard
echo  Your live site updates in ~1-2 minutes.
echo ============================================
pause
