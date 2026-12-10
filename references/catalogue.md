# Project map, catalogue of reels, which format

## Project map

```
src/Root.tsx              every <Composition> is registered here (id, component, duration)
src/index.ts              entry used by render/still
src/conex-imagegen-index.tsx  separate entry for the imagegen edition of ConexDay1
src/<project>/            one folder per client reel
public/<project>/         that reel's media: vo.mp3, vo.words.json, clips, sfx, logos
public/recordings/        raw talking-head takes (remotion-reel ingest)
public/sound pack/, public/music pack/   shared audio libraries
brand/BRAND.md            CONEX's own look and the Day 1 edit map
scripts/                  transcribe.mjs, conex-sfx.py
out/                      renders (git-ignored). Versioned names: <project>-v1.mp4, -v2 ...
tmp/                      scratch checks (git-ignored)
.claude/skills/ and .agents/skills/   the same skills for Claude Code and Codex; keep them in sync
```

Naming: folder and media dir in kebab-case (`acme-routine`), component and composition id in
PascalCase (`AcmeRoutine`), duration export in caps (`ACME_ROUTINE_DURATION`). A reel that
has a transparent layer also gets a `...Preview` composition with the voice over a dark stand-in.


## Catalogue of reels

| Composition id(s) | Source | Format | Notes |
|---|---|---|---|
| `Day1`, `Day1Combined` | `src/conex-day1/` | Talking head + type + cards | CONEX's own reel. Edit map in `brand/BRAND.md` |
| `ProductExplainer` | `src/conex-product/ProductExplainer.tsx` | Diagram explainer | Pop-in cards, drawn connectors, real product cut-outs |
| `ProductCommercial`, `MainWithProduct` | `src/conex-product/` | Product reel ("CXA 1") | AI b-roll cut on the words, captions, HUD. See `conex-product-reel` |
| `LayerBase`, `LayerFx`, `LayerBroll`, `LayerTitles`, `LayerCaptions` | `src/conex-product/` | Split layers | The product reel exported layer by layer for CapCut |
| Client reels (type-motion VO reels, kinetic-type overlays, talking head + b-roll + titles) | listed in `clients.local.md` | several | Rows for client work are kept in `references/clients.local.md` (main PC only) |

The user refers to past reels by the names they gave the exports ("CXA 1", "HBX 1"). The
names don't match the composition ids. If a name doesn't map clearly to a row above, ask which
reel they mean and show them this list. Don't guess.


## Which format is this request?

- **Raw talking-head take dropped in `public/recordings/`** -> load `remotion-reel`.
- **Talking head + product photos, "before/after", "like CXA 1"** -> load `conex-product-reel`.
- **AI voiceover + footage/photos, big headline words, no talent** -> type-motion reel. Copy
  the type-motion reel (path in `clients.local.md`, or the kit copy in `conex-product-reel`) and read `modules/conex-product-reel/references/type-motion.md`.
- **A script + a voiceover, "make it transparent", text to sit over the creator's own b-roll** ->
  kinetic-type overlay, below.
- **"Make another like <reel> with a different script"** -> find that reel in the catalogue, copy
  its primitives into a new folder, re-time everything to the new voice. Never edit the old reel:
  it's an approved deliverable.
