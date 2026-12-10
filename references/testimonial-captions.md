# Testimonial / VO / talking-head reels: word captions, key-word pops, b-roll, clean cuts

Start from the shared pieces in the project instead of starting over: `makeCaptions(WORDS, POPS, palette)`
(captions + pops for any brand) and `src/common/TalkReel.tsx` (pre-cut talking head + b-roll cutaways +
overlay children + outro, 8-frame fade).

Client-specific notes (which footage belongs to which client, brand palettes, outros and frames per client,
example reels, pop fonts) are in `clients.local.md` next to this file. It exists only on the main PC and is
not shared. **If it exists, read it before starting, and write new client-specific notes there, never here.**
Never mix two clients' footage or colours.

General rules that came out of client work:
- Briefs and footage can disagree. **The user's latest word wins**; when they send their own edit, its footage
  and spoken CTA show the brand: say which brand you used in the reply.
- If a take names the wrong business, cut those words (keep ranges in cut time, remap captions) and put the
  brief's CTA on a card instead. What is visible in the background can't change: say so.
- If the client lays their own frame on top in their editor, never burn it in; keep text inside the frame's
  clear area and check by compositing their frame PNG over `remotion still` frames.

## Transcribe + align (Windows)
- whisper.cpp is blocked by Smart App Control (`C0E90002`). Use Python faster-whisper `small`,
  `device="cpu", compute_type="int8"`. Without the CPU setting it fails on `cublas64_12.dll`.
- Feed a 16 kHz mono WAV as a numpy array (read it with `wave`). An mp4 fails on a PyAV error, and
  `soundfile` isn't installed.
- Tagalog ASR is poor, so always get the client script and align it to the ASR word timings with
  `difflib.SequenceMatcher` on lowercase a-z only. Interpolate any unmatched words. Write the result
  to `src/<proj>/<name>Words.ts` as `WORDS: {w,s,e}[]`.

