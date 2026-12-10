# CONEX AI - first run on a new PC. Ships inside the conex-ai skill, so installing the one skill
# brings everything else:
#   1. installs this one skill into ~/.claude/skills (all other skills are modules inside it)
#   2. gets the project (clones the GitHub repo, or uses one you point to)
#   3. runs the project's setup.ps1 (apps, Node/Python packages, whisper.cpp + models)
#   4. writes a marker so the skill knows this PC is ready
#
#   Check only:  powershell -ExecutionPolicy Bypass -File bootstrap.ps1 -Check
#   Full:        powershell -ExecutionPolicy Bypass -File bootstrap.ps1 [-Project "D:\work\conex ai"]
param([switch]$Check, [string]$Project = "", [switch]$Force)

$ErrorActionPreference = "Stop"
$Skill = Split-Path $PSScriptRoot -Parent          # ...\skills\conex-ai
$UserSkills = Join-Path $HOME ".claude\skills"
$Repo = "https://github.com/harkoovvv/conex-ai"
$Marker = Join-Path $Skill ".installed"
function Say($m, $c = "Gray") { Write-Host $m -ForegroundColor $c }
function Has($cmd) { [bool](Get-Command $cmd -ErrorAction SilentlyContinue) }

# 1. This skill, globally (everything else is a module inside it)
Say "`n== Skill ==" Cyan
New-Item -ItemType Directory -Force $UserSkills | Out-Null
# conex-ai itself must live in ~/.claude/skills to be available in every folder
$self = Join-Path $UserSkills "conex-ai"
if ((Resolve-Path $Skill).Path -ne (Resolve-Path $self -ErrorAction SilentlyContinue).Path) {
  if ($Force -and (Test-Path $self) -and -not $Check) { Remove-Item $self -Recurse -Force }
  if (-not (Test-Path $self)) {
    if ($Check) { Say "  MISSING conex-ai in $UserSkills" Yellow }
    else { Copy-Item $Skill $self -Recurse; Say "  added   conex-ai (global)" Green }
  } else { Say "  ok      conex-ai (global)" Green }
}
Say "  note: claude.ai account skills (brand-concept-brief, image-prompting, ...) sync by signing in."

# 2. The project
Say "`n== Project ==" Cyan
if (-not $Project) {
  # already inside a checkout? (skill copied from <project>\.claude\skills\conex-ai)
  $up = Split-Path (Split-Path (Split-Path $Skill -Parent) -Parent) -Parent
  if (Test-Path (Join-Path $up "setup.ps1")) { $Project = $up } else { $Project = Join-Path $HOME "conex-ai" }
}
if (Test-Path (Join-Path $Project "setup.ps1")) { Say "  ok      $Project" Green }
elseif ($Check) { Say "  MISSING project at $Project (will clone $Repo)" Yellow }
else {
  if (-not (Has git)) { winget install --id Git.Git --exact --silent --accept-package-agreements --accept-source-agreements | Out-Null
    $env:Path = [Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [Environment]::GetEnvironmentVariable("Path","User") }
  if (-not (Has gh)) { winget install --id GitHub.cli --exact --silent --accept-package-agreements --accept-source-agreements | Out-Null
    $env:Path = [Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [Environment]::GetEnvironmentVariable("Path","User") }
  gh auth status 2>$null | Out-Null
  if ($LASTEXITCODE -ne 0) { Say "  The repo is private: sign in first with  gh auth login  then run this again." Yellow; exit 1 }
  gh repo clone $Repo $Project
}

# 3. Software
Say "`n== Software (setup.ps1) ==" Cyan
$setup = Join-Path $Project "setup.ps1"
if (Test-Path $setup) {
  if ($Check) { & powershell -ExecutionPolicy Bypass -File $setup -Check } else { & powershell -ExecutionPolicy Bypass -File $setup }
}

# 4. Marker
if (-not $Check) {
  "installed $(Get-Date -Format s) project=$Project" | Set-Content -Encoding utf8 $Marker
  if (Test-Path $self) { Copy-Item $Marker (Join-Path $self ".installed") -Force }
  Say "`nThis PC is ready. Open $Project in Claude Code and type /conex-ai." Green
}
