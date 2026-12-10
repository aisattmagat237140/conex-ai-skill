# Kinetic-type overlay house style

## Kinetic-type overlay format (house style)

A transparent text layer cut to a voiceover, made to sit over the creator's own footage. No
background, no audio in the export. Reference: the house-style overlay reel. Newest
copy with extra primitives: the routine overlay reel (both paths in `clients.local.md`).

**Timing.** Every cue is in **seconds on the voice track**, taken from `vo.words.json`.
`fr(s) = round(s*30) - LEAD` with `LEAD = 2`, so a reveal settles on the syllable rather than
after it. A scene opens on its first word and leaves 3 frames before the next scene's cue.

**Whisper mishears brand names.** A product name can come back as a similar-sounding word, and "kung" as "kong".
Trust the timing, spell from the script. On screen, always use the client's spelling.

**Type: three voices, never more.**
- `sans` - Inter 500-700, sentence case, for connective words.
- `cond` - Barlow Condensed 800 italic, UPPERCASE, for punch words (WARM, COLD, SAVE).
- `serif` - Instrument Serif italic, lowercase, for soft accents ("ang kulay", "before.").
- `mark` - Sora 800, only for the client's wordmark.

**Colour and motion come from the brand.** Follow "Brand theme" above and build `src/<project>/theme.ts`
from the client's own files before writing a scene. The brand's colours are locked unless the user
asks for a change. Never copy colour constants from another client's reel: copy the primitives,
then repaint them from `theme.ts`.

**Primitives** (copy them; they're self-contained):

| Primitive | What it does | Use for |
|---|---|---|
| `Type` | Letters type on out of a blur, optional gradient fill and glow | Most words |
| `Pill` | Glowing pill wipes open, its word types in behind | Key terms, CTAs, URLs |
| `Scatter` | Letters fly in from random positions and lock together (seeded) | Hero words, wordmark |
| `Line` | A row that grows open on its cue so the block re-centres | Every row in a scene |
| `Scene` | Centred block; on exit it blurs, shrinks and fades | One per voice phrase |
| `DotBurst` | Glowing dot pops and throws rings | Transitions, "simple lang", end card |
| `Wordmark` | Brand name in a fire-to-ice gradient | Logo moments |
| `FlowStep` | Pill steps joined by drawn connectors with arrow nodes | Routines, 3-step processes |
| `SideGlow` | Soft brand-colour wash from one frame edge (translucent) | Pairs, sides, mood |
| `Split` | Two contrasting pills that push apart on a cue | "This or that?", comparisons |
| `Untangle` | A tangled line that straightens | "not complicated", simplicity |
| `Bookmark` | Bookmark icon pops, fills and pulses | "Save this video" |

**Layout limits.** `Scene` scales by `FIT = 0.78` so the widest line keeps about 100 px side
margins. Centre at `cy = 1180` (just below the middle, clear of the creator's face), and use
`1120` on the end card. Condensed hero words up to about 290 px. More than five rows in one scene
gets crowded, so split it into two scenes.

**Exports.** `<Name>` = `<RoutineText />` alone (transparent). `<Name>Preview` = the voice +
`<RoutineText />` over a dark stand-in background. Render the first as ProRes 4444 `.mov`, the
second as `.mp4`.

**Edge glows on bright footage.** Translucent glows still tint the creator's footage. Mention
this when you deliver, and offer to tone the glows down.
