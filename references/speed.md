# Speed: less context, faster renders, same quality

Measured on this PC (16 threads) on 150 frames of a 1080x1920 overlay reel, 2026-12-01:

| Setting | Time | Note |
|---|---|---|
| default (8 workers, SwiftShader GL) | 16.6 s | baseline |
| `--concurrency=1` | 24.2 s | never |
| `--concurrency=16` | 15.9 s | barely faster; leave the default |
| **`--gl=angle`** | **11.7 s** | **~30% faster, output the same (SSIM 0.998). Now the default in `remotion.config.ts`** |
| `--scale=0.5` | 9.3 s | drafts and timing checks only |
| ProRes 4444 + png frames | 23.7 s | needed only for the transparent layer |
| reusing a pre-built bundle | -0.7 s per render | worth it when rendering several outputs |

## Context (tokens)

- Load only the references the task needs. The core `SKILL.md` is small on purpose.
- Never read a whole composition, a whole `*.words.json`, logs, bundles or `node_modules`.
  `grep -n` for the part you need, then `sed -n 'a,bp'`.
- Print word timings as one compact line per word (`0.13 Dalawa`), never as raw JSON.
- Copy primitives between files with `sed -n` ranges, without reading them into context.
- Look at **one** contact sheet (about 12 stills at `--scale=0.35`, tiled) instead of many
  separate images. Re-check only the beats you changed.
- Run commands with `--log=error` and `>/dev/null`, and print only the checks (`ffprobe` lines).
- Keep replies short: what was made, where it is, what was checked, what wasn't.

## Finding files (tokens)

- Work from the project folder. Never list or search a whole drive, `public/`, `out/`, `tmp/`,
  `node_modules` or footage folders to "see what's there".
- Look in this order and stop at the first hit: the path the user gave, the "Key files" list in
  `src/<project>/STATE.md`, one targeted `Glob` or `grep -l` on a name, then ask the user for the path.
  One search, not a tour: if one targeted search misses, ask instead of widening it.
- Footage and assets: list one folder with names only (`ls`), never recursively, and never open
  media files to identify them. Use `ffprobe` one-liners for duration and size.
- Keep a "Key files" list in `STATE.md` (composition file, theme, words file, VO, footage folder,
  output folder). Update it when a file is added, so the next chat never has to search.
- Do not re-read a file you already read or edited in this chat.

## Waiting on renders (tokens)

- A render costs no tokens while it runs; reading its output does. Always `--log=error`, and send
  normal output to `/dev/null` (PowerShell: `| Out-Null`).
- Renders longer than about a minute run in the background. Do not poll, tail the log or print
  progress; wait for the finish notice, then run one `ffprobe` line to confirm the file.
- Verify with the fewest images that settle the question: one contact sheet for a first pass, one
  still (`--scale=0.35`) for a single fix. Never look at frames of a part that did not change.
- Send several independent commands in one step (bundle, stills, ffprobe) instead of one per turn.
- The user reviews motion on the review page; do not step through the video frame by frame yourself.

## Long sessions and compaction

Claude Code auto-compacts long chats (older turns become a summary). Make that lossless:
- `src/<project>/STATE.md` is the source of truth, not the chat. Write every approval and every
  feedback note there the moment it happens (one line each).
- After a compaction or in a new chat: read `STATE.md` first, then only the files it names.
  Don't re-read references already applied; their result is in the code.
- Summarize, don't paste: contact sheets, ffprobe output and transcripts go into `STATE.md` as one
  line each (e.g. `contact sheet v2 ok, beat 5 clipped -> fixed`).
- One project per chat when possible. Switching clients: update the current `STATE.md` first.
- Suggest `/compact` to the user at natural breaks (after delivery, before a new project) rather
  than mid-build.

## Rendering

- Bundle once, render many: `npx remotion bundle src/index.ts --out-dir=tmp/bundle`, then
  `npx remotion render tmp/bundle <Id> ...` for the overlay, the picture-only video and the stems.
  Re-bundle after any code change.
- Audio stems render with `--codec=wav` and no frames, so they take seconds. Never render the
  video three times to get audio.
- To check a change, render the changed range only: `--frames=<from>-<to>`, or stills.
- Drafts use `--scale=0.5`. Finals are always full size, and never use `--scale` on a deliverable.
- `--image-format=png` only for the alpha `.mov`. Opaque `.mp4`s keep the jpeg default (faster,
  same look).
- Wrap only hero elements in `CameraMotionBlur`. Each sample multiplies render time.
- Use `OffthreadVideo` for footage, and `--muted` on picture-only renders.
- Run long final renders in the background while you write the summary.

## Editing

- Build every reel on a `theme.ts` plus shared primitives, so a revision is a one-line change
  (a colour, a cue time) and not a rewrite.
- Keep all cue times in one table at the top of the file (seconds on the voice track), so a
  re-time is a find-and-edit.
- Use `Edit` for fixes, never a whole-file rewrite.

## ffmpeg

- Trims and joins without re-encoding: `-ss <t> -to <t> -c copy` (cuts on keyframes; re-encode
  only when the frame has to be exact).
- When you do re-encode, use `-c:v libx264 -preset veryfast -crf 18` for working files, and
  `medium` only for finals.
- Contact sheets: copy to numbered names, then `tile=6x2` (this ffmpeg build has no glob).

## Transcription

- whisper `small` for Tagalog/Taglish (accurate). `base.en` only for English-only takes (about 2x
  faster).
- Transcribe once, save `vo.words.json`, and never transcribe the same take again.

## HyperFrames

- `npx hyperframes preview` for iterating, and render once at the end. Use the registry blocks
  rather than hand-building transitions and kinetic type (fewer tokens, already smooth).
