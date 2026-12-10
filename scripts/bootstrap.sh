#!/bin/bash
# CONEX AI - first run on a new Mac. The Mac version of bootstrap.ps1 + the project's setup.ps1.
#   1. makes sure this skill is in ~/.claude/skills
#   2. installs the apps and tools with Homebrew (git, node, ffmpeg, python, gh, whisper, Chrome, CapCut)
#   3. gets the project (clones the private GitHub repo, or uses one you point to)
#   4. installs the project's packages, the skill module tools and the whisper models
#   5. writes a marker so the skill knows this Mac is ready
#
#   Check only (installs nothing):  bash bootstrap.sh --check
#   Full setup:                     bash bootstrap.sh [--project "/path/to/conex-ai"] [--no-apps]
# Safe to run again: anything already installed is skipped.

CHECK=0; NOAPPS=0; PROJECT=""
while [ $# -gt 0 ]; do
  case "$1" in
    --check) CHECK=1 ;;
    --no-apps) NOAPPS=1 ;;
    --project) shift; PROJECT="$1" ;;
    *) echo "unknown option: $1"; exit 2 ;;
  esac
  shift
done

SKILL="$(cd "$(dirname "$0")/.." && pwd)"
USER_SKILLS="$HOME/.claude/skills"
REPO="harkoovvv/conex-ai"
MARKER="$SKILL/.installed"
TOOLS="$HOME/.conex-ai/tools"
MISSING=""
say()  { printf '%s\n' "$1"; }
head_() { printf '\n== %s ==\n' "$1"; }
has()  { command -v "$1" >/dev/null 2>&1; }
miss() { say "  MISSING $1"; MISSING="$MISSING, $1"; }
stop() { printf '\n%s\n' "$1"; exit 1; }

if [ "$(uname)" != "Darwin" ] && [ -z "$CONEX_ALLOW_NON_MAC" ]; then
  stop "This script is for Mac. On Windows use bootstrap.ps1."
fi

# 1. This skill, globally (everything else is a module inside it)
head_ "Skill"
SELF="$USER_SKILLS/conex-ai"
if [ "$SKILL" = "$SELF" ] || [ -f "$SELF/SKILL.md" ]; then say "  ok      conex-ai (global)"
elif [ $CHECK -eq 1 ]; then miss "conex-ai in $USER_SKILLS"
else mkdir -p "$USER_SKILLS" && cp -R "$SKILL" "$SELF" && say "  added   conex-ai (global)"
fi

# 2. Homebrew, then apps and command-line tools
head_ "Homebrew"
load_brew() {
  for b in /opt/homebrew/bin/brew /usr/local/bin/brew; do
    if [ -x "$b" ]; then eval "$("$b" shellenv)"; return 0; fi
  done
  return 1
}
if has brew || load_brew; then say "  ok      brew"
elif [ $CHECK -eq 1 ]; then miss "Homebrew"
else
  say "  installing Homebrew (it asks for this Mac's password)..."
  /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
  load_brew || stop "  Homebrew did not install. Install it from https://brew.sh then run this again."
fi

head_ "Apps and tools"
# formula : command that proves it is there
for pair in git:git node:node ffmpeg:ffmpeg python:python3 gh:gh whisper-cpp:whisper-cli; do
  formula="${pair%%:*}"; cmd="${pair##*:}"
  if has "$cmd"; then say "  ok      $formula"; continue; fi
  if [ $CHECK -eq 1 ]; then miss "$formula"; continue; fi
  say "  install $formula ..."
  brew install --quiet "$formula" || miss "$formula"
done
# cask : app name : required?
for triple in "google-chrome:Google Chrome:1" "capcut:CapCut:0"; do
  cask="${triple%%:*}"; rest="${triple#*:}"; app="${rest%%:*}"; req="${rest##*:}"
  if [ "$req" = "0" ] && [ $NOAPPS -eq 1 ]; then continue; fi
  if [ -d "/Applications/$app.app" ] || [ -d "$HOME/Applications/$app.app" ]; then say "  ok      $app"; continue; fi
  if [ $CHECK -eq 1 ]; then miss "$app"; continue; fi
  say "  install $app ..."
  if ! brew install --quiet --cask "$cask"; then
    if [ "$req" = "1" ]; then miss "$app"; else say "  note: could not install $app automatically; install it from its website if you need it."; fi
  fi
done

# 3. The project
head_ "Project"
if [ -z "$PROJECT" ]; then
  UP="$(cd "$SKILL/../../.." 2>/dev/null && pwd)"          # skill copied from <project>/.claude/skills/conex-ai
  if [ -f "$UP/remotion.config.ts" ]; then PROJECT="$UP"; else PROJECT="$HOME/conex-ai"; fi
fi
if [ -f "$PROJECT/package.json" ] && [ -f "$PROJECT/remotion.config.ts" ]; then say "  ok      $PROJECT"
elif [ $CHECK -eq 1 ]; then miss "project at $PROJECT (will clone $REPO)"
else
  has gh || stop "  GitHub CLI is missing, so the project cannot be downloaded. Fix the tools above and run this again."
  if ! gh auth status >/dev/null 2>&1; then
    stop "  The project repo is private: sign in first with   gh auth login   then run this again.
  Your GitHub account must be invited to $REPO."
  fi
  gh repo clone "$REPO" "$PROJECT" || stop "  Could not download the project. Is your GitHub account invited to $REPO?"
