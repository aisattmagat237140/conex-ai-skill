// AE-style transitions as overlay layers. Place at a cut: the layer covers the frame at its
// midpoint (dur/2), so swap the footage underneath there. Transparent before and after.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Palette, prog, EASE, alpha } from "./palette";

export type TransitionVariant = "bars" | "iris" | "liquid" | "clock" | "diagonal" | "flash" | "whip";

type Props = { p: Palette; variant: TransitionVariant; start?: number; dur?: number };

export const Transition: React.FC<Props> = ({ p, variant, start = 0, dur = 24 }) => {
  const f = useCurrentFrame() - start;
  if (f < 0 || f > dur) return null;
  const half = dur / 2;
  const a = prog(f, 0, half, EASE.inOut); // cover in
  const b = prog(f, half, half, EASE.inOut); // cover out
  const W = 1080, H = 1920;

  if (variant === "bars") {
    const n = 6;
    return (
      <AbsoluteFill>
        {Array.from({ length: n }).map((_, i) => {
          const d = i * 1.2;
          const ai = prog(f, d, half - 2, EASE.inOut), bi = prog(f, half + d, half - 2, EASE.inOut);
          const col = i % 2 ? p.accent : p.primary;
          return <div key={i} style={{ position: "absolute", left: (i * W) / n, width: W / n + 1, top: 0, height: H, background: col, transform: `translateY(${(1 - ai) * -100 + bi * 100}%)` }} />;
        })}
      </AbsoluteFill>
    );
  }
  if (variant === "iris") {
    const r = a * 1200 * (1 - b);
    return (
      <AbsoluteFill>
        <div style={{ position: "absolute", left: W / 2 - r, top: H / 2 - r, width: r * 2, height: r * 2, borderRadius: "50%", background: p.primary, boxShadow: `0 0 0 ${24 * a * (1 - b)}px ${p.accent}` }} />
      </AbsoluteFill>
    );
  }
  if (variant === "liquid") {
    const lvl = H * (1 - a) - H * b; // fill rises, then leaves through the top
    const wave = (off: number, amp: number) => {
      let d = `M0 ${H * 2} L0 ${lvl}`;
      for (let x = 0; x <= W; x += 40) d += ` L${x} ${lvl + Math.sin(x / 140 + f / 3 + off) * amp}`;
      return d + ` L${W} ${H * 2} Z`;
    };
    const top = (off: number, amp: number) => {
      // trailing edge when leaving
      const y = H - H * b * 1.05;
      let d = `M0 -10 L0 ${y}`;
      for (let x = 0; x <= W; x += 40) d += ` L${x} ${y + Math.sin(x / 140 + f / 3 + off) * amp}`;
      return d + ` L${W} -10 Z`;
    };
    return (
      <AbsoluteFill>
        <svg width={W} height={H}>
          {b === 0 ? (
            <>
              <path d={wave(1.5, 60)} fill={p.accent} />
              <path d={wave(0, 50)} transform="translate(0,50)" fill={p.primary} />
            </>
          ) : (
            <>
              <path d={top(1.5, 60)} transform="translate(0,-50)" fill={p.accent} />
              <path d={top(0, 50)} fill={p.primary} />
            </>
          )}
        </svg>
      </AbsoluteFill>
    );
  }
  if (variant === "clock") {
    const ang = b === 0 ? a * 360 : 360;
    const start2 = b * 360;
    const R = 1300;
    const arc = (s: number, e: number) => {
      if (e - s <= 0) return "";
      const pt = (d: number) => [W / 2 + R * Math.sin((d * Math.PI) / 180), H / 2 - R * Math.cos((d * Math.PI) / 180)];
      const [x1, y1] = pt(s), [x2, y2] = pt(e);
      return `M${W / 2} ${H / 2} L${x1} ${y1} A${R} ${R} 0 ${e - s > 180 ? 1 : 0} 1 ${x2} ${y2} Z`;
    };
    return (
      <AbsoluteFill>
        <svg width={W} height={H}>
          <path d={ang - start2 >= 359.9 ? `M0 0 H${W} V${H} H0 Z` : arc(start2, ang)} fill={p.primary} />
        </svg>
      </AbsoluteFill>
    );
  }
  if (variant === "diagonal") {
    const pos = -1900 + (a + b) * 1750; // sweeps across, fully covers at the midpoint
    return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <div style={{ position: "absolute", left: pos, top: -600, width: 1600, height: 3200, background: p.primary, transform: "rotate(18deg)", boxShadow: `-30px 0 0 ${p.accent}, 30px 0 0 ${p.accent}` }} />
      </AbsoluteFill>
    );
  }
  if (variant === "flash") {
    const o = f < half ? a : 1 - b;
    return <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 50%, ${p.paper} 0%, ${alpha(p.accent, 0.9)} 45%, ${alpha(p.accent, 0)} 100%)`, opacity: o, transform: `scale(${1 + o * 0.5})` }} />;
  }
  // whip: motion-blurred streaks that read as a fast camera pan
  const o = f < half ? a : 1 - b;
  return (
    <AbsoluteFill style={{ opacity: o, filter: "blur(18px)", overflow: "hidden" }}>
      {Array.from({ length: 14 }).map((_, i) => (
        <div key={i} style={{ position: "absolute", top: (i * H) / 14, height: H / 14 + 2, left: -400 + ((f * 220 + i * 137) % 600) - 300, width: W + 800, background: i % 3 === 0 ? p.accent : p.primary }} />
      ))}
    </AbsoluteFill>
  );
};
