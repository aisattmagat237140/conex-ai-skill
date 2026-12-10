#!/bin/bash
# CONEX AI skill sync for Mac (and Linux). Windows uses sync.ps1.
#   sync.sh pull      make the local copy match GitHub (run by a Claude SessionStart hook)
#   sync.sh install   once: add that SessionStart hook to ~/.claude/settings.json
SKILL="$(cd "$(dirname "$0")/.." && pwd)"
export GIT_TERMINAL_PROMPT=0

case "$1" in
pull)
  URL="https://github.com/harkoovvv/conex-ai-skill.git"            # account was renamed; keep the remote current
  [ "$(git -C "$SKILL" remote get-url origin)" = "$URL" ] || git -C "$SKILL" remote set-url origin "$URL"
  git -C "$SKILL" fetch -q origin main 2>/dev/null || exit 0      # offline: keep current copy
  [ "$(git -C "$SKILL" rev-parse HEAD)" = "$(git -C "$SKILL" rev-parse origin/main)" ] && exit 0
  if [ -n "$(git -C "$SKILL" status --porcelain)" ]; then          # local edits: park them, do not lose them
    git -C "$SKILL" stash push -u -q -m "local edits $(date +%Y-%m-%dT%H:%M:%S)"
  fi
  git -C "$SKILL" reset -q --hard origin/main
  exit 0
  ;;
install)
  SETTINGS="${CONEX_SETTINGS_PATH:-$HOME/.claude/settings.json}"
  CMD="bash \"$SKILL/scripts/sync.sh\" pull"
  PY=""
  for c in python3 python; do                                      # first one that really runs
    if "$c" -c "import json" >/dev/null 2>&1; then PY="$c"; break; fi
  done
  if [ -z "$PY" ]; then echo "python3 is missing. Run: xcode-select --install   then run this again."; exit 1; fi
  "$PY" - "$SETTINGS" "$CMD" <<'PYEOF' || exit 1
import json, os, shutil, sys
path, cmd = sys.argv[1], sys.argv[2]
data = {}
if os.path.exists(path):
    shutil.copyfile(path, path + ".bak-conex")
    with open(path, encoding="utf-8") as f:
        data = json.load(f)
else:
    os.makedirs(os.path.dirname(path), exist_ok=True)
starts = data.setdefault("hooks", {}).setdefault("SessionStart", [])
if "conex-ai/scripts/sync." in json.dumps(starts):
    print("Auto-update hook already present.")
else:
    starts.append({"hooks": [{"type": "command", "command": cmd}]})
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)
        f.write("\n")
    print("Added the auto-update hook to " + path + " (backup: settings.json.bak-conex)")
PYEOF
  bash "$0" pull
  echo "Done. The skill now updates every time Claude starts."
  ;;
*)
  echo "usage: sync.sh pull | install"; exit 2
  ;;
esac