fi
HAVE_PROJECT=0; [ -f "$PROJECT/package.json" ] && HAVE_PROJECT=1

# 4. Python packages (sound-effect synth, brand palette)
head_ "Python packages"
if has python3; then
  if python3 -c "import numpy, PIL" >/dev/null 2>&1; then say "  ok      numpy, pillow"
  elif [ $CHECK -eq 1 ]; then miss "numpy / pillow"
  else
    # Homebrew's Python refuses plain pip installs, so take the Homebrew builds
    brew install --quiet numpy pillow || python3 -m pip install --quiet --user --break-system-packages numpy pillow
    python3 -c "import numpy, PIL" >/dev/null 2>&1 || miss "numpy / pillow"
  fi
fi

# 5. Node packages (Remotion, HyperFrames, everything in package.json)
head_ "Node packages"
if [ $HAVE_PROJECT -eq 0 ]; then say "  skipped (no project yet)"
elif [ -d "$PROJECT/node_modules/remotion" ]; then say "  ok      node_modules"
elif [ $CHECK -eq 1 ]; then miss "npm packages"
else (cd "$PROJECT" && npm ci --loglevel=error) || miss "npm packages"
fi

# 6. Runnable copies of bundled skill modules (animation kit, Lottie player) in ~/.conex-ai/tools.
#    Never run npm install inside the skill folder: the next skill update would wipe it.
head_ "Skill module tools"
# label | module | package sub-folder | package that proves the install
while IFS='|' read -r label module sub proof; do
  src="$SKILL/modules/$module"; dst="$TOOLS/$module"; pkg="$dst${sub:+/$sub}"
  if [ ! -d "$src" ]; then miss "$label folder"; continue; fi
  if [ -d "$pkg/node_modules/$proof" ]; then say "  ok      $label"; continue; fi
  if [ $CHECK -eq 1 ]; then miss "$label in $dst"; continue; fi
  say "  install $label -> $dst ..."
  mkdir -p "$dst" && rsync -a --exclude node_modules "$src/" "$dst/"
  if [ -f "$pkg/package-lock.json" ]; then (cd "$pkg" && npm ci --loglevel=error --no-audit --no-fund) || miss "$label"
  else (cd "$pkg" && npm install --loglevel=error --no-audit --no-fund) || miss "$label"
  fi
done <<'EOF'
animation kit|animation-skills-pack|kit|three
lottie player|text-to-lottie||vite
EOF
GSAP="$TOOLS/animation-skills-pack/kit/vendor/gsap.min.js"
if [ -f "$GSAP" ]; then say "  ok      gsap"
elif [ $CHECK -eq 1 ]; then miss "gsap"
elif [ -d "$TOOLS/animation-skills-pack/kit" ]; then
  mkdir -p "$(dirname "$GSAP")" && curl -fsSL https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js -o "$GSAP"
fi

# 7. whisper (word timings of the voice). Homebrew provides whisper-cli. The project's
#    scripts/transcribe.mjs looks for bin/whisper.cpp/Release/whisper-cli.exe, so point that
#    name at the Mac program with a link, and put the models where it expects them.
head_ "whisper"
if [ $HAVE_PROJECT -eq 0 ]; then say "  skipped (no project yet)"
else
  WD="$PROJECT/bin/whisper.cpp"
  SHIM="$WD/Release/whisper-cli.exe"
  if [ -x "$SHIM" ]; then say "  ok      whisper-cli link"
  elif [ $CHECK -eq 1 ]; then miss "whisper link (bin/whisper.cpp)"
  elif has whisper-cli; then mkdir -p "$WD/Release" && ln -sf "$(command -v whisper-cli)" "$SHIM" && say "  added   whisper-cli link"
  else miss "whisper-cli"
  fi
  for m in small base.en; do
    f="$WD/models/ggml-$m.bin"
    if [ -s "$f" ]; then say "  ok      model $m"
    elif [ $CHECK -eq 1 ]; then miss "whisper model $m"
    else
      mkdir -p "$WD/models"; say "  download model $m ..."
      curl -fL --progress-bar "https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-$m.bin" -o "$f" || { rm -f "$f"; miss "whisper model $m"; }
    fi
  done
fi

# 8. Versions
head_ "Versions"
has node    && say "  node    $(node -v)"
has ffmpeg  && say "  ffmpeg  $(ffmpeg -version 2>/dev/null | head -1 | awk '{print $3}')"
has python3 && say "  python  $(python3 --version 2>&1 | sed 's/Python //')"

MISSING="${MISSING#, }"
if [ $CHECK -eq 1 ]; then
  if [ -n "$MISSING" ]; then printf '\nMissing: %s\nRun without --check to install.\n' "$MISSING"; else printf '\nEverything is installed.\n'; fi
elif [ -n "$MISSING" ]; then
  printf '\nNot finished. Still missing: %s\nFix those and run this again.\n' "$MISSING"; exit 1
else
  # 9. Marker
  printf 'installed %s project=%s\n' "$(date +%Y-%m-%dT%H:%M:%S)" "$PROJECT" > "$MARKER"
  [ -d "$SELF" ] && [ "$SELF" != "$SKILL" ] && cp "$MARKER" "$SELF/.installed"
  printf '\nThis Mac is ready. Open %s in Claude Code and type /conex-ai.\n' "$PROJECT"
fi
say "Accounts are not set up by this script: sign in to GitHub (gh auth login), ElevenLabs, Higgsfield, Figma yourself."
