# CONEX AI skill sync. The skill folder (~/.claude/skills/conex-ai) is a git clone of the
# private repo; this script keeps it in step.
#   -Push     main PC only: commit and push any change in the skill (used by a Claude Stop hook)
#             blocked when a tracked file contains a word listed in .private-words
#   -Pull     other PCs: make the local copy match GitHub (used by a Claude SessionStart hook)
#   -Install  other PCs, once: adds the SessionStart hook (the repo is public, no sign-in needed)
param([switch]$Push, [switch]$Pull, [switch]$Install, [string]$SettingsPath = "")

$Skill = Split-Path $PSScriptRoot -Parent
$env:GIT_TERMINAL_PROMPT = "0"          # never stop to ask for a password in the background
function G { & git -C $Skill @args }

if ($Push) {
  $note = Join-Path $Skill ".push-blocked.txt"
  if (-not (G status --porcelain)) { if (Test-Path $note) { Remove-Item $note -Force }; exit 0 }
  G add -A | Out-Null
  # Guard: this repo is public. If a tracked file contains a word from .private-words
  # (client names and the like), do not commit or push; leave a note instead.
  $note = Join-Path $Skill ".push-blocked.txt"
  $list = Join-Path $Skill ".private-words"
  if (Test-Path $list) {
    $words = Get-Content $list -Encoding UTF8 | ForEach-Object { $_.Trim() } | Where-Object { $_ -and -not $_.StartsWith("#") }
    foreach ($w in $words) {
      $hit = G grep -l -i -I -w -F --cached -e $w 2>$null | Select-Object -First 3
      if ($hit) {
        $msg = "CONEX AI skill was NOT pushed to the public repo: private word '$w' found in $($hit -join ', '). Move that text to a *.local.md file (not shared) or remove it."
        [IO.File]::WriteAllText($note, $msg, (New-Object Text.UTF8Encoding $false))
        Write-Output ('{"systemMessage": ' + ($msg | ConvertTo-Json) + '}')
        exit 0
      }
    }
  }
  if (Test-Path $note) { Remove-Item $note -Force }
  G commit -q -m ("skill update " + (Get-Date -Format "yyyy-MM-dd HH:mm")) | Out-Null
  G push -q origin main 2>&1 | Out-Null
  exit 0
}

if ($Pull) {
  $url = "https://github.com/harkoovvv/conex-ai-skill.git"            # account was renamed; keep the remote current
  if ((G remote get-url origin) -ne $url) { G remote set-url origin $url }
  G fetch -q origin main 2>&1 | Out-Null
  if ($LASTEXITCODE -ne 0) { exit 0 }                       # offline or no access: keep current copy
  if ((G rev-parse HEAD) -eq (G rev-parse origin/main)) { exit 0 }
  if (G status --porcelain) {                                # local edits: park them, do not lose them
    G stash push -u -q -m ("local edits " + (Get-Date -Format s)) | Out-Null
  }
  G reset -q --hard origin/main | Out-Null
  exit 0
}

if ($Install) {
  $ErrorActionPreference = "Stop"
  $settingsPath = if ($SettingsPath) { $SettingsPath } else { Join-Path $HOME ".claude\settings.json" }
  $cmd = 'powershell -NoProfile -ExecutionPolicy Bypass -File "' + $PSCommandPath.Replace([char]92, [char]47) + '" -Pull'
  if (Test-Path $settingsPath) {
    Copy-Item $settingsPath "$settingsPath.bak-conex" -Force
    $s = [IO.File]::ReadAllText($settingsPath, [Text.Encoding]::UTF8) | ConvertFrom-Json
  } else { $s = New-Object psobject }
  if (-not $s.PSObject.Properties["hooks"]) { $s | Add-Member hooks (New-Object psobject) }
  if (-not $s.hooks.PSObject.Properties["SessionStart"]) { $s.hooks | Add-Member SessionStart @() }
  $already = ($s.hooks.SessionStart | ConvertTo-Json -Depth 20) -match "conex-ai/scripts/sync.ps1"
  if (-not $already) {
    $entry = [pscustomobject]@{ hooks = @([pscustomobject]@{ type = "command"; command = $cmd }) }
    $s.hooks.SessionStart = @($s.hooks.SessionStart) + $entry
    [IO.File]::WriteAllText($settingsPath, ($s | ConvertTo-Json -Depth 30), (New-Object Text.UTF8Encoding $false))
    Write-Host "Added the auto-update hook to $settingsPath (backup: settings.json.bak-conex)" -ForegroundColor Green
  } else { Write-Host "Auto-update hook already present." -ForegroundColor Green }
  & $PSCommandPath -Pull
  Write-Host "Done. The skill now updates every time Claude starts." -ForegroundColor Green
}
