@echo off
rem CONEX AI skill installer. Double-click this file. It installs the skill for Claude and
rem turns on automatic updates. No account or sign-in is needed.
title CONEX AI skill installer
set "SELF=%~f0"
powershell -NoProfile -ExecutionPolicy Bypass -Command "$l = Get-Content -LiteralPath $env:SELF; $i = [array]::IndexOf($l, '#PSSTART'); Invoke-Expression ($l[($i+1)..($l.Length-1)] -join [Environment]::NewLine)"
echo.
if not defined CONEX_NO_PAUSE pause
exit /b
#PSSTART
$Repo = "harkoovvv/conex-ai-skill"
$SkillsDir = if ($env:CONEX_SKILLS_DIR) { $env:CONEX_SKILLS_DIR } else { Join-Path $HOME ".claude\skills" }
$Skill = Join-Path $SkillsDir "conex-ai"
function Say($m, $c = "Gray") { Write-Host $m -ForegroundColor $c }
function Has($cmd) { [bool](Get-Command $cmd -ErrorAction SilentlyContinue) }
function RefreshPath { $env:Path = [Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [Environment]::GetEnvironmentVariable("Path","User") }
function Stop-Here($m) { Say "`n$m" Yellow; exit 1 }

Say "`n== CONEX AI skill installer ==" Cyan

# 1. Tools
Say "`n[1/3] Checking Git" Cyan
if (Has git) { Say "  ok      git" Green }
else {
  if (-not (Has winget)) { Stop-Here "  Git is missing and winget is not available. Install Git from https://git-scm.com then run this file again." }
  Say "  installing Git (a Windows prompt may ask for permission)..."
  winget install --id Git.Git --exact --silent --accept-package-agreements --accept-source-agreements | Out-Null
  RefreshPath
  if (-not (Has git)) { Stop-Here "  Could not install Git. Install it from https://git-scm.com then run this file again." }
  Say "  added   git" Green
}

# 2. The skill
Say "`n[2/3] Getting the skill" Cyan
New-Item -ItemType Directory -Force $SkillsDir | Out-Null
$isClone = $false
if (Test-Path (Join-Path $Skill ".git")) {
  $remote = git -C $Skill remote get-url origin 2>$null
  if ($remote -match "conex-ai-skill") { $isClone = $true }
}
if ($isClone) { Say "  ok      already installed at $Skill" Green }
else {
  $marker = $null
  if (Test-Path $Skill) {
    # an old copy (for example from a zip): move it out of the skills folder so it is not loaded twice
    $backupRoot = Join-Path (Split-Path $SkillsDir -Parent) "skills-backup"
    New-Item -ItemType Directory -Force $backupRoot | Out-Null
    $backup = Join-Path $backupRoot ("conex-ai-" + (Get-Date -Format "yyyyMMdd-HHmmss"))
    Move-Item $Skill $backup
    if (Test-Path (Join-Path $backup ".installed")) { $marker = Join-Path $backup ".installed" }
    Say "  moved the old copy to $backup"
  }
  git clone --quiet "https://github.com/$Repo.git" $Skill
  if ($LASTEXITCODE -ne 0 -or -not (Test-Path (Join-Path $Skill "SKILL.md"))) { Stop-Here "  Download failed. Check your internet connection and run this file again." }
  if ($marker) { Copy-Item $marker (Join-Path $Skill ".installed") -Force }
  Say "  added   $Skill" Green
}

# 3. Automatic updates
Say "`n[3/3] Turning on automatic updates" Cyan
$sync = Join-Path $Skill "scripts\sync.ps1"
if ($env:CONEX_SETTINGS_PATH) { & powershell -NoProfile -ExecutionPolicy Bypass -File $sync -Install -SettingsPath $env:CONEX_SETTINGS_PATH }
else { & powershell -NoProfile -ExecutionPolicy Bypass -File $sync -Install }
if ($LASTEXITCODE -ne 0) { Stop-Here "  Could not turn on automatic updates. Run this file again." }

Say "`nAll set. Close Claude and open it again, then type /conex-ai." Green
Say "From now on the skill updates by itself every time Claude starts." Green
