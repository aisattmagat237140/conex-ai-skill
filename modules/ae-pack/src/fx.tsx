// Atmosphere FX (AE "light leaks", "particles", "film" packs) in brand hues only.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Palette, prog, alpha, rand, EASE } from "./palette";

/** Drifting light leak in shades of the accent. Use with mixBlendMode "screen" over footage. */
export const LightLeak: React.FC<{ p: Palette; start?: number; dur?: number; intensity?: number }> = ({ p, start = 0, dur = 60, intensity = 0.8 }) => {
  const f = useCurrentFrame() - start;
  if (f < 0 || f > dur) return null;
  const o = Math.sin((f / dur) * Math.PI) * intensity;
  const x = 20 + (f / dur) * 70, y = 30 + Math.sin(f / 12) * 10;
  return (
    <AbsoluteFill style={{ mixBlendMode: "screen", opacity: o, background: `radial-gradient(ellipse 60% 45% at ${x}% ${y}%, ${alpha(p.paper, 0.9)} 0%, ${alpha(p.accent, 0.7)} 30%, transparent 70%), radial-gradient(ellipse 50% 70% at ${100 - x}% ${80 - y / 2}%, ${alpha(p.accent, 0.5)} 0%, transparent 60%)`, filter: "blur(30px)" }} />
  );
};

/** Particle burst from a point (confetti/sparks). Deterministic. */
export const ParticleBurst: React.FC<{ p: Palette; x?: number; y?: number; count?: number; start?: number; spread?: number }> = ({ p, x = 540, y = 960, count = 70, start = 0, spread = 900 }) => {
  const f = useCurrentFrame() - start;
  if (f < 0 || f > 60) return null;
  const t = prog(f, 0, 50, EASE.out);
  return (
    <AbsoluteFill>
      {Array.from({ length: count }).map((_, i) => {
        const ang = rand(i) * Math.PI * 2, dist = (0.3 + rand(i + 99) * 0.7) * spread;
        const px = x + Math.cos(ang) * dist * t, py = y + Math.sin(ang) * dist * t + f * f * 0.08;
        const s = 6 + rand(i + 7) * 18;
        const col = [p.accent, p.paper, p.primary][i % 3];
        return <div key={i} style={{ position: "absolute", left: px - s / 2, top: py - s / 2, width: s, height: i % 2 ? s : s * 0.4, background: col, borderRadius: i % 4 === 0 ? "50%" : 2, transform: `rotate(${f * 12 + i * 40}deg)`, opacity: 1 - prog(f, 30, 30) }} />;
      })}
    </AbsoluteFill>
  );
};

/** Soft bokeh field (premium background). */
export const Bokeh: React.FC<{ p: Palette; count?: number }> = ({ p, count = 18 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      {Array.from({ length: count }).map((_, i) => {
        const s = 80 + rand(i) * 260;
        return <div key={i} style={{ position: "absolute", left: rand(i + 1) * 1080 - s / 2, top: ((rand(i + 2) * 1920 - f * (0.5 + rand(i + 3))) % 2100 + 2100) % 2100 - 100, width: s, height: s, borderRadius: "50%", background: alpha(i % 3 ? p.accent : p.paper, 0.12 + rand(i + 4) * 0.15), filter: `blur(${6 + rand(i + 5) * 20}px)` }} />;
      })}
    </AbsoluteFill>
  );
};

/** Film grain + vignette finishing layer (neutral, no new colours). */
export const FilmFinish: React.FC<{ grain?: number; vignette?: number }> = ({ grain = 0.08, vignette = 0.5 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", opacity: grain, mixBlendMode: "overlay" }}>
        <filter id={`g${f % 8}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={f % 8} />
        </filter>
        <rect width="100%" height="100%" filter={`url(#g${f % 8})`} />
      </svg>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,${vignette}) 100%)` }} />
    </AbsoluteFill>
  );
};
