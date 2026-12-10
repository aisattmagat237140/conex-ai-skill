---
name: conex-product-reel
description: Build a CONEX AI Creatives style vertical product reel (1080x1920, 20-30 s) end to end - a talking-head main video with AI-generated product b-roll cut in on the speaker's words, word-pop captions, lime HUD effects, a beat-synced "more of our work" brand showcase, a generated music bed and layered sound design, plus transparent overlay layers exported for further editing in CapCut. Use this whenever the user wants a "before and after" or "from this to this" product reel, wants product photos turned into commercial shots and cut into a talent video, asks for b-roll, captions, music or sound effects on a CONEX reel, says "make it like CXA 1" or "same style as the product reel", or asks for the raw layers of such a reel - even if they only drop a talking-head video and product photos without naming the style.
---

# CONEX product reel

This is the recipe behind the approved reference `CXA 1` (27 s). The creator films a
talking head and supplies product photos; you turn the photos into commercial b-roll, cut it into
the main video on the speaker's words, and layer captions, effects, music and sound on top.

The reel works because of three things, in this order: **the b-roll lands on the word it
illustrates**, **the talent never flashes back mid-word**, and **every showcase cut sits on a
beat**. All three come from measuring, not guessing - so measure before building and verify after.

It runs on the `remotion-reel` project layout (Remotion + ffmpeg + whisper.cpp). Read that skill
for ingest, transcription and range-render verification; this skill adds the format on top.

## What the creator gives you

- A **main video**: the talking head. It may be a raw take, or an already-edited cut with its own
  titles and music baked in (as in the reference).
- **Product photos**, ideally cut-outs on transparent backgrounds.
- A **script or brief** with hook, body and CTA.
- Optionally **finished ads for other brands**, to mine for showcase b-roll.
- The **CONEX outro** clip.

If a piece is missing, say what you will substitute and carry on; do not stall.

## The structure

| Beat | Voice | Picture |
| --- | --- | --- |
| Hook | "May product photo ka? Ganito natin siya gagawing commercial!" | Talent, then the plain phone photo in a viewfinder ("Before"), a lime scan line turns it into the studio shot ("After") |
| Body 1 | "...product photo lang, pwede na nating gawing professional-looking AI video ad!" | Three looks of the same product: cinematic close-up, lifestyle, final promo, under "YOUR PRODUCT. / A WHOLE NEW LOOK." |
| Body 2 | "May marketing strategy, script, voiceover, at captions na." | The promo shot shrinks into a phone; four tick chips pop on the four words |
| Body 3 | "Ready na for your next campaign!" | Talent |
| Showcase | voice pauses, music lifts | Three brands, two product-only shots each, cut on the beat, under "MORE OF OUR WORK" |
| CTA | "Send us your product photo today!" | Talent, then the outro |

See `references/timeline.md` for the reference's exact frames and the rules for placing each cut.

## Pipeline

1. **Ingest and measure the main video.** Transcode to H.264 30 fps 1080x1920. Detect its cuts at
   a low threshold (`scene > 0.06`). Hand-time or transcribe the words. If the main video already
   has music baked in, find the clean voice in the raw footage and locate each spoken line inside
   the main video with `scripts/measure_audio.py align` - that gives a voice-only track you can mix
   under new music. Lines are usually shifted by different amounts because pauses were trimmed.

2. **Generate the product shots** (Higgsfield connector). Upload the cut-outs, then generate five
   9:16 stills with the cut-outs as references: plain phone photo, studio, close-up, lifestyle,
   final promo. Then animate the four commercial stills into 5 s clips. Prompts, models and costs
   are in `references/generation.md`. Always quote the cost before spending video credits.

3. **Cut the b-roll in on the words.** Start each b-roll block on the word it illustrates and end
   it **on one of the main video's own cuts**. Returning to the talent for the last few frames of a
   line reads as a glitch; the creator flagged exactly this and asked for the b-roll to "complete
   the word".

4. **Build the showcase.** Pick product-only moments from the other brands' ads (no talking
   people), two per brand. Crop or zoom so their burned-in captions fall outside the frame. Insert
   the showcase at a main-video cut, pause the voice for its length, and shift everything after it.
   Use the stronger transitions here only (lime wipe, whip-pan, lime circle, zoom out).

