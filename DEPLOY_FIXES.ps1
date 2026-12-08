# ============================================
# DEPLOY CSCA STUDY APP FIXES TO GITHUB + VERCEL
# ============================================
# Copy-paste this entire script into PowerShell (Run as Administrator recommended)

# 1. Install Git if not present
if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
    Write-Host "Installing Git..." -ForegroundColor Yellow
    winget install Git.Git --accept-source-agreements --accept-package-agreements
    # Refresh PATH
    $env:PATH = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
}

# 2. Navigate to project
cd C:\Users\sandi\csca-study-app

# 3. Initialize git repo
Write-Host "Initializing Git repository..." -ForegroundColor Green
git init

# 4. Add all files
Write-Host "Adding files..." -ForegroundColor Green
git add .

# 5. Commit with descriptive message
Write-Host "Committing fixes..." -ForegroundColor Green
git commit -m "Fix: Eliminate visual glitching, layout shifts, and hydration mismatches across all pages

- Add hydration guards (isHydrated) to all client pages (home, practice, flashcards, mock-exams, progress, settings)
- Memoize data from lib modules with useMemo for stable references (getSyllabus, getQuestionsBySubject, derived data)
- Replace unstable array shuffling with deterministic Fisher-Yates shuffle per session
- Move EXAM_DURATIONS/EXAM_QUESTIONS constants to module level (not useMemo outside component)
- Fix TypeScript errors: Tabs component props, FlashcardProgress.cardId, updateFlashcardProgress args, topicStats access
- Add turbopack.root to next.config.ts to eliminate Vercel build warning

Resolves: Infinite re-renders, hydration mismatches, layout shifts, flickering on all pages"

# 6. Create GitHub repo (requires gh CLI or manual)
Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "NEXT STEP: Create GitHub repository" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Option A: Use GitHub CLI (if installed):" -ForegroundColor Yellow
Write-Host "  gh repo create csca-study-app --public --source=. --remote=origin --push"
Write-Host ""
Write-Host "Option B: Manual (copy-paste these commands after creating repo on github.com):" -ForegroundColor Yellow
Write-Host "  1. Go to https://github.com/new"
Write-Host "  2. Name: csca-study-app"
Write-Host "  3. Don't initialize with README/license/gitignore"
Write-Host "  4. Click 'Create repository'"
Write-Host "  5. Then run:"
Write-Host ""
Write-Host "  git remote add origin https://github.com/YOUR_USERNAME/csca-study-app.git"
Write-Host "  git branch -M main"
Write-Host "  git push -u origin main"
Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "THEN: Deploy to Vercel" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "1. Go to https://vercel.com/new"
Write-Host "2. Import your GitHub repo"
Write-Host "3. Vercel auto-detects Next.js - just click Deploy"
Write-Host "4. The next.config.ts now has turbopack.root configured for clean builds"