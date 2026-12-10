# Setup, software and bundled modules

## Toolchain and setup

- Remotion 4.0.546 + React 19, `@remotion/google-fonts`. Config: `remotion.config.ts` (rspack,
  jpeg frames, overwrite on, 2 s premount).
- ffmpeg/ffprobe on PATH. This Windows build has **no `-pattern_type glob`**: copy frames to
  numbered names (`s%02d.png`) before tiling them.
- whisper.cpp in `bin/whisper.cpp/` (not in git; README says how to fetch it). Models
  `ggml-small.bin` (multilingual, use for Tagalog/Taglish) and `ggml-base.en.bin`.
- Python 3 with numpy and pillow (`scripts/conex-sfx.py` synthesises pops, whooshes and chimes).
- Fresh machine: run `setup.ps1` in the project root (installs every app, package, whisper.cpp and its models; `-Check` only reports).

### On a Mac

- Fresh Mac: `bash <this skill>/scripts/bootstrap.sh` (`--check` only reports). It installs with
  Homebrew what `setup.ps1` installs with winget, plus the project packages, the module tools in
  `~/.conex-ai/tools/` and the whisper models.
- Python is `python3`, not `python`. Use `python3` wherever a command here says `python`.
- whisper comes from Homebrew (`whisper-cli`). `scripts/transcribe.mjs` looks for
  `bin/whisper.cpp/Release/whisper-cli.exe`, so the setup makes that name a link to the Mac
  program. If transcription cannot find whisper, run the setup again.
- ffmpeg on Mac does support `-pattern_type glob`; the numbered-names workaround is still fine.
- Scripts in the skill ending in `.ps1` are Windows only; the `.sh` ones run on Mac.
- `scripts/capture-mobile.mjs` in the project has the Windows Chrome path written in; on a Mac
  change it to `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome` before using it.


Commands:

```bash
npm run dev                                   # Remotion Studio
npx tsc --noEmit -p .                         # typecheck (do this before any render)
node scripts/transcribe.mjs <audio|video> <out.words.json> small tl   # word timings
npx remotion still src/index.ts <CompId> out.png --frame=<n> --scale=0.35
npx remotion render src/index.ts <CompId> out/<name>.mp4
# transparent layer (alpha survives into CapCut/Premiere):
npx remotion render src/index.ts <CompId> out/<name>.mov --codec=prores --prores-profile=4444 --pixel-format=yuva444p10le --image-format=png
```

The config defaults to jpeg frames, so a transparent render **must** pass `--image-format=png`.
Check it afterwards: `ffprobe` should report `pix_fmt=yuva444p12le` (the `a` is the alpha).


## Software and skills used for motion graphics

**Software and packages (installed in this repo)**

| Tool | Job |
|---|---|
| Remotion 4.0.546 (`remotion`, `@remotion/cli`) | Every reel is a React composition rendered to video |
| `@remotion/google-fonts` | Brand fonts, or the closest Google match |
| `@remotion/motion-blur` | Real motion blur on fast hero moves |
| `@remotion/layout-utils` | `fitText` / `measureText` so words never clip |
| `@remotion/paths` | Strokes that draw on, shapes that morph |
| `@remotion/transitions` | Scene transitions (wipe, slide, fade, clock wipe) |
| `@remotion/animation-utils` | Clean combined transforms and style interpolation |
| HyperFrames 0.10.4 (`npx hyperframes`, dev dependency) | HTML/CSS/GSAP motion graphics rendered to video; about 450 registry blocks (transitions, kinetic type, charts, UI). Needs Node 22+, FFmpeg and Chrome, all present |
| ffmpeg / ffprobe | Transcode, trim, retime, silence detection, contact sheets, checking stems |
| whisper.cpp (`scripts/transcribe.mjs`) | Word-level timings of the voice (model `small`, language `tl` for Taglish) |
| Python 3 + numpy + pillow | `scripts/conex-sfx.py` synthesised pops and whooshes; `brand_palette.py` brand colours |
| Remotion Studio (`npm run dev`) | Scrubbing and live preview |
| CapCut | Where the user finishes edits with our transparent layers and split stems |

All `@remotion/*` packages stay on exactly the same version. Install new ones with `@4.0.546`.

**Generation services (connected tools, they cost credits)**

