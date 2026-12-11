# AE Pack: After Effects-style template graphics, rendered by Remotion

Classic AE template graphics rebuilt as Remotion components. They render by themselves, with no After Effects needed.
A master copy of the code is in this module's `src/` folder. If the project has no `src/ae-pack/`,
copy `src/*` there, copy `public/*` to the project's `public/ae-pack/`, run
`npm i --save-exact @remotion/three@<remotion version> three @react-three/fiber @react-three/drei @types/three`,
and register `AeShowcase` in `src/Root.tsx`. The code lives in the project at `src/ae-pack/` (`import { ... } from "../ae-pack"`). The preview composition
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
| `ChromeLogo3D` | extruded 3D silver logo/word spins in with glow (three.tsx) | `text`, `bloom` |
| `GlassCard3D` | frosted glass card over floating brand spheres | |
| `LiquidMetalBg` | GLSL flowing liquid-metal background | |
| `ProductSpin3D` | 3D can spinning in studio light (swap for a GLB of the product) | |
| `BloomRings3D` | glowing orbital rings + core | |
| `ParticleGalaxy3D` | 30k-point spiral galaxy | `count` |
| `useExit(end)` | standard exit style (blur + shrink + fade) | |

## Keynote set (Apple / Google style, `keynote.tsx`)
Use these when the brief says premium, clean, Apple or Google. The rules: springs, not tweens. Lots of
empty space. One accent word. Big tight type (letter-spacing about -0.045em). One object morphs into the next.
Each takes `tone: "light" | "dark"`. `KeynoteBg` is the soft backdrop (preview only; leave it out on transparent layers).
| Component | Use | Key props |
|---|---|---|
| `MaskedHeadline` | lines rise out of masks, blur to sharp | `lines[]`, `accentLine` |
| `ShineTitle` | metallic product word with a light sweep + subline | `text`, `sub` |
| `BentoGrid` | stat tiles spring in on a 4-column grid | `tiles[]` ({big, small, col, row, w, h, accent}) |
| `IslandMorph` | black pill opens into a live notification, then closes | `title`, `detail`, `hold` |
| `ContainerTransform` | card grows into a full-screen page (Material) | `label`, `heading`, `body` |
| `DotsToWord` | brand dots bounce, then stretch into the word | `word` |
| `PhoneReveal` | phone rises in perspective, UI cards stack in | `rows[]` |
| `SpecList` | hairlines draw, specs count up | `specs[]` ({value, unit, label, decimals}) |
| `DepthIntro` | "one more thing": huge word flies back into place | `small`, `big` |
| `SpotlightLine` | light passes over a dim line, key word stays lit | `text`, `lit` |

## Blender 3D logo reveal (film-quality, headless)
Blender 5.3 renders this without opening the app (install: `winget install BlenderFoundation.Blender`). The script is
`scripts/blender/logo_reveal.py` in the project, with a master copy in this module's `blender/`. Letters (or an SVG logo) flip up with a bounce, a light
sweeps across, and the camera pushes in slowly. It renders transparent PNG frames in about 40 s for 90 frames at 1080x1920.
1. Write `config.json`: `text` or `svg`, optional `font` (brand TTF), `primary`/`accent`/`paper` from theme.ts,
   `style` (`chrome` | `brand-metal` | `glass`), `logo_width` (3.9 fits the vertical frame), `frames`, `samples`, `out` (folder).
   Add `"preview_frames": [14, 30, 60, 89]` at half size first to check the look.
2. `& "C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" -b -P scripts/blender/logo_reveal.py -- config.json`
3. Deliverable: `ffmpeg -framerate 30 -i out/%04d.png -c:v prores_ks -profile:v 4444 -pix_fmt yuva444p10le logo.mov`.
4. In a reel: copy the frames to `public/<folder>/` and use `<BlenderClip folder="<folder>" frames={90} />`.
   The frames are rendered on each PC and never committed (`public/ae-pack/blender/` is git-ignored).
   `hasBlenderFrames()` skips the clip when they are missing.
Pitfalls already fixed in the script: text reports size 0 until it becomes a mesh (scale after convert). Weld the
caps to the sides (`remove_doubles`) or letters split apart. Metal needs a sphere reflection probe and light cards the
probe can see. Lights hidden from the camera are also missing from reflections.

## Adding more
Classic AE effects not built yet: pixel transition, blinds, film burn, starfield, sound wave,
countdown, credits roll, image comparison slider. Build each one the same way (Palette prop, no background,
deterministic `rand`), add it to `Showcase.tsx`, and add a row here. The idea sources (all MIT) are listed in
`src/ae-pack/SOURCES.md`. Write the code fresh; never copy a client's colours.

## 3D notes (learned the hard way)
- Skia (`@remotion/skia`) does not bundle with this project's Rspack setup. Use Three.js shaders instead.
- Postprocessing Bloom blanks the transparent canvas. Fake the glow with CSS `drop-shadow` on the layer.
- Pass `Text3D` a font URL (`staticFile`). Passing a loaded JSON object renders nothing.
- Reflections come from `Lightformer` panels (offline). Never use `Environment preset`, which downloads an HDR.
- Full metalness looks black on a dark background. Use about 0.55 metalness with `envMapIntensity` 2.
- 3D renders are slower. Keep `--concurrency=50%`.