## Captions (client-approved spec)
- Plain: no pop-in animation. The spoken word turns brand gold (`C.capGold` #E7B212); the rest are white.
- Font: Montserrat 900 caps, 66 px max, black stroke at size/6 (`paintOrder: stroke fill`), hard
  shadow down-right (`5px 7px 0 #000`).
- Position: centred on x, `top 1310` (about 68 % down). Safe box `left 150, width 780` keeps text clear
  of the TikTok right rail and the bottom name block.
- **Always lay out lines yourself** (`layoutChunk`): use 1 line, or 2 balanced lines, with
  `white-space: nowrap`. Use a per-character em-width estimate, and shrink the font size only if the
  widest line still doesn't fit. Never let the browser wrap: long words like NAKAPAGPA-DENTURE
  break at the hyphen and slide left.
- Chunking: at most 3 words or 17 characters, breaking on punctuation or gaps over 0.35 s. Merge any
  chunk shorter than 0.35 s into a neighbour, otherwise it flashes and looks like a glitch.
- A caption never overlaps a pop. It hides while a pop is on screen, and a chunk starts only after
  the previous pop ends.
- Before rendering, run an audit script over all chunks and flag: SHORT, POP-OVERLAP, LONGWORD, 2LINES.

## Key-word pops
- Pop font and gradient are per brand (`popFont` in the palette; see `clients.local.md`). Cinzel Decorative
  was rejected as "too elegant, can't read".
- **Never put `WebkitTextStroke` on gradient (background-clip) text**: the stroke draws every overlapping
  contour inside the letters ("overlapping lines"). Outline with four 2 px `drop-shadow`s (left, right,
  up, down) plus the hard shadow instead. Check one pop on a `remotion still` before the full render.
- Pops that would overlap (next pop starts before `start + 1.3 s`) must be merged or dropped.
- Spring scale 1.35 → 1 with a blur in, blur out over the last 6 frames. An italic subtitle types on below.
- `POPS` uses word-index ranges. Order matters: if the voiceover says "sobrang AFFORDABLE", pop only
  AFFORDABLE and let "sobrang" show as a caption first. Never put an earlier word in the subtitle.
- Space pops at least 1.3 s apart, about 1 per 2–3 s.

## B-roll
- Use only the client's own clinic. Check the logo and interiors on a labelled contact sheet; other
  clinics' footage sits in the same folders.
- "Happy" moments only: smiling, laughing, waving. No slates or clapperboards.
- The user may veto specific faces: drop them everywhere.
- Contact-sheet row order can mislabel clips. Confirm each pick with an exact `-ss` frame grab
  before trusting it.
- VO-only reels with no person underneath: overlap each clip about 12 frames into the next, otherwise
  the fade-out/fade-in shows grey between cuts.
- MATTCAM clips auto-rotate. VONCAM clips are sideways and need `transpose=2`.
- Long clips with large `startFrom`: render with `--timeout=180000 --concurrency=4`.

## Talking head: finding and cutting the takes
- Find which clips hold a script: transcribe every talking-head clip (segments only, `vad_filter=True`),
  write one txt per clip, then `grep` a rare word from the script. Long job: run it in the background.
- A director feeds each line, then the talent repeats it. So every line appears twice or more:
  **the last repeat is the talent's take**; the first is the off-camera prompt.
- Whisper segment times are too coarse to cut on. Get speech edges from RMS energy (10 ms hop):
  - line **start** = first frame above `noise floor + 12 dB` (drops breath and room tone = no dead air);
  - line **end** = last frame above `floor + 7 dB`, bridging gaps under 0.18 s, capped at +0.30 s
    (soft word endings are quiet: a +12 dB end clips them by 0.2-0.7 s);
  - pads: 0.03 s before, 0.04 s after; last line +0.40 s, then the outro fades in.
  - if the prompter speaks straight after a line, hard-cap that line's end.
- Target: 0.1-0.3 s between clear speech at each cut. Measure it after cutting and print the list.
- One ffmpeg `filter_complex`: per line `trim`/`atrim`, 15-30 ms audio fades, alternate a punch-in
  (`crop=iw*0.88:ih*0.88`) on odd lines to hide jump cuts, scale to 1080x1920, concat, `loudnorm`.
- After any re-cut, remap caption times through source time (old cut -> source -> new cut), and
  re-derive b-roll and card times from the word times. Verify against a fresh whisper pass
  (median difference should be under 0.05 s).
- Deliver the spoken wording, not the brief's ("Not next year" stayed, the brief said "Not January"): say so.

## Two cameras (MATTCAM + VONCAM) in one video
- Never deliver separate per-angle versions: **merge them**, alternating angle per spoken line.
- Sync VONCAM to MATTCAM by audio: 100 Hz log-energy envelopes, `np.correlate`, then refine on raw 16 kHz
  samples in 6-15 s windows (check 3 points; drift should be < 10 ms). VONCAM is 50 fps and sideways
  (`transpose=2`); make a rotated 1080 proxy and seek it per line (`from = line source start + lag - proxy start`).
- `TalkReel` takes `multi={ von, segs:[{at, cam, from}] }` and plays the talk file's audio once.
  Every piece is zoomed `scale(1.14)` from `50% 72%` so tripods, the other camera and ceiling CCTV stay out.
- A "no overlays" version on request = same comp with `clean` (picture + b-roll + sound, no captions/cards/outro).

## The user's own edit ("this is the updated content N")
- Copy to `public/<brand>/editN.mp4`, contact sheet every 30 frames, whisper with word timestamps, then align
  the **client script** to it with `difflib` (≈70-90 % matches; interpolate the rest). Drop script words they
  cut (check the ASR around each brand mention: e.g. the clinic's name was gone).
- Overlay comp = their video (or `TalkReel talk=editN.mp4`) + captions + cards + b-roll + outro. Their cut and
  audio stay untouched. If their edit is our older render plus extra shots, rebuild our part from the comp
  (frame-match by grey 108x192 diffs to find the offset) and play their file from where ours ends.

## Services showcase (list of services, no talking)
- 1.33 s per service (40 frames: ~10 in, ~22 full hold, 8 out). 0.7 s was "already cut" before reading.
- White (or cream) card, numbered badge, word-by-word rise, underline draw, progress dots, corner
  brackets, crossfaded b-roll matched to each service. Hook text card over the opening.
- Make 2.6 s 1080p proxies of each b-roll pick first (4K originals are slow).

## Interview questions
- Full-screen 4 s card (`SagQuestion.tsx`, CTA glass style) cut in with an ffmpeg concat filter:
  resample audio to 48 kHz, and use one `trim` / `atrim` pair per section.
- An overlay variant (`QuestionCard` at top 250) sits on the speaker while she talks.

## "This is my edit, just add the captions"
- Find the VO offset in their edit by cross-correlating 16 kHz audio against the original VO. Use
  numpy `correlate` and take the argmax / 16000.
- Composition: their video plus `<Sequence from={shift*FPS}>` overlay. Pass `video=false` and
  `audio="none"` to the overlay, `frame=false` unless they ask for the frame. No extra SFX or music.
- Note any title that lands on their outro card.

## Delivery and sending
- **Render from the project folder** (`cd "/e/new assets/conex ai" &&`): a background render started in E:\
  fails silently. **Check the file exists (`ls` + `ffprobe`) before giving a path.**
- **Always 1080x1920, never 4K. No phone copies**: do not make or keep `_small.mp4` files (user rule).
  Give the full file path of the one 1080p mp4. Check that the file exists before giving its path.
- "Captions only" means a ProRes 4444 alpha render with `video=false, frame=false, audio=none`. Check
  that `pix_fmt` is `yuva*`.
- No background music unless asked. SFX go in a separate `sfx.wav`.
