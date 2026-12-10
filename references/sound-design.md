# Sound design: natural SFX, sources, timing

Load when placing sound effects on any reel or overlay. All SFX still go on the `sfx` bus as one
`SFX` list (frame, file, volume) - see `delivery.md`.

## 1. Where sounds come from (in this order)

1. **Our packs first** (no licence questions): `modules/conex-product-reel/assets/sfx/` (creator pack:
   airy/crispy woosh, clicks, pop, camera flash, cine impact, hardcore hit, correct; plus whoosh,
   whoosh_fast, pop, tick, riser, shimmer, impact, glitch) and each project's `public/<project>/sfx/`.
2. **Synthesise** simple pops, ticks and whooshes with `scripts/conex-sfx.py` (numpy) when a pack
   sound doesn't fit. Fine for UI sounds, weak for natural/real-world sounds.
3. **Free libraries** for natural / real-world sounds. The user downloads; we never scrape.

| Library | Good for | Client (paid) work? |
|---|---|---|
| Pixabay sound effects | All-round, quick | Yes, no credit |
| Zapsplat | Foley: paper, cloth, clicks, keys, cars, real rooms (160k+) | Yes, no credit (free tier ~10/day) |
| FreeSFX | Themed packs | Yes, no credit |
| 99Sounds | Cinematic hits, textures, risers | Yes, royalty-free |
| Freesound | Most natural field recordings, ambience | **Per file**: CC0 = yes; CC-BY = yes with credit; NC = **no** |
| BBC Sound Effects | Nature recordings | **No** (education/research only) |
| ElevenLabs sound effects (connector) | A specific sound from a text prompt | Yes, uses credits: ask first |

**Licence rule:** record source + licence of every downloaded file in
`public/<project>/sfx/CREDITS.md` (`file | site | licence | link`). Unknown licence = don't use.

## 2. What makes it sound natural

- **Layer, don't stack one file.** A transition = air (whoosh) + a soft tonal sweep + a small
  transient at the end. A pop = click (attack) + low thump (body). 2-3 layers, each quieter.
- **Lead the picture.** Whooshes start 2-4 frames *before* the motion; hits land on the exact frame
  the element settles (the spring's first peak), never after.
- **Never repeat exactly.** Same sound used again: pitch ±1-2 semitones (`playbackRate` 0.89-1.12)
  and volume ±2 dB. Alternate between 2-3 variants of a sound.
- **Match the size.** Small chip = small click (vol 0.2-0.35). Hero logo / hook = full hit (0.5-0.7).
  The biggest sound of the reel goes on the hook or the signature move only.
- **Leave space.** Sound the beats, not every movement. At most ~1 SFX per 0.6 s; skip sounds under
  dense speech. Silence before the CTA makes the CTA hit land.
- **Room tone.** Under a dry voice or a synth-heavy mix, a quiet ambience bed (-35 to -30 dB) from a
  natural recording makes everything feel real.
- **Mix under the voice.** SFX peaks stay ~6 dB below the voice; duck music, not SFX, on hits.
- **Fade tails.** Cut long tails with a 3-6 frame fade so sounds don't smear into the next beat.

## 3. Recipes (per beat)

| Beat | Layers | Timing | Vol |
|---|---|---|---|
| Hook hit | cine impact + short riser into it | riser ends on frame 0-3 of the hook text | 0.6 |
| Text slide / wipe | airy woosh (+ crispy woosh if fast) | start 3 f before motion | 0.3-0.45 |
| Card / chip pop | click + soft pop (pitch varied) | on the spring's first peak | 0.25-0.4 |
| Number counting | tick per step, accelerating, then a small pop on the final number | each step | 0.15-0.25 |
| Logo reveal | riser -> impact + shimmer tail | impact on full reveal | 0.5-0.6 |
| Camera / screen-recording move | soft whoosh only, no hit | covers the move | 0.2-0.3 |
| Glitch / pixel transition | glitch, short | on the cut | 0.3 |
| CTA end card | 6-10 f of near-silence, then pop + "correct" ding | ding on the button settle | 0.4 |
| Real-world b-roll (car, door, pour, spray) | matching natural foley from a free library | sync to the action | 0.3-0.5 |

## 4. Check before render

- Contact-sheet frames vs the `SFX` list: every hit sits on a settle frame.
- `sfx.wav` alone sounds clean (no clipping: peak < -1 dBFS), and no identical sound twice in a row.
- `CREDITS.md` lists every downloaded file.

## 5. Learn more (for the user)

Free: "Sound Design for Filmmaking" (Cursa, ~26 min). Best fit, paid: "Sound Design for Motion
Graphics" (LinkedIn Learning, free trial month).
