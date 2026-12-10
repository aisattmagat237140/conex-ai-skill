# Workflow, working rules, lean rules

## Project workflow: intake questions first (every new video)

Before any storyboard, run the intake in [references/intake.md](intake.md): one message
of brief questions, each with a default (brand files, goal, platform and length, script and hook,
voice, footage, reference style, CTA), then the details still open. Play the answers back as a
5-line brief. The same file lists the **required elements** every video must have, the
**animation checklist** (premium bar) and the **delivery checklist**. Tick those before calling
a video done.


## The loop the user expects

0. **New brand?** Do the "Brand theme" steps first: colours and motion theme, shown to the user for a yes.
0b. **Intake.** Ask the intake questions (references/intake.md) and play back the brief.
1. **Find the reference.** Name the composition you'll copy, and why.
2. **Visualize first.** Before writing code, show a storyboard (the visualize widget works
   well): one frame per beat, rough timing, what moves. The user asks for this explicitly.
3. **Get the voice.** First ask: do we already have the voice asset, or generate it in ElevenLabs first?
   (Voice branch in `intake.md`.) The user records it or generates it in ElevenLabs and drops the mp3 in
   Downloads (the ElevenLabs connector can't download for you). Copy it to
   `public/<project>/vo.mp3`. Don't generate a voice yourself unless asked.
4. **Analyze before building.** Transcribe it (`small tl`). Check it line by line against the
   script and give the measured duration. Then present a beat table: time range | line | visual
   idea. Wait for a go-ahead. "Make it after we analyze it" means exactly this step.
5. **Build.** A new file in `src/<project>/`, registered in `Root.tsx`, duration = voice length
   rounded up to whole frames (plus about 1.5 s of end-card hold if the voice ends tight).
6. **Verify.** `npx tsc --noEmit -p .`, then render 10-12 stills at the moment each beat settles,
   tile them into one contact sheet and look at it. Check: nothing clipped at the sides, the
   brand's colours are the only ones on screen, every word is spelled right.
7. **Render** the full mix plus the separated stems (see "Always deliver separated stems"), send the preview with `SendUserFile`, and say what you couldn't
   check. You can't watch real-time motion from stills, so ask the user to play it once.
8. **Review page.** Publish the review artifact (`references/review.md`) and give the link. The user
   marks ranges and notes there, then says done. Revisions -> fix, `-v2`, same link. Approved -> final delivery.

Be creative inside the house style: every reel needs at least one visual idea taken from the
script itself (the Routine reel's tangle straightens on "komplikado", and a bookmark pops on
"save"). A reel that only types the words on reads as a template.


## Working rules in this repo

- Each composition is one file. Copy shared primitives into it; don't import from another
  client's folder. The approved reels must keep rendering identically (`fx.tsx` and
  `ProductExplainer.tsx` exports are the exception, and only inside `conex-product/`).
- Comment each file's header with: what the reel is, which reference it copies, the voice file
  and its length.
- Don't overwrite renders. Name versions `-v1`, `-v2` ..., or `-overlay.mov` / `-preview.mp4`.
- No emoji in the video. Icons are hand-drawn SVG paths inside the composition.
- When you add or change a skill, update both `.claude/skills/` and `.agents/skills/`.


## Work fast and lean (keep time, context and usage low)

The user pays for every token and waits on every round trip. Default to the shortest path that
still verifies the result.

**Ask less, decide more.**
- Batch questions into one message (at most 3), each with a recommended default. Don't ask
  anything the files, this skill or the brand theme already answer.
- After the storyboard and beat table are approved, build and render without checking in again.

**Read less.**
- Don't read a whole reference composition to copy it. Copy its primitives with
  `sed -n '<start>,<end>p'` into the new file, and read only the part you're changing.
- Look things up with `grep -n` or `head`, not full reads. Never read `node_modules`, `out/`,
  `tmp/`, `package-lock.json`, bundles or `*.words.json` in full. Print word timings as one compact
  `start word` list.
- Trust this skill's catalogue and map. Don't re-survey the repo every session.

**Run less.**
- Chain related shell steps into one command (copy + transcribe + duration; typecheck +
  register; render overlay + preview + ffprobe).
- Send commands' noise to `--log=error` / `>/dev/null`, and print only what you need to check.
- Write new files in one go. Use small `Edit`s for fixes, and don't rewrite whole files.
- Check with **one** contact sheet: about 12 stills at `--scale=0.35`, tiled into one image, and
  look at that once. Re-render stills only for the beats you changed.
- Render the final video once, after the stills pass. Don't render full drafts to check timing.
- Run long renders in the background when there's other work to do meanwhile.

**Say less.**
- Progress updates are one line. The final message says: what was made, where it is, what was
  checked, and what you couldn't check. No recap of the process.
- Use subagents only for genuinely parallel heavy work. A subagent costs more than doing a small
  task yourself.
