#!/bin/bash
# CONEX AI skill installer for Mac. Run it by pasting this one line into Terminal:
#   curl -fsSL https://raw.githubusercontent.com/harkoovvv/conex-ai-skill/main/install-mac.sh | bash
# It installs the skill for Claude and turns on automatic updates. No account or sign-in needed.
REPO="harkoovvv/conex-ai-skill"
SKILLS_DIR="${CONEX_SKILLS_DIR:-$HOME/.claude/skills}"
SKILL="$SKILLS_DIR/conex-ai"
say() { printf '%s\n' "$1"; }
stop() { printf '\n%s\n' "$1"; exit 1; }

say ""
say "== CONEX AI skill installer =="

say ""
say "[1/3] Checking Git"
if [ "$(uname)" = "Darwin" ] && ! xcode-select -p >/dev/null 2>&1; then
  xcode-select --install >/dev/null 2>&1
  stop "  Git is not installed yet. A window just opened to install Apple's developer tools.
  Click Install, wait for it to finish, then paste the same line into Terminal again."
fi
command -v git >/dev/null 2>&1 || stop "  Git is missing. Install it, then run this again."
say "  ok      git"

say ""
say "[2/3] Getting the skill"
mkdir -p "$SKILLS_DIR"
if [ -d "$SKILL/.git" ] && git -C "$SKILL" remote get-url origin 2>/dev/null | grep -q "conex-ai-skill"; then
  say "  ok      already installed at $SKILL"
else
  MARKER=""
  if [ -e "$SKILL" ]; then
    # an old copy: move it out of the skills folder so it is not loaded twice
    BACKUP_ROOT="$(dirname "$SKILLS_DIR")/skills-backup"
    mkdir -p "$BACKUP_ROOT"
    BACKUP="$BACKUP_ROOT/conex-ai-$(date +%Y%m%d-%H%M%S)"
    mv "$SKILL" "$BACKUP" || stop "  Could not move the old copy at $SKILL."
    [ -f "$BACKUP/.installed" ] && MARKER="$BACKUP/.installed"
    say "  moved the old copy to $BACKUP"
  fi
  git clone --quiet "https://github.com/$REPO.git" "$SKILL" || stop "  Download failed. Check your internet connection and run this again."
  [ -f "$SKILL/SKILL.md" ] || stop "  Download failed. Check your internet connection and run this again."
  [ -n "$MARKER" ] && cp "$MARKER" "$SKILL/.installed"
  say "  added   $SKILL"
fi

say ""
say "[3/3] Turning on automatic updates"
bash "$SKILL/scripts/sync.sh" install || stop "  Could not turn on automatic updates. Run this again."

say ""
say "All set. Quit Claude and open it again, then type /conex-ai."
say "From now on the skill updates by itself every time Claude starts."
