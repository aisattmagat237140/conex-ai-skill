// Brand theme for <Brand> - copy to src/<project>/theme.ts and fill in.
// Rule: every colour below comes from the brand's own material (note the source on each line).
// Shades are derived with shade() from these same hues. New hues only when the user asks, and then
// mark them `// USER OVERRIDE: "<their words>"`.
import { Easing } from "remotion";
import { loadFont as loadBody } from "@remotion/google-fonts/Inter"; // brand font, or closest Google match
import { loadFont as loadPunch } from "@remotion/google-fonts/BarlowCondensed";
import { loadFont as loadAccent } from "@remotion/google-fonts/InstrumentSerif";

// ---------- colour (from brand files only) ----------
export const BRAND = {
  primary: "#000000", // source: logo.png, largest brand hue
  secondary: "#000000", // source: packaging photo
  accent: null as string | null, // only if the brand has a third hue
  ink: "#0B0B0B", // brand's own dark neutral if it has one
  paper: "#FFFFFF", // brand's own light neutral if it has one
};

// Mix a brand hex toward white (amount > 0) or black (amount < 0). Same hue, never a new one.
export const shade = (hex: string, amount: number): string => {
  const n = parseInt(hex.slice(1), 16);
  const target = amount > 0 ? 255 : 0;
  const t = Math.abs(amount);
  const ch = (v: number) => Math.round(v + (target - v) * t);
  const r = ch((n >> 16) & 255), g = ch((n >> 8) & 255), b = ch(n & 255);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1).toUpperCase()}`;
};

export const C = {
  ...BRAND,
  primaryGlow: shade(BRAND.primary, 0.45),
  primaryDeep: shade(BRAND.primary, -0.45),
  secondaryGlow: shade(BRAND.secondary, 0.45),
  secondaryDeep: shade(BRAND.secondary, -0.45),
};

export const GRAD = {
  primary: `linear-gradient(100deg, ${C.primaryGlow}, ${C.primary})`,
  secondary: `linear-gradient(100deg, ${C.secondaryGlow}, ${C.secondary})`,
  hero: [C.primaryGlow, C.primary, C.secondary], // per-letter fill across a hero word
};

// ---------- type (max three voices + wordmark) ----------
export const FONT = {
  body: loadBody("normal", { weights: ["500", "700"], subsets: ["latin"] }).fontFamily,
  punch: loadPunch("italic", { weights: ["800"], subsets: ["latin"] }).fontFamily,
  accent: loadAccent("italic", { weights: ["400"], subsets: ["latin"] }).fontFamily,
};

// ---------- motion (from references/motion-archetypes.md) ----------
export const MOTION = {
  archetype: "energetic" as "energetic" | "premium" | "trust" | "warm" | "playful" | "tech",
  enter: 10, // frames for an entrance to settle
  stagger: 0.9, // frames between letters
  hold: 18, // minimum frames a beat stays fully readable
  exit: 9, // frames for a scene exit
  lead: 2, // frames a reveal starts before its syllable
  blurIn: 12, // px of blur a letter sharpens out of (0 for tech/trust)
  ease: Easing.bezier(0.16, 1, 0.3, 1),
  pop: Easing.bezier(0.34, 1.56, 0.64, 1), // overshoot for pills and icons (flat for premium)
  exitEase: Easing.bezier(0.55, 0, 1, 0.45),
  signature: ["<move taken from the brand itself>", "<second move>"],
};