5. **Music and sound.** Generate a 30 s instrumental at exactly 120 BPM (a beat every 15 frames),
   confirm tempo and first beat with `measure_audio.py beats`, and trim its start so a beat lands
   on the showcase cut. Mix: voice on top, music low under speech, lifted for the showcase and
   outro. Put the creator's own transition sounds (`assets/sfx/creator/`) on every transition, and
   the generated set (`assets/sfx/`) on title reveals, chips and build-ups. Placement is in
   `references/sound-design.md`.

6. **Layer the effects.** Lime HUD corner brackets and a progress line over all b-roll (it matches
   the main video's own frame), glitch bars on each b-roll entry, ray bursts on the big reveals, a
   lime edge pulse on every showcase beat, and an outlined brand-name marquee.

7. **Verify.** Range-render and read a contact sheet across every cut. Check the two things that
   went wrong before: a talent flash at the end of a b-roll block, and a clip that changes shot
   inside its slot. Measure the mix: no clipped samples, voice clearly above music.

8. **Deliver.** The finished mp4, plus the raw layers in one folder when asked (see below).

## The kit

Working source from the reference project is in `assets/src/`. Copy it into
`src/<project>/` and adapt it rather than rewriting:

| File | What it holds |
| --- | --- |
| `fx.tsx` | `Layer` (enter/exit transitions: fade, scan, wipe, whipL/R/U, iris, zoom, flash), `Clip`, `Still`, `Particles`, `Sweep`, `Sparkle`, `useShake` |
| `ProductExplainer.tsx` | Theme constants, `Pop`, `Line`, `Burst`, `Header`, `Captions` (word chunks with frames), `Backdrop` |
| `ProductCommercial.tsx` | The product scenes: `PlainView`, the four shots, `LookLabel`, `Big`, `Package` (phone + tick chips) |
| `MainWithProduct.tsx` | The full reel as layers: `BaseLayer`, `BrollLayer`, `FxLayer`, `TitlesLayer`, `CaptionsLayer`, `AudioMix` |

Theme: lime `#CAFD2D`, grey `#7B7B7B`, ink `#10140A`, Poppins 800. Captions are one line of white
word-pops with key words in lime, at y 1530, clear of the main video's lower thirds.

## Transitions: how much

The creator asked for fewer transitions in the product section and a "very cool" one for the
showcase. Hold that line: inside the product story use clean cuts and 6-8 frame fades, and keep the
one lime scan line because it *is* the before-to-after idea. Save wipes, whips and circles for the
showcase, where the music lifts.

## Raw layers for the creator's own edit

The creator finishes in CapCut and adds their own sounds, so export the reel as stackable layers at
the same length and frame rate, into `out/raw-<name>/`:

```
00_main_video_original.mp4          untouched
01_main_video_on_timeline_silent.mp4  main video on the final timeline, black during the showcase
02_broll_overlay_alpha.mov          ProRes 4444 with alpha
03_effects_overlay_alpha.mov
04_titles_overlay_alpha.mov
05_captions_overlay_alpha.mov
06_final_combined.mp4
audio/   full_mix.wav, music, clean voice, sound-effects/
broll-clips/   every generated clip, still and cut-out
```

Render the alpha layers with
`--codec=prores --prores-profile=4444 --pixel-format=yuva444p10le --image-format=png`.
Keep audio out of the video layers so voice, music and effects can be remixed separately.

## Traps that cost a re-render

- **Splitting the main video.** Two `OffthreadVideo` elements on the same file can deadlock the
  decoder. Split the file with ffmpeg at the cut and use the two halves.
- **Generated clips open dark or wide.** Sample the first second and trim it with `trimBefore`.
- **A source shot shorter than its slot.** Check each showcase clip's last frame; slow the shot
  down rather than letting the next shot leak in.
- **ffmpeg `-t` placement.** Before `-i` it limits the input; after, the output. With `setpts`
  slow-downs it must go before.
- **Captions after an inserted gap.** Anything timed against the original voice needs shifting by
  the gap length; gate it so early captions do not replay.
- **Other brands' captions.** Crop them out; never stack your captions under theirs.

## Reporting back

Say plainly what was checked and how. Still frames and measured levels are not the same as
watching and listening, so say which you did. List every judgment call (wording you added, shots
you slowed, what you trimmed) and every credit spent.
