# Project intake: questions and output checklist

Ask these at the start of every new video project, **in one message** and in plain language
(Taglish is fine). Put a recommended default on every question so the user can just reply "ok".
Skip any question the user's message or files already answer. Ask at most two rounds.

## Round 1 - the one intake message (always)

This is the **only** intake. `motion-workflow.md` uses it too: there's no second question list.
Rows marked **M** are about overlays and motion graphics: skip them when the video has no graphics
layer. Skip any row already answered by the user's message, files or the project's `STATE.md`.

| # | Question | Default if unanswered |
|---|---|---|
| 1 | **Voice asset:** do you already have the voice (mp3/wav or talking-head video)? Where? If not, generate it in ElevenLabs first, or no voice? | Ask. Can't skip: everything is timed to the voice |
| 2 | Brand / product? Send the logo, brand guide or website. New project or a redo? | Ask. Can't skip: colours come from here |
| 3 | Goal: sell, explain, announce, advisory, showcase? | Sell |
| 4 | Platform and length? (Reels/TikTok 9:16, 15-45 s) | 9:16, length of the voiceover |
| 5 | Script and hook? (paste it) | Ask. Can't skip |
| 6 | Footage and layer: talking head, b-roll, product photos, screen recordings, or a full-screen motion piece? Graphics go over it as a transparent layer. | Over a talking head, transparent layer |
| 7 | Style / motion reference: one of ours, a link or video, a Figma file, or "surprise me"? If Figma: design in Figma first, or straight to code? | Closest match to the goal (sell = style 1, talking head = style 2); straight to code |
| 8 **M** | Energy: calm-premium, punchy-social, or cinematic? | Punchy-social, a beat every 0.6-1.0 s |
| 9 **M** | Which lines get a graphic: all, hook + claims + CTA, or listed lines? | Hook + every claim/number + CTA |
| 10 **M** | Glow and light effects: yes, subtle, or none? | Subtle, on the accent colour only |
| 11 | CTA: what action, URL, handle? | Save + shop link |
| 12 | Where is it edited after: CapCut, Premiere/AE, or we deliver final? | CapCut |

## Voice branch (right after Round 1, before any storyboard)

- **Have the asset:** get the path (usually `Downloads/`), copy to `public/<project>/vo.mp3`, transcribe
  (`small tl`), give the measured length. Then storyboard.
- **Generate in ElevenLabs first:** ask in the same message (each with a default):
  1. Final script locked? (default: the script from #4, read back word for word)
  2. Voice: a saved/cloned brand voice, or pick one? (default: list voices with `creative_list_voices`
     and suggest 2 that fit the brand and language)
  3. Language and delivery: Taglish, energetic or warm, pace? (default: Taglish, energetic, natural pace)
  Generating spends ElevenLabs credits: get a clear "go" before calling `creative_generate_speech`.
  The user downloads the take they like to `Downloads/`; then continue as "Have the asset".
  Nothing is built or timed until the final voice file exists.
- **Writing the ElevenLabs prompt (house style, every generation):**
  - Model `eleven_v4`, 2 takes. The on-screen text keeps the brief's real spelling; only the voice
    prompt is respelled.
  - **Respell English loanwords the way a Filipino says them**, so an English voice reads them right:
    tricycle -> traysikel, sidecar -> saydkar, loan -> lown, papers -> peypers. Spell letter acronyms
    with hyphens: O-R, C-R, O-R-C-R. Add any new word that comes out wrong to this list.
  - **Numbers in English words**: 2015 -> "twenty fifteen", 1 to 2 -> "one to two". Never digits
    (the voice reads them in Tagalog).
  - **Emotion tags only, one per line**, in square brackets before the line. No non-verbal tags:
    no [sighs], [laughs], [breathes], no "..." pauses.
  - **Tone arc:** the problem/hook lines are *slightly* sad and concerned (never very sad, never
    angry); from the solution on: energetic, confident, punchy, reassuring; the key number is
    excited; the CTA is confident and inviting. "Aggressive" from the user means punchy and
    energetic, not angry.
  - Example tags: `[slightly sad, serious]`, `[concerned, earnest]`, `[energetic, punchy]`,
    `[confident, strong]`, `[firm, reassuring]`, `[excited, strong]`, `[confident, inviting]`.
  - The word timings come back with the take (`creative_get_flow_run_status` -> `words`); download
    the chosen take's `url` straight to `public/<project>/vo.mp3` and save the words as
    `vo.words.json` (ms), so Whisper is not needed.
- **No voice:** timing comes from the music or a fixed beat grid (0.8 s per beat); confirm the length.

## Round 2 - the details (ask only what's still open)

- **Exact on-screen text:** product name, prices or promo, claims, numbers (copied exactly, never
  rounded), logo, URL, handle, legal line or disclaimer.
- **Must-avoid:** competitor names, words the brand never uses, claims that need proof, motions or
  looks they disliked before.
- **Fonts:** the brand's files, or the house font from `theme.ts`.
- **Captions:** full word-pop, headline words only, or none?
- **Music mood:** energetic, premium, warm, calm? (Music stays a separate file either way.)
- **Language:** Tagalog, English, Taglish? Does on-screen text follow the voice exactly?
- **Figma (if chosen):** file link, which frames, and are the frames states of one design (animate
  between them) or separate scenes? `FIGMA_TOKEN` must already be set by the user.
- **Deadline and versions:** one cut, or A/B hooks?

Play the answers back as a 5-line brief (voice, brand + goal, layer + reference + energy, beats +
glow, CTA + delivery) and get a yes before storyboarding. Save it to `STATE.md`.

## Required elements (every video must have these)

1. **Hook in the first 1.5 s:** the biggest type of the video, moving within 3 frames of the
   start.
2. **A visual idea per beat taken from the script's meaning,** not just typed words. At least
   one signature move per reel.
3. **The brand visible:** the logo or wordmark at least at the end, and brand colours only (from
   `theme.ts`).
4. **The key number or claim made physical:** a counter, chip, chart or comparison.
5. **Seamless flow:** each beat morphs into the next, with no empty frames between scenes. A beat
   every 0.6-1.2 s, each held at least 12 frames.
6. **Text that's readable and safe:** nothing in the top 220 px or bottom 380 px (platform UI),
   side margins of at least 80 px, contrast of at least 4.5, and words sized with `fitText` so
   none clip.
7. **CTA end card:** logo, action, URL, held at least 1.5 s after the voice ends.
8. **Sound design:** a whoosh or pop on each transition, and music under the voice, ducked.
   Exported as separate stems.

## Animation checklist (premium bar)

- Every entrance is eased or uses a spring, and every exit is about half as long.
- Letters stagger 0.5-2 frames, and opacity leads position.
- Blur in on entrances, and real motion blur on fast moves.
- Numbers count up. Strokes draw on. Logos build in stages (mark, wordmark, URL).
- Depth: soft shadows and a slow background drift, never a dead static frame.
- Transitions are 12 frames or less: morph, blur, pixel/dither dissolve, or a wipe in brand colour.

## Delivery checklist (every project)

- [ ] **Transparent overlay `.mov`** (ProRes 4444 with alpha). Always delivered, see the
      transparency rule in SKILL.md.
- [ ] Full-mix preview `.mp4`
- [ ] Picture-only `.mp4` (muted)
- [ ] `vo.wav`, `sfx.wav`, `music.wav` as separate stems, the same length as the video
- [ ] A contact sheet checked, `ffprobe` checked for alpha (`yuva`) and stem durations
- [ ] Told the user what couldn't be checked (real-time motion feel)
