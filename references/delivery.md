# Delivery: transparent layer and separated stems

## Always a transparent background (permanent rule)

Every motion-graphics layer is built and delivered on a **transparent background**. Don't ask.
Always do it.
- The graphics component draws no background (`<AbsoluteFill>` with no fill). Any background
  plate, gradient or footage lives in a separate `...Preview` / full-mix composition.
- Always render the layer as ProRes 4444 with alpha:
  `--codec=prores --prores-profile=4444 --pixel-format=yuva444p10le --image-format=png`.
  In HyperFrames, render with its transparent/alpha output option (see `hyperframes-cli`).
- Check it with `ffprobe`: `pix_fmt` must start with `yuva`.
- This sits alongside the separated stems: deliver the transparent `.mov`, a picture-only video,
  separate vo/sfx/music audio files, and the full-mix preview.


## Glow split (whenever the overlay has glows, light sweeps or bloom)

Alpha blending dulls glows (soft half-transparent pixels can't add light). So glows ship as their
own pass. Build with `assets/glow.tsx` (copy into `src/<project>/`): the composition takes
`layer?: "full" | "solid" | "glow"`, wraps everything in `<LayerRoot layer={layer}>`, glowing text and
shapes in `<Glow color={theme.accent}>`, pure light in `<LightOnly>`, opaque cards in `<SolidOnly>`.

| File | Props | Render | Use in CapCut |
|---|---|---|---|
| `<project>-overlay.mov` | `{"layer":"solid","audio":"none"}` | ProRes 4444 alpha (flags above) | Overlay track, Normal |
| `<project>-glow-screen.mp4` | `{"layer":"glow","audio":"none"}` | `--muted`, default h264 | Overlay track above it, **Blend -> Screen** |
| `<project>-glow-alpha.mov` | from the file above | `bash .claude/skills/conex-ai/scripts/unmult.sh <glow-screen.mp4> <glow-alpha.mov>` | Only for editors without blend modes |
| `<project>-full.mp4` | `{"layer":"full"}` | as usual | preview / approval |

Screen gives the exact designed glow. Unmult (tested 2026-12-04) matches Screen in the soft falloff
and is slightly dimmer in the bright core, so it's the fallback, not the default. Never unmult the
solid layer: white text and logos would turn see-through. Check: `.mov` files show `yuva*`.

```bash
C="npx remotion render src/index.ts <CompId>"; O=out/<project>
$C $O/<project>-overlay.mov --props='{"layer":"solid","audio":"none"}' --codec=prores --prores-profile=4444 --pixel-format=yuva444p10le --image-format=png --log=error && \
$C $O/<project>-glow-screen.mp4 --props='{"layer":"glow","audio":"none"}' --muted --log=error && \
bash .claude/skills/conex-ai/scripts/unmult.sh $O/<project>-glow-screen.mp4 $O/<project>-glow-alpha.mov
```

## Always deliver separated stems (permanent rule)

Every reel is delivered with its audio and picture **split**, so the editor can rebalance or
replace any part in CapCut. Don't ask about this. Always do it, on top of the full mix.

Deliverables in `out/<project>/`:

| File | Contents |
|---|---|
| `<project>-full.mp4` | Everything mixed (the preview / approval copy) |
| `<project>-video.mp4` | Picture only, **no audio track** (`--muted`) |
| `<project>-overlay.mov` | Transparent text/graphics layer, ProRes 4444, when the reel has one |
| `<project>-vo.wav` | Voiceover only |
| `<project>-sfx.wav` | Transition whooshes, pops, risers, hits only |
| `<project>-music.wav` | Music bed only (skip if there is no music) |

All stems run the full composition length from frame 0, so they line up when stacked.

**How to build for it.** Every composition takes an `audio` prop, and every `<Audio>` is tagged
with one bus:

```tsx
type Bus = "vo" | "sfx" | "music";
export const Reel: React.FC<{ audio?: "all" | Bus | "none" }> = ({ audio = "all" }) => {
  const on = (b: Bus) => audio === "all" || audio === b;
  return (
    <AbsoluteFill>
      {on("vo") && <Audio src={staticFile("<project>/vo.mp3")} />}
      {on("music") && <Audio src={staticFile("<project>/music.mp3")} volume={0.18} />}
      {on("sfx") && SFX.map((s) => <Sequence key={s.at} from={s.at}><Audio src={staticFile(s.src)} volume={s.vol} /></Sequence>)}
      {/* picture ... */}
    </AbsoluteFill>
  );
};
```

Keep every sound effect in one `SFX` list (frame, file, volume), not scattered through the
scenes. Music ducking under the voice is applied inside the music bus, so the mixed and split
versions match.

**Render (one chained command):**

```bash
C="npx remotion render src/index.ts <CompId>"; O=out/<project>; mkdir -p $O
$C $O/<project>-full.mp4 --log=error && \
$C $O/<project>-video.mp4 --muted --log=error && \
$C $O/<project>-vo.wav --codec=wav --props='{"audio":"vo"}' --log=error && \
$C $O/<project>-sfx.wav --codec=wav --props='{"audio":"sfx"}' --log=error && \
$C $O/<project>-music.wav --codec=wav --props='{"audio":"music"}' --log=error
```

`--codec=wav` renders audio only (no frames), so the stems are fast. Check with `ffprobe` that
`-video.mp4` has no audio stream and that each wav's duration equals the video's.
