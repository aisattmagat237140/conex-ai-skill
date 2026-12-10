# Smooth letter and word motion

What makes type motion feel expensive, and the tools installed for it. These packages are pinned
to the Remotion version (4.0.546). Keep every `@remotion/*` version identical, or the render
breaks.

| Package | Use it for |
|---|---|
| `remotion` `spring()` | Physical settles instead of fixed-length tweens |
| `@remotion/motion-blur` | `<CameraMotionBlur>` real motion blur on fast moves; `<Trail>` for echo smears |
| `@remotion/layout-utils` | `fitText` / `measureText`: size a word to the frame instead of guessing, so long words never clip |
| `@remotion/paths` | `evolvePath`, `interpolatePath`: strokes that draw on, shapes that morph (underlines, logo marks) |
| `@remotion/transitions` | `<TransitionSeries>` with wipe, slide, fade, clockWipe between scenes |
| `@remotion/animation-utils` | `makeTransform` / `interpolateStyles` for clean combined transforms |

## The ten rules (from past reels and standard motion-design practice)

1. **Ease every move.** Nothing moves linearly except a constant camera drift. Entrances use
   ease-out (fast start, long settle) and exits use ease-in.
2. **Overlap, never queue.** Each letter starts 0.5-2 frames after the one before (the
   archetype's `stagger`), so a word reads as one wave and not as a typewriter.
3. **Two properties, slightly offset.** Opacity finishes in the first 35% of the move, and
   position, scale and blur settle over the rest. That's why `Scatter` reads as smooth.
4. **Blur sells speed.** A letter that sharpens out of 8-16 px of blur hides the first frames of
   the move. For real streaks on big moves (more than about 200 px in a few frames), wrap the
   element in `<CameraMotionBlur shutterAngle={180} samples={6-10}>`. Samples multiply render
   time, so use it on the hero moment only.
5. **Springs for anything that lands.** `spring({ frame: f - delay, fps, config: { damping, stiffness, mass } })`.
   Energetic: damping 12-14, stiffness 160. Premium: damping 26+, so it doesn't overshoot.
   Playful: damping 8. Read `durationInFrames` back with `measureSpring` if a cue depends on it.
6. **Animate transform and opacity.** Avoid animating `width`, `top` or `font-size`, because they
   reflow and jitter. Grow a row's `height` only through `Line`, which eases it.
7. **Sub-frame cues.** Use `fr(seconds) - LEAD` and let `interpolate` work with fractional
   frames. Never round a stagger to whole frames.
8. **Fit, don't guess.** Size hero words with `fitText({ text, withinWidth, fontFamily, fontWeight })`
   and cap the result at the archetype's max, so a long Filipino word never clips.
9. **Exits are half as long as entrances** and quieter: blur, a 6% shrink and a fade. The next
   scene can start during the exit (2-3 frames of overlap).
10. **Hold long enough to read.** Each beat stays fully settled for at least the archetype's
    `hold`. If the voice is too fast for that, show fewer words, not faster ones.

## Render cost

`CameraMotionBlur` with 8 samples renders that layer 8 times. Wrap only the hero element, not
the whole scene. Check one still at the fastest frame of the move, and don't render full drafts
to judge blur.
