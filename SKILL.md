---
name: conex-ai
description: CONEX AI Creatives video studio (Remotion + HyperFrames, vertical 1080x1920 reels for client brands). Use first for any reel, motion graphic, overlay, voiceover cut, brand theme, render or revision in this repo. Holds the permanent rules (brand colours only, transparent layer, separated audio stems, lean fast work) and routes to on-demand references and bundled skill modules. The single all-in-one CONEX skill: also covers product reels ("make it like CXA 1"), talking-head reel edits, HyperFrames, Figma motion, sound design, demo logins for apps, and setting up CONEX AI on a new PC ("set up conex ai on this pc").
---

# CONEX AI

Vertical reels (1080x1920, 30 fps) built in code, cut to a measured voice, rendered to `out/`.
The user directs in Taglish and judges by watching. **This file is the core. Load a reference
only when the task needs it.**

## This skill is public (read before editing any file in it)

This folder is uploaded to a public GitHub repo automatically after every turn, and copied to other
people's PCs. **Never write a client, brand or product name, client contact details, footage folder
paths or clip ranges into any file here.** Put those in `references/clients.local.md` (this PC only,
never uploaded) and refer to it from the shared file ("see `clients.local.md`"). If the upload is
blocked, `.push-blocked.txt` in this folder says which word caused it: move that text to
`clients.local.md`, and add new client names to `.private-words`.

## New PC? (check first, every session)

If this skill folder has no `.installed` file, this PC isn't set up yet. Tell the user in one line,
then (with their OK, it installs software) run
`powershell -ExecutionPolicy Bypass -File <this skill>/scripts/bootstrap.ps1` (`-Check` first to show
what's missing). It installs this skill globally, clones the project (private repo: user runs
`gh auth login` first), runs the project's `setup.ps1`, and writes `.installed`. Everything else
(product reel, remotion-reel, demo-logins, HyperFrames, Figma ...) is a module inside this skill:
nothing else to install. If whisper fails with `C0E90002`, Smart App Control blocks it: never change
that setting; offer ElevenLabs transcription instead.

**On a Mac** run `bash <this skill>/scripts/bootstrap.sh` instead (`--check` first). It does the same
with Homebrew: tools, Chrome, the project clone, packages, whisper and its models, then writes
`.installed`. Mac differences are in `references/setup.md` ("On a Mac").

## Permanent rules (always, without asking)

1. **Brand colours only.** Every colour comes from the client's own files, via `src/<project>/theme.ts`.
   Only shades of those hues; a new colour only when the user asks. Never reuse another client's colours.
2. **Transparent background.** Graphics layers have no background. Render them as ProRes 4444 with alpha
   (`--codec=prores --prores-profile=4444 --pixel-format=yuva444p10le --image-format=png`), and check that
   `pix_fmt` is `yuva*`.
3. **Separated stems.** Deliver the transparent `.mov`, a picture-only `.mp4` (`--muted`), `vo.wav`,
   `sfx.wav`, `music.wav` (`--codec=wav` with `--props='{"audio":"<bus>"}'`) and a full-mix preview. With glows: also the glow-screen .mp4 and glow-alpha .mov.
   Every `<Audio>` sits on a vo/sfx/music bus.
4. **Intake before building** for any new video: one message of questions, each with a default. The
   first thing to settle is the **voice**: do we have the asset, or generate it in ElevenLabs first (prompt house style: respelled loanwords, English number words, emotion tags only, slightly-sad-then-energetic arc; see `references/intake.md` "Voice branch")? Then a
   storyboard, then analysis of the voice, then a go-ahead, then build.
5. **Premium motion:** each beat morphs into the next, a beat every 0.6-1.2 s, eased or spring motion, blur
   as the glue, numbers that count, one accent colour.
6. **Lean and fast:** small reads (`grep`/`sed -n`), chained commands, one contact sheet, one final render,
   short replies. Find files from the user's path or `STATE.md` "Key files", one targeted search, then ask;
   never browse folders. Renders run quiet (`--log=error`) and in the background with no polling.
   Follow `references/speed.md`.

7. **Save point (`STATE.md`).** Every project keeps `src/<project>/STATE.md` (from
   `assets/STATE.template.md`). Update it at each gate: approved brief, storyboard, every feedback
   note, render paths, next step. Keep it under ~60 lines.
8. **Resume first.** On "continue / ituloy / balikan <project>", or after a context compaction, read
   that project's `STATE.md` before anything else and carry on from "Next step". Never re-ask what
   it answers.
9. **Glow split.** Glowing elements use the `GlowText` / `GlowBox` primitives with a `layer` prop
   (`full | solid | glow`) so glows deliver as their own pass (see `references/delivery.md`).

