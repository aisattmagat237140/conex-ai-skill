# Motion archetypes

Start from the one closest to the brand, then tune it. The numbers are frames at 30 fps. The
primitives are the ones in the kinetic-type reels (the newest kinetic-type overlay, path in `clients.local.md`,
has the newest set). Colours are never part of an archetype: they always come from the brand's
`theme.ts`.

| Archetype | Fits | Feel |
|---|---|---|
| Energetic | Sports, fitness, energy drinks, gaming | Fast, punchy, a lot of hits |
| Premium | Real estate, luxury, beauty, hotels | Slow, silky, lots of space |
| Trust | Finance, telco, insurance, health, government advisories | Calm, clear, orderly |
| Warm | Food, family, retail, holidays | Friendly bounce, rounded |
| Playful | Kids, snacks, toys, pets | Elastic, overshoot, colour pops |
| Tech | Apps, AI, SaaS, gadgets | Precise, glitch-free, typed and drawn |

## Energetic
- **Easing:** expo-out entrances (`0.16,1,0.3,1`), back-out (`0.34,1.56,0.64,1`) for pills.
- **Speed:** entrances 8-12 f, letter stagger 0.7-1.1 f, scenes change on every phrase.
- **Entrances:** blur type-on, `Scatter` on hero words, pills that wipe open with a flare.
- **Exits:** blur + shrink 6% + fade over 9 f.
- **Type:** condensed italic UPPERCASE punch, sans for the rest, one serif accent.
- **Signature ideas:** two product variants pushing apart (`Split`), brand-colour washes from the
  edges (`SideGlow`), a dot that bursts into the next scene (`DotBurst`).
- **Avoid:** long holds, thin weights, slow fades.
- **Past reels:** the kinetic-type overlays (see `clients.local.md`).

## Premium
- **Easing:** long silky settle (`0.22,1,0.36,1`), no overshoot.
- **Speed:** entrances 16-24 f, stagger 1.5-2 f, holds at least 1.2 s.
- **Entrances:** soft blur rise of whole words, masked line reveals, slow push on footage.
- **Exits:** cross-fade, or a slow fade up and out.
- **Type:** refined serif or geometric sans display, generous tracking, sentence case.
- **Signature ideas:** the logo resolving out of a soft pulse, a hairline rule drawing under the
  hero word, numbers counting up slowly (price, square metres).
- **Avoid:** `Scatter`, bouncing pills, more than one hero word per beat.
- **Past reels:** the type-motion VO reels (see `clients.local.md`).

## Trust
- **Easing:** standard ease-out (`0.25,0.1,0.25,1`), small settle.
- **Speed:** entrances 12-16 f, steady rhythm, one idea per beat.
- **Entrances:** per-character masked rise, eyebrow pills (line draws, then the label slides in),
  check rows that tick in order.
- **Exits:** slide out and fade.
- **Type:** clean sans only, sentence case, bold for the key word.
- **Signature ideas:** `FlowStep` checklists, a URL typing out letter by letter, a shield or lock
  drawn as a stroke.
- **Avoid:** chaos, scatter, glows that reduce legibility, all caps for whole sentences.
- **Past reels:** the kinetic text + overlay reels (see `clients.local.md`).

## Warm
- **Easing:** spring with gentle overshoot (damping about 12).
- **Speed:** entrances 12-16 f, relaxed holds.
- **Entrances:** pop-in with a 1.05 overshoot, rounded pills, light confetti or particle accents.
- **Exits:** a slight scale-down and fade.
- **Type:** rounded or friendly sans, bold, mixed case.
- **Signature ideas:** themed particles (ornaments, steam, sparkles) in brand colours, a product
  that drops in and settles.
- **Avoid:** cold precision and hard cuts on every word.
- **Past reels:** the talking head + b-roll reel (see `clients.local.md`).

## Playful
- **Easing:** springs with big overshoot (damping 8-10), squash and stretch on landings.
- **Speed:** entrances 8-14 f, letters bounce in one by one.
- **Entrances:** letters drop and bounce, stickers slap on with a slight rotation, wiggles.
- **Exits:** pop out (scale to 0 with a quick overshoot).
- **Type:** chunky rounded display, mixed rotations of ±4°.
- **Signature ideas:** the mascot or product shape as a wipe, bubbly `DotBurst`.
- **Avoid:** thin type and long blocks of text.

## Tech
- **Easing:** crisp ease-in-out (`0.65,0,0.35,1`), almost no blur.
- **Speed:** entrances 6-10 f, tight and rhythmic, cuts on the beat.
- **Entrances:** cursor typing, strokes that draw on, grid and HUD lines, counters.
- **Exits:** clip-wipe out.
- **Type:** geometric sans, mono for data and labels.
- **Signature ideas:** a UI card assembling, a circuit-line connector drawing between steps.
- **Avoid:** organic bounce and heavy glows.
- **Past reels:** the CONEX Day 1 cards and HUD.
