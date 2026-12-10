# Motion-graphics workflow (overlays, animated layers, Figma motion)

Use for any premium overlay or motion-graphics job: a new reel's graphics layer, a redo of an
existing overlay, or motion designed in Figma. Runs alongside `intake.md`. Skip any question the
user's message or files already answer. Ask in **one message**, Taglish is fine, with a default on
each question so "ok" works. At most two rounds.

## Stage 0 - Read what's there (no questions yet)

- `grep` the project folder, `theme.ts`, the voiceover/transcript and any reference files the user
  dropped. Note what is already answered.
- If the project exists, take one contact sheet of the current render to see what we're improving.

## Stage 1-2 - Intake (one message, from `intake.md`)

Use the single merged intake in `intake.md` (Round 1, including the **M** rows, then Round 2 only
for what's still open). Don't ask a separate motion question list. For a motion redo on an
existing project, ask only the open rows: usually 7-10 and 12.

**Gate 1:** the 5-line brief from `intake.md`, saved to `STATE.md`. Wait for "yes".

## Stage 3 - Pick the motion source

| Need | Load |
|---|---|
| A look copied from a reference video or reel | `modules/motion-graphics-pack/skills/reference-to-motion` |
| Premium effects per beat (UI cards, glows, reveals, kinetic type) | `modules/motion-graphics-pack/skills/motion-effects` (+ `references/effects.md`) |
| A rough idea that needs a precise per-scene brief | `modules/motion-graphics-pack/skills/motion-brief-writer` |
| Counters, milestone numbers | `.../milestone-reveal`, `.../animated-chart` |
| Product launch / Apple-style piece | `.../launch-video`, `.../apple-launch-film` |
| 3D title / neon open | `.../title-sequence-3d` |
| Ready-made blocks (transitions, overlays, kinetic type) | `modules/hyperframes-registry` |
| Motion designed in Figma | `modules/figma-use` + `modules/figma-use-motion` (animate in Figma) then `modules/figma` / `modules/figma-implement-motion` (bring into code) |

House rules beat pack rules: brand colours from `theme.ts` only, 1080x1920 safe zones, transparent
layer. Ignore the pack's own brand-intake step when `theme.ts` exists.

## Stage 4 - Storyboard against the voice

1. Transcribe or read the existing word timings (whisper JSON). Never guess timings.
2. One table: `time | spoken words | graphic | motion move | transition out | sfx`.
   Every beat from Stage 1 #5 gets a row; one signature move per reel is marked.
3. Mark which elements glow (these go to the glow pass).

**Gate 2:** show the storyboard table. Wait for "go" or changes.

## Stage 5 - Build

- Remotion for overlays timed to a talking head; HyperFrames for UI-card / registry-heavy pieces.
- Each composition takes a `layer` prop: `full` (preview), `solid` (no glow, transparent) and
  `glow` (glow elements only, on pure black).
- Typecheck (`npx tsc --noEmit -p .`), then one contact sheet at the beat times. Fix what the
  sheet shows before rendering.

## Stage 6 - Review render

- Render a fast low-res full-mix preview only. Send it with SendUserFile.
- **Gate 3:** ask for notes. Revisions are cheap here; after final renders they are not.

## Stage 7 - Final delivery (see `delivery.md`)

- `overlay_solid.mov` (ProRes 4444 alpha), `overlay_glow_screen.mp4` (glow on black, set to
  **Screen** in CapCut), `overlay_glow_alpha.mov` (unmultiplied glow, for editors without blend modes),
  picture-only `.mp4`, `vo.wav`, `sfx.wav`, `music.wav`, full-mix preview.
- Check: `ffprobe` shows `yuva*` on the .mov files, stems match the video length.
- Short reply: what was delivered, the CapCut steps (overlay track, Blend, Screen for the glow
  layer), and what couldn't be checked (real-time feel).