| Service | Job |
|---|---|
| ElevenLabs | Voiceovers. The user generates the take and drops the mp3 in Downloads (the connector can't download). Voices used: Lucan Rook (energetic male), Mely Uneskee (Filipino female) |
| Higgsfield | Product/property photos to 9:16 video b-roll (`gemini_omni_flash_1_2`, image-to-video, 5 s) |
| Artlist / ElevenLabs sound | Music beds and sound effects when the packs in `public/` don't have one |
| Built-in image generation | Background plates and textures (e.g. `public/conex-day1/texture.png`) |

Confirm before any paid generation. Never retry a generation call blindly, because each retry is
charged.

**Skills**

| Skill | Use it for |
|---|---|
| `conex-ai` (this one) | Project map, brand theme, formats, workflow, stems, lean-work rules |
| `remotion-best-practices` | Official Remotion rules and docs router (installed from remotion-dev/skills) |
| `hyperframes`, `hyperframes-cli`, `hyperframes-registry`, `media-use` | Official HyperFrames skills (heygen-com/hyperframes): build, preview and render; ready-made blocks; music, SFX and voice tools |
| `reverse-any-video`, `remotion-to-hyperframes`, `style-sampling` | Copy a reference video's motion; port a Remotion reel; make a new episode in a proven style |
| `remotion-reel` | Talking-head editing: ingest, transcription, captions, measuring, verifying |
| `conex-product-reel` | Product reel with AI b-roll ("CXA 1"); `.agents` copy has the type-motion format |
| `video-master-prompt`, `ai-video-master-pack`, `brief-to-prompt-pack` | Writing prompts for AI video shots (Seedance, Kling, Veo, Omni) |
| `brand-concept-brief` | Turning a brand guide into ad concepts and a script |
| `ui-ux-pro-max`, `frontend-design` | Type pairing and layout taste for on-screen graphics |
| Visualize widget | Storyboards and theme cards shown to the user before building |


## Bundled modules (all skills in one)

Every skill this project uses is bundled inside this skill under `modules/<name>/`. When a task needs one, read `modules/<name>/SKILL.md` and follow it. Its own references and scripts sit next to it. Load only the module the task needs.

| Module | Use it for |
|---|---|
| [`conex-product-reel`](../modules/conex-product-reel/SKILL.md) | Build a CONEX AI Creatives style vertical product reel (1080x1920, 20-30 s) end to end - a talking-head main video with AI-generated product b-roll cu... |
| [`figma`](../modules/figma/SKILL.md) | Bring Figma into a HyperFrames video - rendered assets, brand tokens, components, storyboard frames as reconstructed motion (frames read as states, no... |
| [`hyperframes`](../modules/hyperframes/SKILL.md) | Read first to make, edit, animate or render any video with HyperFrames (HTML rendered to video), including launch films, explainers, music videos, cha... |
| [`hyperframes-cli`](../modules/hyperframes-cli/SKILL.md) | HyperFrames CLI - scaffold, check frames, edit timelines, preview, render, share and project history; read JSON and recover from failures. |
| [`hyperframes-registry`](../modules/hyperframes-registry/SKILL.md) | About 450 ready-made HyperFrames blocks and components installed as editable source - transitions, overlays, titles, kinetic type, captions, charts, m... |
| [`media-use`](../modules/media-use/SKILL.md) | Get or make any media for a HyperFrames video - music, sound effects, images, icons, logos, voiceover, avatar and generated video, transcripts, cutout... |
| [`remotion-best-practices`](../modules/remotion-best-practices/SKILL.md) | Router for all Remotion skills |
| [`remotion-reel`](../modules/remotion-reel/SKILL.md) | Edit vertical short-form reels (1080x1920 @ 30fps) end to end with Remotion, ffmpeg and whisper.cpp. Transcode and transcribe the take, measure its cu... |
| [`remotion-to-hyperframes`](../modules/remotion-to-hyperframes/SKILL.md) | Bring existing video code or footage into HyperFrames and verify it frame by frame against the original - Remotion first, also Motion Canvas, Lottie, ... |
| [`reverse-any-video`](../modules/reverse-any-video/SKILL.md) | Rebuild any video file as an editable HyperFrames project - motion graphics, talking heads, live action or AI-generated footage - checked against the ... |
| [`slideshow`](../modules/slideshow/SKILL.md) | Build a HyperFrames slideshow to present live - slides, fragment reveals, branching hotspots and presenter mode with speaker notes, served by `hyperfr... |
| [`style-sampling`](../modules/style-sampling/SKILL.md) | Make a new episode in a proven video style - Collage Explainer, Finance Explainer, Animated Science Explainer, 3D Brand Explainer, 3D True Crime - on ... |
| [`figma-use`](../modules/figma-use/SKILL.md) | Figma official: base Plugin API rules for `use_figma` (needed by figma-use-motion) |
| [`figma-use-motion`](../modules/figma-use-motion/SKILL.md) | Figma official: animate nodes inside a Figma file (keyframes, easing, text animation, 3D), export video |
| [`figma-implement-motion`](../modules/figma-implement-motion/SKILL.md) | Figma official: turn Figma motion into production code |
| [`motion-graphics-pack`](../modules/motion-graphics-pack/README.md) | Charlie Hills, MIT: 14 skills - 16 premium motion effects, launch / Apple-style films, animated charts, milestone reveal, 3D titles, Vox explainer, reel export, reference-to-motion |

Glow split (added 2026-12-04): `assets/glow.tsx` primitives + `scripts/unmult.sh` (ffmpeg only). See `delivery.md`.

### Third-party modules added 2026-12-08

Five MIT modules (Lottie, choreography, explainer styles, web/3D libraries). The full index, entry
points and what is installed are in `modules/README.md`. Installed for them, by `setup.ps1`:
`@remotion/lottie` + `lottie-web` in the project (pinned to the Remotion version), the
`animation-skills-pack/kit` packages and GSAP, and the `text-to-lottie` player packages, the last two
in runnable copies at `~/.conex-ai/tools/` (kept off the exFAT project drive, see `modules/README.md`). Not installed: the kit's local voice (about 1 GB).
