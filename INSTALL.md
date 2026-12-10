# Install the CONEX AI skill on another computer (one time)

No account or sign-in is needed. After installing, the skill updates by itself every time
Claude starts. Do not edit the skill on that computer: local edits are parked in `git stash`
and replaced by the next update.

## Windows

Download `Install-CONEX-AI.cmd` from this repo and double-click it. If Windows shows a blue
"Windows protected your PC" box, click **More info** then **Run anyway**. When it says
"All set", restart Claude and type `/conex-ai`.

## Mac

Open **Terminal** (press Cmd+Space, type Terminal, press Enter), paste this line and press Enter:

```bash
curl -fsSL https://raw.githubusercontent.com/harkoovvv/conex-ai-skill/main/install-mac.sh | bash
```

If a window asks to install Apple's developer tools, click **Install**, wait for it to finish,
then paste the same line again. When it says "All set", quit Claude, open it again and type
`/conex-ai`.

## By hand

Needs Git. Clone the repo into Claude's skills folder, then run the sync script once.

Windows (PowerShell):

```powershell
git clone https://github.com/harkoovvv/conex-ai-skill.git "$HOME\.claude\skills\conex-ai"
```

```powershell
powershell -ExecutionPolicy Bypass -File "$HOME\.claude\skills\conex-ai\scripts\sync.ps1" -Install
```

Mac (Terminal):

```bash
git clone https://github.com/harkoovvv/conex-ai-skill.git ~/.claude/skills/conex-ai
```

```bash
bash ~/.claude/skills/conex-ai/scripts/sync.sh install
```

If a `conex-ai` folder is already there, move it out of the skills folder first.
