# Reference styles (premium motion the user wants us to match)

Studied from nine reference reels the user sent on 2026-12-01 (Telegram, 720x1280, 30 fps,
14-45 s). The colours in them belong to those brands, so never copy them: take each colour from
the client's `theme.ts`. What we copy is the **motion, timing, typography and structure**.

## Shared rules (all four styles)

- **One continuous piece, almost no hard cuts.** Scene-detection found 0-3 cuts per reel. Each
  beat *transforms* into the next: a card grows into a screen, a dot bursts into a logo, a word
  shrinks into a chip. Plan the morph between beats before planning the beats.
- **About one beat per 0.6-1.2 s.** A 15 s reel has 15-20 beats. The headline of each beat is
  readable within 6-8 frames and held for at least 12 frames.
- **One accent colour per reel**, on a dark charcoal or soft off-white canvas. The accent marks
  the single key word or element of each beat (a chip, a counter, a button).
- **Depth without clutter.** Cards carry soft long shadows and a light glass sheen, and rise with a
  spring from 30-60 px below. The background drifts slowly (a push or parallax), never static.
- **Real UI, not drawings of UI.** Order cards, dashboards, maps, phone lock screens and
  notifications are built as proper interface elements, with numbers that tick.
- **Numbers always count.** Prices, totals and stats roll to their value over 10-20 frames,
  and the digits blur while they roll (`$11.78 -> $13.04 -> $18.85`).
- **Blur is the transition glue.** Words and cards arrive and leave through 8-20 px of blur. Fast
  swipes get real motion blur (`@remotion/motion-blur`).

## Style 1 - UI-card product story (refs 1, 2, 3, 6, 7)

A product's journey told as animated interface: "You just got 24 new orders" -> organic content
-> analytics -> conversion funnel -> logo. Domino's: chat bubble -> map route -> order card ->
size slider -> price counter -> delivery tracker -> logo + URL.

- **Typography:** a neutral grotesk (SF Pro / Inter style), semibold for headlines, tight
  tracking (-2 to -3%), sentence case, two to four words per beat. A secondary line in lighter
  weight or grey.
- **Type moves:** a word-by-word blur rise; typing with a blinking cursor for UI copy and URLs;
  key words dropping into an accent chip ("24", "sent them?", "track conversions").
- **Signature moves:**
  - A pulsing dot throws concentric rings, then resolves into the logo.
  - A logo builds from its mark, then the wordmark wipes in, then the URL types out.
  - A funnel or stat stack draws its connectors downward (sessions -> carts -> checkouts ->
    orders), each with a percentage chip.
  - A glossy morphing blob becomes a price, and a price becomes a pill.
  - A phone tilts into 3D, and its screen becomes the next scene.
  - Words scatter outward to clear the frame ("Down to the minute" breaking apart).
- **Build with:** HyperFrames (registry UI blocks, charts, counters) or Remotion with `FlowStep`,
  `Pill`, `DotBurst` and counters.

## Style 2 - Talking head with editorial captions (ref 5)

- **Captions:** 2-3 lines stacked tightly. The hero word is huge and heavy (a geometric grotesk,
  ExtraBold/Black) in the accent colour. Small connector words sit above or below it in white.
  Each word pops on its syllable.
- **Moves on the meaning:** a strikethrough draws across a word being negated; a thin ring
  draws around the speaker's face for emphasis; REC camera corners and a red dot frame the
  "being on camera" beat; a dark pill lower-third types a question ("what to say?") and a crossed
  answer.
- **Rule:** the captions sit over the torso, never over the face, and change with every phrase.

## Style 3 - Talking head plus full-screen kinetic graphics (ref 9)

- The speaker alternates with full-screen graphic inserts on the key claims (about 30-40% of
  the runtime is graphics).
- **Typography:** condensed heavy display type in UPPERCASE with a slight bevel, chrome or glow,
  one accent colour on near-black, and small tracked-out labels in support ("RETURN ON AD SPEND").
- **Moves:**
  - A giant word behind the speaker (depth-layered: the person stays in front).
  - Grid lines drawing on.
  - A light sweep across the type.
  - 3D icons (ad tag, stopwatch) tumbling in.
  - A month calendar ticking through.
  - Counters ("ONLY 65 out of 600 products").
  - A circular badge stamp ("FOR THE WEAK PERFORMANCE").
  - Paired logo cards flipping.
- **Rule:** each insert is one claim, 1-2 s long, and enters and leaves on a wipe or zoom
  matched to the speaker's beat.

## Style 4 - Screen-recording showcase (ref 4)

- Real UI recordings with a zoom to the detail, before/after wipes ("Vibe-coded" vs
  "Designer-made"), a pop-up tag on each element, and a small mascot moving across as a guide.
- **Ending:** a grid of logos assembles, one hero logo pops forward, and the counter rises
  (276 -> 1,277 -> 1,431).

## Transitions (ref 8)

These are pixel/dither dissolves: a dot-grid circle that expands, and square pixels that scatter
from the edges. Use HyperFrames registry transitions (`hyperframes-registry`, search "dither",
"pixel", "dissolve") or `@remotion/transitions` with a custom presentation. Keep them under
12 frames, in the brand's colours or white.

## Choosing the engine

| Need | Use |
|---|---|
| Talking-head edit, captions on measured word timings, existing reels | Remotion (`remotion-reel`, `remotion-best-practices`) |
| UI-card product stories, charts, ready-made transitions, kinetic blocks | HyperFrames (`hyperframes`, `hyperframes-registry`, `media-use`) |
| Copying a reference video's motion beat by beat | `reverse-any-video` (HyperFrames) |
| Moving a Remotion reel into HyperFrames | `remotion-to-hyperframes` |

Whichever engine you use, the stems rule still applies: export the voiceover, the music and the
sound effects as separate files, plus a picture-only video.
