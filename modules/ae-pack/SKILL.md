# AE Pack: After Effects-style template graphics, rendered by Remotion

Classic AE template graphics rebuilt as Remotion components. They render by themselves, with no After Effects needed.
A master copy of the code is in this module's `src/` folder. If the project has no `src/ae-pack/`,
copy `src/*` there and register `AeShowcase` in `src/Root.tsx`. The code lives in the project at `src/ae-pack/` (`import { ... } from "../ae-pack"`). The preview composition
is `AeShowcase`.

## Rules
- Every component takes `p: Palette` = `{ primary, accent, paper, font }`. Build it from the client's
  `theme.ts` (brand colours only). `DEMO` is for the showcase only, never for client work.
- The components draw no background, so they work on the transparent layer (ProRes 4444). Stems and the review page follow the main skill.
- Each one takes `start` (frame offset). Wrap it in `<Sequence>` to place it on the VO beat.

## Components
| Component | Use | Key props |
|---|---|---|
| `LogoReveal` | logo sting / intro / outro | `variant`: blur, split, wipe, glitch, spin, stroke (text only), pulse; `src` or `text`; `tagline` |
| `Transition` | cut transition overlay (fully covers at `dur/2`, so swap the footage there) | `variant`: bars, iris, liquid, clock, diagonal, flash, whip; `dur` |
| `LowerThird` | name and title bar | `name`, `title`, `end`, `y` |
| `Callout` | point at a product detail | `x`, `y`, `label`, `dx`, `dy` |
| `StatCounter` | number counts up inside a ring | `value`, `prefix`, `suffix`, `label`, `decimals` |
| `MarkerText` | highlighter sweeps behind the key word | `before`, `word`, `after` |
| `Typewriter` | typed line with caret | `text`, `cps` |
| `GlitchText` | RGB-split glitch title, glitches again during the hold | `text` |
| `EndCard` | logo + CTA button with shine + handle | `logoSrc`/`logoText`, `cta`, `handle` |
| `LightLeak` | brand-hued leak, screen blend | `dur`, `intensity` |
| `ParticleBurst` | confetti/sparks from a point | `x`, `y`, `count` |
| `Bokeh`, `FilmFinish` | premium background / grain + vignette | |
| `MeshGradient` | flowing grainy gradient background | `speed` |
| `Metaballs` | liquid blobs that merge and split (goo) | `count` |
| `FlipLetters` | per-letter 3D flip-in title, wave stagger | `text`, `stagger` |
| `WordSwap` | "Made for ___" with words rolling in | `lead`, `words[]`, `each` |
| `SlotNumber` | slot-machine digits land one by one | `value` (e.g. "98%"), `label` |
| `ScribbleCircle` | hand-drawn circle + underline on a word | `text` |
| `ShapeBurst` | AE motion-shape pop (rays, ring, dots) for hits | `x`, `y`, `scale` |
| `MarqueeStrips` | two tilted scrolling banners | `text` |
| `NeonText` | neon sign flicker-on + glow + buzz | `text` |
| `ZoomTunnel` | infinite zoom of the brand word | `text`, `layers` |
| `CardStack` | 3D cards fan out and float | `items[]` |
| `InkReveal` | organic ink splash fills the frame (scene change) | `dur` |
| `useExit(end)` | standard exit style (blur + shrink + fade) | |

## Adding more
Classic AE effects not built yet: pixel transition, blinds, film burn, starfield, sound wave,
countdown, credits roll, image comparison slider. Build each one the same way (Palette prop, no background,
deterministic `rand`), add it to `Showcase.tsx`, and add a row here. The idea sources (all MIT) are listed in
`src/ae-pack/SOURCES.md`. Write the code fresh; never copy a client's colours.