10. **Review page.** After every preview render, publish the frame.io-style review artifact
   (`references/review.md`) and open it for the user (no clicking): the user marks time ranges, writes notes, then sends revisions or approves
   with none. Read the notes from the artifact, log them in `STATE.md`, fix, re-publish the next
   version to the same link. Final delivery only after "Approve, no revisions".

11. **Preview in the side panel, with the path.** Every time a video is rendered (preview, revision
   or final), send the 1080p file with `SendUserFile` (`display: "render"`, `status: "normal"`) so it
   plays in the side panel, where the user can scrub and adjust the view. The caption gives the version
   and what changed. Then write the full absolute path in the reply as a clickable link. The user prefers
   this. Do it alongside the review page (rule 10), never instead of the real file.

## Load on demand

| When | Read |
|---|---|
| New project: questions, required elements, checklists | `references/intake.md` |
| Any overlay / motion-graphics job (intake questions, gates, pack + Figma routing, glow split) | `references/motion-workflow.md` |
| New brand: colours and motion theme | `references/brand-theme.md` (+ `scripts/brand_palette.py`, `assets/theme.template.ts`) |
| Matching the premium look | `references/reference-styles.md`, `references/motion-archetypes.md`, `references/smooth-motion.md` |
| Finding a past reel, folder layout, which format | `references/catalogue.md` |
| Full step-by-step loop and repo rules | `references/workflow.md` |
| Text-overlay house style and primitives | `references/overlay-style.md` |
| Testimonial / VO / talking-head reels: word-highlight captions, key-word pops, cutting clean takes (no dead air), services showcase, b-roll picking, keeping two clients' footage apart, captions on the user's own edit | `references/testimonial-captions.md` |
| Render and export commands, stems code | `references/delivery.md` |
| Review page after a render: publish, read notes, revision loop | `references/review.md` (+ `scripts/review_page.sh`, `assets/review/index.html`) |
| Sound effects: free natural sources + licences, layering and timing rules, per-beat recipes | `references/sound-design.md` |
| Faster renders and edits, same quality | `references/speed.md` |
| Tools, setup, software, list of bundled modules | `references/setup.md` |
| After Effects-style template graphics that render themselves (logo reveals, lower thirds, transitions, callouts, stat counters, glitch, end cards, light leaks, particles) | `modules/ae-pack/SKILL.md` (code in project `src/ae-pack/`, preview comp `AeShowcase`) |
| Premium motion-graphics patterns (16 effects, kinetic type, launch/Apple-style films, animated charts, 3D titles, reference-to-motion prompts) | `modules/motion-graphics-pack/README.md` then `modules/motion-graphics-pack/skills/<name>/SKILL.md` |
| Animating inside a Figma file (keyframes, easing, text animation, `use_figma` + `export_video`) | `modules/figma-use-motion/SKILL.md` + `modules/figma-use/SKILL.md`; if those folders are missing on this PC, use the same-named skills from Figma's official plugin (`figma-use-motion`, `figma-use`) |
| Turning Figma motion into code (Remotion/HyperFrames/GSAP) | `modules/figma-implement-motion/SKILL.md`, or the same-named skill from Figma's official plugin if the folder is missing (with `modules/figma/SKILL.md` for HyperFrames import) |
| Motion principles, timing and easing tables (LottieFiles) | `modules/lottie-motion-design/skills/motion-design/SKILL.md` |
| Generating a Lottie `.json` animation from SVG or a prompt (run the player from `~/.conex-ai/tools/text-to-lottie`; plays in a reel via `@remotion/lottie`, installed) | `modules/text-to-lottie/skills/text-to-lottie/SKILL.md` |
| Strict Remotion choreography rules and self-check by extracted frames | `modules/remotion-choreography/SKILL.md` |
| Explainer styles in HyperFrames + GSAP + Three.js (kurzgesagt, map-route, graph, low-poly, stick-figure, line art ...) | `modules/animation-skills-pack/skills/<name>/SKILL.md` (run from `~/.conex-ai/tools/animation-skills-pack`, where `kit/` is installed; local voice not installed, use ElevenLabs) |
| Web/3D libraries outside the reel pipeline (GSAP ScrollTrigger, Three.js, Rive, Lottie web, Spline, Blender-to-web ...) | `modules/design-skillstack/skills/<name>/SKILL.md` |
| Demo sign-in buttons / test accounts for an app (not video work) | `modules/demo-logins/SKILL.md` |
| Which modules exist, where each starts, what is installed | `modules/README.md` |
| A bundled skill (remotion-reel, conex-product-reel, hyperframes, media-use, remotion-best-practices, reverse-any-video, ...) | `modules/<name>/SKILL.md` |

Third-party modules (each has `SOURCE.txt`): our permanent rules above always win over theirs
(brand colours only, transparent layer, stems, review page). Never run their install/setup scripts
without the user's OK.

Engine: Remotion for talking heads and captions; HyperFrames for UI-card motion graphics and registry
blocks. Typecheck with `npx tsc --noEmit -p .` before any render.
