// AE Pack: After-Effects-style template graphics rebuilt in Remotion (renders by itself).
// Every component takes a Palette, so colours always come from the client's theme.ts.
// Ideas from MIT-licensed open-source sets (see SOURCES.md); code written fresh here.
import { Easing, interpolate } from "remotion";

export type Palette = {
  primary: string; // brand main hue
  accent: string; // the one accent colour
  paper: string; // light/neutral from the brand (often white)
  font: string; // brand font family
};

export const shade = (hex: string, amount: number): string => {
  const n = parseInt(hex.slice(1), 16);
  const target = amount > 0 ? 255 : 0;
  const t = Math.abs(amount);
  const ch = (v: number) => Math.round(v + (target - v) * t);
  const r = ch((n >> 16) & 255), g = ch((n >> 8) & 255), b = ch(n & 255);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1).toUpperCase()}`;
};

export const alpha = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};

export const EASE = {
  out: Easing.bezier(0.16, 1, 0.3, 1),
  silk: Easing.bezier(0.22, 1, 0.36, 1),
  pop: Easing.bezier(0.34, 1.56, 0.64, 1),
  in: Easing.bezier(0.55, 0, 1, 0.45),
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
};

/** 0→1 progress over [start, start+dur] frames with easing, clamped. */
export const prog = (frame: number, start: number, dur: number, ease = EASE.out) =>
  interpolate(frame, [start, start + dur], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease,
  });

/** Deterministic pseudo-random (same every render). */
export const rand = (seed: number) => {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

/** Neutral demo palette for the showcase only. Never ship this to a client. */
export const DEMO: Palette = {
  primary: "#1A1D24",
  accent: "#3D8BFF",
  paper: "#FFFFFF",
  font: "Inter, Montserrat, Arial, sans-serif",
};
