# Brand theme

## Brand theme: colours and motion from the brand (do this first for every new brand)


Every reel in this repo has to look like the client's brand, not like the last client's reel.
This skill turns what the client sends into one locked theme: **colours** taken from their own
files and **motion** chosen to match their personality. Every composition reads from that theme.

### The colour rule (the user's, non-negotiable)

1. **The brand's colours are the theme.** Use only colours found in the brand's own material.
2. **Shades come from the same hue only.** A lighter glow or a darker deep tone, mixed from a
   brand colour toward white or black, is fine. A new hue (an added gold, a "nice" accent) is
   not, unless the user asks for it.
3. **Changes only on request.** If the user wants a colour changed or added, do it and write the
   override into `theme.ts` with a comment quoting their request. Without that request, the
   brand colours stand, even where you'd personally choose otherwise.
4. **Nothing carries over between clients.** Never copy a colour constant from another client's
   folder. Copy the code primitives, then repaint them from the new theme.
5. **Neutrals are free, within reason.** White, near-black ink and a dark stand-in background for
   previews may be used for legibility. If the brand defines its own neutrals (a cream, a
   charcoal), use theirs.

### Step 1 - collect the sources (best first)

1. **Brand guide or hex codes from the client.** These win outright. Copy the hex values exactly.
2. **Live website.** Use a browser tool to read `getComputedStyle` on visible elements
   (`offsetParent !== null`): the main button background, headings, links, the hero. Site
   builders hide duplicate elements with editor colours, so ignore anything not visible.
3. **Logo file** (PNG/SVG with transparency is best) -> run the extractor below.
4. **Product photos and packaging** -> run the extractor. Packaging often holds the second and
   third brand colours.
5. **Past ads or social posts** the user sends: use these for the motion theme mostly, and for
   colour only to confirm what 1-4 found.

Put everything the client sends in `public/<project>/brand/`.

### Step 2 - extract the colours

```bash
python -I .claude/skills/conex-ai/scripts/brand_palette.py tmp/<project>-palette public/<project>/brand/logo.png [more images...]
```

For each colour it prints the hex, its share of the image, whether it's a brand hue or a neutral,
contrast on white and on near-black, and one lighter and one darker shade of the same hue. It also
writes `palette.json` and a swatch sheet, `palette.png`. On the past logos it matched the
hand-picked values to within a few units (for example `#0E1E4A` vs `#0D1E4D`).

Then clean the result:
- **Drop incidental colours.** Skin tones, a mascot's shading, a photo background, and anti-alias
  fringes on a flattened logo aren't brand colours. One client's logo returned two peach tones from
  its illustration, for example.
- **Assign roles:** `primary` (the largest brand hue), `secondary`, an `accent` only if the brand
  has a third hue, `ink` and `paper` (neutrals).
- **Check legibility.** Text needs contrast of at least 4.5 against what it sits on (3 for words
  over about 90 px). If a brand colour fails as text, use it as a pill or glow behind white or ink
  text. Don't swap it for another colour.

Show the user the swatch sheet with the roles labelled, and get a yes before building.

### Step 3 - choose the motion theme

Motion comes from the brand's personality, not from the last reel. Read the cues:

- **Logo shape:** rounded and soft means springy and bouncy. Sharp, italic or slanted means fast
  and punchy. A thin serif means slow and elegant. A heavy geometric shape means solid,
  stamp-like hits.
- **Category and audience:** sports, real estate, finance or telco, food, kids, beauty, tech.
- **What they already post:** if their ads cut fast, don't make a slow reel.
- **The script's energy:** an ElevenLabs "energetic" voice wants faster entrances than a calm
  advisory read.

Pick one archetype from [references/motion-archetypes.md](motion-archetypes.md) and
adjust it. The archetype sets easing, speed, entrance style, exits, type voices and which
primitives to use. Then add **one or two signature moves** taken from the brand itself (the
shape of their logo mark, a product action such as a spray, pour or click, or their tagline).
These signature moves are what stop the reel from looking like a template.

For smoothness (springs, motion blur, fitted type, drawn strokes) follow
[references/smooth-motion.md](smooth-motion.md). The packages are already installed.

**Fonts.** Use the brand's own fonts if they're on Google Fonts (`@remotion/google-fonts`).
Otherwise use the closest Google match, and tell the user it's a stand-in. Use at most three
type voices (body, punch, accent) plus the wordmark.

**Elegant / fashion serif look.** When a brand or reference wants high-end display serifs (the
"glitten / ralika / magesta / emotte / heqra" style on font showcase posts), use these free Google
Fonts. They are cleared for commercial use; the look-alike originals are free for personal use only,
so never download those into this skill or use them on client work without a bought licence.

| Look | Google Font (`@remotion/google-fonts/...`) | Move that suits it |
|---|---|---|
| Heavy, curvy display serif | `Gloock`, `DMSerifDisplay` | letters rise from a mask; spring scale + blur in |
| High-contrast fashion serif | `BodoniModa` (800), `PlayfairDisplay` (italic 500) | tracking closes in + thin rule; clip-path wipe |
| Thin, elegant serif | `CormorantGaramond` (300/500), `Fraunces` (300) | words fade up in sequence; slow zoom-out |
| Tall, narrow editorial | `InstrumentSerif` | rise from a mask |
| Chunky, soft, retro | `YoungSerif` | spring pop |
| Heaviest poster punch word | `AbrilFatface`, `RozhaOne` | drop in with a spring; spring pop |
| Curvy, feminine (beauty, salons) | `YesevaOne` | wipe |
| Ultra-thin, airy | `Italiana` | tracking closes in |
| Quiet, refined classic | `GildaDisplay`, `LibreCaslonDisplay` | rise; wipe |
| Sharp Didone, magazine cover | `Prata` | slow zoom-out |
| Art Deco, events, grand opening | `Limelight` | tracking closes in |

Working examples of every font and move: `src/serif-type/SerifTypeTest.tsx` in the project
(composition `SerifTypeTest`, 16 scenes of 2.5 s; the reusable `Word` component takes font, text, size and move). Pair with a plain sans label in wide tracking for the "font showcase" look; keep
colours from the brand's `theme.ts`.

### Step 4 - write the theme file

Copy [assets/theme.template.ts](../assets/theme.template.ts) to `src/<project>/theme.ts` and fill
it in. Record where each colour came from in a comment (`// logo.png, 41% of ink`). Compositions
import only from their own folder's `theme.ts`, so no colour hex appears anywhere else in the
reel's code. Derived shades come from the `shade()` helper, not from new hex values.

### Step 5 - show it before building

Show the user one visual card (the visualize widget works well) with:
- the swatches and their roles
- the three type voices, set in sample words from their script
- the motion archetype in one line ("fast and punchy: hard snaps, short holds, italic punch words")
- the signature moves

Build only after the user says yes. If they change something, update `theme.ts` and the card,
and note it as a user override.

### Checks before render

- Search the reel's file for `#` hex literals. There should be none outside `theme.ts`.
- Check the contrast of every text/background pair you used.
- Render stills on light and dark footage if it's a transparent overlay, since glows tint the
  footage underneath.
