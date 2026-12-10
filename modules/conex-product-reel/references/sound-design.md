# Sound design

## Voice

If the main video has music baked in, mute it and use the clean voice from the raw footage, placed
line by line where `measure_audio.py align` says each line sits. Split the voice at the showcase
cut and resume it after the gap. Voice gain about 1.1.

## Music

One 30 s instrumental at exactly 120 BPM, generated (ElevenLabs Music v2.5 on Higgsfield, about
4.4 credits). Check it with `measure_audio.py beats`, then trim the start so a beat falls on the
showcase cut (in the reference: trim 3 frames, beats then land on 12, 27, ... 402).

Volume over time: 0.2 under speech, 0.6 through the showcase, back to 0.22 for the CTA, 0.45 in the
outro, fading over the last 24 frames. Ramp over 6-14 frames; never jump.

## Effects (assets/sfx)

| Sound | Where |
| --- | --- |
| `glitch` | Each of the main video's own title reveals |
| `whoosh_fast` | Into the plain photo; into the phone scene; out of the showcase |
| `riser` then `impact` + `shimmer` | Into the scan-line reveal; into the showcase; into the outro |
| `whoosh` | Into the three looks; into each brand, 10 frames before its beat |
| `pop` | Each cut between looks; the second shot of each brand; the CTA button |
| `impact` | The "A WHOLE NEW LOOK." pulse; the first beat of each brand |
| `tick` | Each of the four chips |
| `shimmer` | After the last chip; on "today!" |

Keep impacts around 0.45-0.5 and check the render for clipped samples; stacked impacts plus music
clipped at 0.7.

## The creator's own transition sounds (assets/sfx/creator)

The approved `CXA 1` has the creator's own sounds laid over the delivered mix. Matching their sound
library against the difference between the two mixes identified each one. Build these in from the
start; they are the style, and the creator confirmed they are all **transition sounds**.

| File | Starts at (final timeline) | Transition it marks |
| --- | --- | --- |
| `camera_flash.mp3` | frame 0 | The opening image. Use only its first flash; the file is 7 s long. |
| `buttonclick.mp3` | frame 92 | Studio b-roll back to the talent (cut at 102) |
| `buttonclick.mp3` | frame 138 | Talent into the three looks (b-roll in at 143) |
| `correct_2.mp3` | frame 257 | Into the phone scene (in at 266) |
| `crispy_woosh.mp3` | frame 365 | The long pull-in to the showcase (cut at 402); 2 s, so it starts 37 frames early |
| `airy_woosh.mp3` | frame 458 | Product 1 to product 2 (cut at 477) |
| `pop3.mp3` | frame 536 | Product 2 to product 3 (cut at 552) |
| `cine_impact_2.mp3` | frame 584 | The product 3 logo card (cut at 582), ringing out through the pull-out to the CTA |
| `click_2.mp3` + `hardcore_hit.mp3` | frames 669-672 | The ray burst into the outro |

How to place them on a new reel:

- **One sound per transition.** Whooshes for moves into and between b-roll, a click or pop for
  quick cuts, a cinematic impact on the final reveal before returning to the talent, a hit on the
  outro, the camera flash on the opening image.
- **Start early so the sound peaks on the cut.** A short click starts 5-10 frames before; a whoosh
  about 20; the 2 s crispy whoosh about 37.
- **Mix them louder than the generated set.** In the reference they sat at about -12 dB against a
  -19 dB mix, and the showcase exit and outro were louder still.
- Use these in place of the generated `whoosh`, `pop` and `impact` on transitions. The generated
  `glitch`, `tick`, `shimmer` and `riser` still cover title reveals, the four chips and build-ups.

The creator's full library is at `D:\mats for capcut effects\Sound Effects` (Wooshes, click, glitch,
Risers, outro). Reach into it when a reel needs a sound this set lacks.
