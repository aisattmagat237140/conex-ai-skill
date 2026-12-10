# Modules inside conex-ai

One folder per bundled skill. Read a module only when the task needs it (routing table in `../SKILL.md`).
Three copies of this skill exist and must stay identical: `~/.claude/skills/conex-ai` (global),
`<project>/.claude/skills/conex-ai` and `<project>/.agents/skills/conex-ai`. Edit one, copy to the others.
Anything that has to be **installed and run** does not live in the skill at all. The project's
`setup.ps1` copies the module to `~/.conex-ai/tools/<module>/` (on C:) and installs its packages there.
Reason: the project drive is exFAT with 128 KB clusters, so 29,000 small package files that are
230 MB of data took 3.7 GB there. Never run `npm install` inside a skill folder.

## Ours and first-party

| Module | Entry | Notes |
|---|---|---|
| `conex-product-reel` | `SKILL.md` | CXA-style product reel |
| `remotion-reel` | `SKILL.md` | Talking-head edit |
| `slideshow` | `SKILL.md` | Slideshow format |
| `demo-logins` | `SKILL.md` | App test accounts (not video) |
| `remotion-best-practices` | `SKILL.md` | Official, remotion-dev/skills |
| `hyperframes`, `hyperframes-cli`, `hyperframes-registry`, `media-use` | `SKILL.md` | Official, heygen-com/hyperframes |
| `remotion-to-hyperframes`, `reverse-any-video`, `style-sampling` | `SKILL.md` | Porting and reference copying |
| `figma` | `SKILL.md` | Figma to HyperFrames import (heygen-com/hyperframes) |
| `figma-use`, `figma-use-motion`, `figma-implement-motion` | `SKILL.md` | Figma official (figma/mcp-server-guide). Kept on the main PC only and not in the shared repo (Figma Developer Terms); other PCs use Figma's own plugin |
| `motion-graphics-pack` | `README.md` then `skills/<name>/SKILL.md` | charlie947/motion-graphics-skills (15 skills) |

## Third-party, added 2026-12-08 (MIT, each has `SOURCE.txt` and a CONEX note in its README)

| Module | Entry | Source | Installed parts |
|---|---|---|---|
| `lottie-motion-design` | `skills/motion-design/SKILL.md` | lottiefiles/motion-design-skill | none needed |
| `text-to-lottie` | `skills/text-to-lottie/SKILL.md` | diffusionstudio/lottie | runnable copy at `~/.conex-ai/tools/text-to-lottie` |
| `remotion-choreography` | `SKILL.md` | haidrrrry/claude-remotion-skill | none needed |
| `animation-skills-pack` | `skills/<name>/SKILL.md` | artemnovitckii/claude-animation-skills | runnable copy at `~/.conex-ai/tools/animation-skills-pack`; local voice not installed |
| `design-skillstack` | `skills/<name>/SKILL.md` | freshtechbro/claudedesignskills | none needed |

Updating a third-party module: clone the source again, redo the "Changes from upstream" listed in its
`SOURCE.txt`, review the diff, copy to all three skill copies.

## Licences

See `../THIRD-PARTY-NOTICES.md`. The HeyGen HyperFrames modules are Apache-2.0
(`LICENSE-HYPERFRAMES-Apache-2.0.txt` in this folder).
