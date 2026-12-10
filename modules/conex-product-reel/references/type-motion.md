# Premium type-motion reels (voiceover + headline pops, no captions)

The second format this skill builds. There is no talking head: an AI voiceover drives the cut,
property or product footage fills the frame, and big headline words pop in at the top of the frame
exactly on the voice's syllables. First used for a real-estate client (project path in the skill's
`references/clients.local.md` when present; kit copy `assets/src/TypeMotionReel.tsx`).

Style reference: the "Drawing -> Opus" showcase reel. One idea per beat, one accent colour, every
word arrives with blur and a spring, numbers count, logos resolve out of a pulse.

## Workflow

1. **Storyboard first, in words.** One row per beat: voice line, shot, which word is the hero
   (big or gold), any counter or chip. Get a yes before generating anything.
2. **Voiceover.** ElevenLabs, a Filipino voice the client picked (the first reel used Mely Uneskee,
   `eleven_v4`, `[fast-paced, energetic]` tag, no pauses in the text). The connector cannot
   download - ask the user to save the take into Downloads.
3. **Measure the voice, twice.**
   - `node scripts/transcribe.mjs vo.mp3 vo.words.json small tl` for word starts.
   - `ffmpeg -af silencedetect=n=-35dB:d=0.18` for the pauses: **cut shots inside the pauses**.
   - An RMS-dip scan (10 ms windows, local minima below -30 dB) to correct whisper where it drifts
     late inside long phrases (it put "kusina" 0.5 s late). Trust the dips over whisper.
4. **Footage.** Client photos -> Higgsfield `gemini_omni_flash_1_2`, `image-to-video`, 9:16,
   1080p, 5 s, about 16 credits each. Prompt: "Keep the X exactly as in the photo: <list every
   visible detail>. Extend the frame naturally... <one camera move>. No people, no text, no new
   objects." Pass the original photo as `start_image`; the model extends 3:4 to 9:16 itself.
   Higgsfield `outpaint_image` false-flags plain house photos as nsfw - skip it.
   Pick creative moves per shot: low push-in to the door (hook), glide through the room, slide out
   from behind a door frame (reveal), crane up from the grass (CTA), drone pull-back (scale).
5. **Brand tokens from the logo file**, not guesses: sample the logo's ink with Pillow
   (for example navy `#0D1E4D`), add one gold accent. Cut the logo out of its alpha channel.
6. **Build** from `assets/src/TypeMotionReel.tsx` (below), then still-check and render.

## Motion system (all in the kit file)

| Piece | What it does |
| --- | --- |
| `at(s)` / `F(s)` | Voice seconds -> frame. `at` pops 2 frames early so the word lands *with* the syllable, not after it. |
| `Word` | Per word (small) or per letter, 1.1-frame stagger (big): opacity 0->1 in 6 f, blur 16->0 in 8 f, rise 26/70 px on a spring (damping 16, stiffness 170), scale 0.86->1. Exit: blur and lift out over 6 f before the cut. |
| `Line` kinds | `small` 54 px 600, `big` 118 px 800 uppercase, `gold` 104 px on a gold gradient bar that swipes left-to-right 3 f before the word. |
| `Block` | Stacked lines at the top (paddingTop 210), under a small logo. Words stay in the top third; the picture owns the rest. |
| `Grade` | White veil top 0-46% so navy type reads on any shot, soft navy vignette. |
| `Shot` | 9-frame overlap: incoming shot scales 1.14->1 and de-blurs 18->0, plus a slow 1.0->1.07 push for the whole shot. |
| `Counter` | Navy pill, number counts 0 -> target in 26 f with ease-out, tabular figures. |
| `EndCard` | Gold dot springs in, three gold rings burst out, the dot collapses as the logo blurs in, then tagline and gold CTA pill. |

Sound: airy whoosh 4 f before each cut, pop on each gold word, click on the counter, riser into
the end card, cine impact on the logo, ding on the CTA pill. Voice at 1.0, effects 0.25-0.4.

## Rules

- Words only at the top, no subtitles at the bottom. Never more than four lines in a block.
- One hero word per beat; the gold bar is for the promise words (ESPASYO, KUSINA, FREE SITE VISIT).
- Shots change only inside a measured pause, never mid-word.
- Every number on screen must come from the client; say "Mahigit libo" only if they confirm it.
- Verify with stills at every block (`npx remotion still --frame=N --scale=0.4`) before the full
  render, and say that stills are not the same as watching it play.
