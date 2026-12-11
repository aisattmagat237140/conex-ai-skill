// AE Pack v2: premium animations (kinetic type, liquid shapes, 3D, glow). Brand Palette only.
import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";
import { Palette, prog, EASE, alpha, rand, shade } from "./palette";

/** Animated mesh-gradient background (grainy, slowly flowing blobs). */
export const MeshGradient: React.FC<{ p: Palette; speed?: number }> = ({ p, speed = 1 }) => {
  const f = useCurrentFrame() * speed;
  const blobs = [
    { c: p.accent, x: 30, y: 25, r: 70 },
    { c: shade(p.accent, 0.4), x: 75, y: 55, r: 60 },
    { c: shade(p.primary, 0.25), x: 25, y: 80, r: 75 },
    { c: shade(p.accent, -0.4), x: 70, y: 15, r: 55 },
  ];
  return (
    <AbsoluteFill style={{ background: p.primary, overflow: "hidden" }}>
      {blobs.map((b, i) => (
        <div key={i} style={{ position: "absolute", left: `${b.x + Math.sin(f / 40 + i * 2) * 18}%`, top: `${b.y + Math.cos(f / 50 + i) * 14}%`, width: `${b.r * 1.6}%`, aspectRatio: "1", transform: "translate(-50%,-50%)", borderRadius: "50%", background: `radial-gradient(circle, ${b.c} 0%, ${alpha(b.c, 0)} 65%)`, filter: "blur(60px)" }} />
      ))}
      <svg width="100%" height="100%" style={{ position: "absolute", opacity: 0.12, mixBlendMode: "overlay" }}>
        <filter id="mg"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={Math.floor(f) % 6} /></filter>
        <rect width="100%" height="100%" filter="url(#mg)" />
      </svg>
    </AbsoluteFill>
  );
};

/** Liquid metaballs (gooey filter) that merge and split. */
export const Metaballs: React.FC<{ p: Palette; count?: number }> = ({ p, count = 6 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920}>
        <defs>
          <filter id="goo">
            <feGaussianBlur in="SourceGraphic" stdDeviation="30" result="b" />
            <feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 40 -18" />
          </filter>
          <linearGradient id="gg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={shade(p.accent, 0.3)} />
            <stop offset="1" stopColor={p.accent} />
          </linearGradient>
        </defs>
        <g filter="url(#goo)" fill="url(#gg)">
          {Array.from({ length: count }).map((_, i) => {
            const a = f / (35 + i * 6) + i * 1.7;
            return <circle key={i} cx={540 + Math.cos(a) * (120 + rand(i) * 220)} cy={960 + Math.sin(a * 1.3) * (200 + rand(i + 5) * 300)} r={80 + rand(i + 9) * 90} />;
          })}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** Per-letter 3D flip-in, wave stagger (kinetic title). */
export const FlipLetters: React.FC<{ p: Palette; text: string; start?: number; size?: number; stagger?: number }> = ({ p, text, start = 0, size = 170, stagger = 2 }) => {
  const f = useCurrentFrame() - start;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", perspective: 1200 }}>
      <div style={{ display: "flex", fontFamily: p.font, fontWeight: 900, fontSize: size, color: p.paper, letterSpacing: "-0.03em" }}>
        {text.split("").map((ch, i) => {
          const t = prog(f, i * stagger, 18, EASE.pop);
          return (
            <span key={i} style={{ display: "inline-block", transformOrigin: "50% 100%", transform: `rotateX(${(1 - t) * -95}deg) translateY(${(1 - t) * 60}px)`, opacity: prog(f, i * stagger, 6), color: i % 4 === 1 && t > 0.9 ? p.accent : p.paper, whiteSpace: "pre" }}>{ch}</span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/** Word swap: words roll up like a slot, one at a time. */
export const WordSwap: React.FC<{ p: Palette; lead: string; words: string[]; each?: number; start?: number; size?: number }> = ({ p, lead, words, each = 24, start = 0, size = 110 }) => {
  const f = useCurrentFrame() - start;
  const i = Math.max(0, Math.min(words.length - 1, Math.floor(f / each)));
  const local = f - i * each;
  const t = prog(local, 0, 12, EASE.out);
  const prev = i > 0 ? words[i - 1] : "";
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", fontFamily: p.font, fontWeight: 900, fontSize: size, color: p.paper, lineHeight: 1.1 }}>
      <div>{lead}</div>
      <div style={{ position: "relative", height: size * 1.25, overflow: "hidden", minWidth: 900, textAlign: "center" }}>
        {i > 0 ? <div style={{ position: "absolute", inset: 0, transform: `translateY(${-t * 100}%)`, filter: `blur(${t * 10}px)`, opacity: 1 - t }}>{prev}</div> : null}
        <div style={{ position: "absolute", inset: 0, color: p.accent, transform: `translateY(${(1 - t) * 100}%)`, filter: `blur(${(1 - t) * 10}px)` }}>{words[i]}</div>
      </div>
    </AbsoluteFill>
  );
};

/** Slot-machine number roll (each digit spins and lands staggered). */
export const SlotNumber: React.FC<{ p: Palette; value: string; label?: string; start?: number; size?: number }> = ({ p, value, label, start = 0, size = 220 }) => {
  const f = useCurrentFrame() - start;
  const h = size * 1.1;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 30 }}>
      <div style={{ display: "flex", fontFamily: p.font, fontWeight: 900, fontSize: size, color: p.paper, fontVariantNumeric: "tabular-nums" }}>
        {value.split("").map((ch, i) => {
          const d = parseInt(ch, 10);
          if (isNaN(d)) return <span key={i} style={{ color: p.accent }}>{ch}</span>;
          const t = prog(f, i * 4, 30 + i * 4, EASE.out);
          const pos = (20 + d) * t; // spins through two cycles, lands on d
          return (
            <div key={i} style={{ height: h, overflow: "hidden", position: "relative", width: size * 0.62 }}>
              <div style={{ transform: `translateY(${-(pos % 10) * h}px)`, filter: `blur(${(1 - t) * 6}px)` }}>
                {Array.from({ length: 11 }).map((_, k) => <div key={k} style={{ height: h, lineHeight: `${h}px`, textAlign: "center" }}>{k % 10}</div>)}
              </div>
            </div>
          );
        })}
      </div>
      {label ? <div style={{ fontFamily: p.font, fontWeight: 700, fontSize: 46, letterSpacing: "0.15em", textTransform: "uppercase", color: p.paper, opacity: prog(f, 30, 14) }}>{label}</div> : null}
    </AbsoluteFill>
  );
};

/** Hand-drawn scribble circle + underline around a word. */
export const ScribbleCircle: React.FC<{ p: Palette; text: string; start?: number; size?: number }> = ({ p, text, start = 0, size = 150 }) => {
  const f = useCurrentFrame() - start;
  const t = prog(f, 0, 12), c = prog(f, 10, 22, EASE.inOut), u = prog(f, 26, 12, EASE.inOut);
  const loop = "M180 420 C 120 250, 520 140, 860 230 C 1010 280, 990 520, 700 590 C 420 650, 110 590, 120 420 C 130 330, 300 250, 520 240";
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div style={{ fontFamily: p.font, fontWeight: 900, fontSize: size, color: p.paper, opacity: t, transform: `scale(${0.9 + 0.1 * t})` }}>{text}</div>
      <svg width={1080} height={800} viewBox="0 0 1080 800" style={{ position: "absolute", top: 560 }}>
        <path d={loop} fill="none" stroke={p.accent} strokeWidth={12} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - c} />
        <path d="M260 660 Q 540 620 820 670" fill="none" stroke={p.accent} strokeWidth={14} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - u} />
      </svg>
    </AbsoluteFill>
  );
};

/** Shape burst (AE "motion shapes"): rays + ring + dots pop around a point. */
export const ShapeBurst: React.FC<{ p: Palette; x?: number; y?: number; start?: number; scale?: number }> = ({ p, x = 540, y = 960, start = 0, scale = 1 }) => {
  const f = useCurrentFrame() - start;
  if (f < 0 || f > 40) return null;
  const t = prog(f, 0, 18, EASE.out), tail = prog(f, 6, 18, EASE.out);
  const ring = prog(f, 0, 22);
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920}>
        <circle cx={x} cy={y} r={260 * ring * scale} fill="none" stroke={p.paper} strokeWidth={14 * (1 - ring)} />
        {Array.from({ length: 10 }).map((_, i) => {
          const a = (i / 10) * Math.PI * 2;
          const r1 = (90 + 220 * tail) * scale, r2 = (100 + 300 * t) * scale;
          return <line key={i} x1={x + Math.cos(a) * r1} y1={y + Math.sin(a) * r1} x2={x + Math.cos(a) * r2} y2={y + Math.sin(a) * r2} stroke={i % 2 ? p.accent : p.paper} strokeWidth={14} strokeLinecap="round" opacity={r2 - r1 > 2 ? 1 : 0} />;
        })}
        {Array.from({ length: 10 }).map((_, i) => {
          const a = ((i + 0.5) / 10) * Math.PI * 2, r = (60 + 380 * t) * scale;
          return <circle key={`d${i}`} cx={x + Math.cos(a) * r} cy={y + Math.sin(a) * r} r={12 * (1 - t)} fill={p.accent} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

/** Tilted kinetic marquee strips crossing the frame. */
export const MarqueeStrips: React.FC<{ p: Palette; text: string }> = ({ p, text }) => {
  const f = useCurrentFrame();
  const row = (dir: number, bg: string, fg: string, rot: number, top: number) => (
    <div style={{ position: "absolute", left: -400, right: -400, top, transform: `rotate(${rot}deg)`, background: bg, padding: "26px 0", overflow: "hidden", boxShadow: `0 20px 50px ${alpha("#000000", 0.35)}` }}>
      <div style={{ whiteSpace: "nowrap", fontFamily: p.font, fontWeight: 900, fontSize: 96, color: fg, transform: `translateX(${dir * ((f * 9) % 900) - 900}px)`, letterSpacing: "0.02em" }}>
        {Array.from({ length: 8 }).map(() => `${text} ✦ `).join("")}
      </div>
    </div>
  );
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {row(1, p.accent, p.paper, -8, 760)}
      {row(-1, p.paper, p.primary, 6, 980)}
    </AbsoluteFill>
  );
};

/** Neon sign: flicker on, then steady glow with occasional buzz. */
export const NeonText: React.FC<{ p: Palette; text: string; start?: number; size?: number }> = ({ p, text, start = 0, size = 160 }) => {
  const f = useCurrentFrame() - start;
  const flick = [0, 0, 1, 0, 1, 1, 0, 0, 1, 0.3, 1];
  const on = f < 0 ? 0 : f < flick.length * 2 ? flick[Math.floor(f / 2)] : rand(Math.floor(f / 3)) > 0.97 ? 0.5 : 1;
  const g = p.accent;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div style={{ fontFamily: p.font, fontWeight: 800, fontSize: size, color: on ? shade(g, 0.75) : alpha(g, 0.25), WebkitTextStroke: `3px ${g}`, textShadow: on ? `0 0 10px ${g}, 0 0 30px ${g}, 0 0 70px ${g}, 0 0 120px ${alpha(g, 0.8)}` : "none", opacity: 0.35 + 0.65 * on }}>{text}</div>
    </AbsoluteFill>
  );
};

/** Infinite zoom tunnel of the brand word (punch-in intro). */
export const ZoomTunnel: React.FC<{ p: Palette; text: string; layers?: number }> = ({ p, text, layers = 7 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
      {Array.from({ length: layers }).map((_, i) => {
        const z = ((i / layers + f / 60) % 1);
        const s = Math.pow(8, z) / 2;
        return (
          <div key={i} style={{ position: "absolute", fontFamily: p.font, fontWeight: 900, fontSize: 120, color: i % 2 ? p.accent : p.paper, transform: `scale(${s})`, opacity: interpolate(z, [0, 0.15, 0.75, 1], [0, 1, 1, 0]), filter: `blur(${Math.max(0, z - 0.7) * 30}px)`, whiteSpace: "nowrap" }}>{text}</div>
        );
      })}
    </AbsoluteFill>
  );
};

/** Floating 3D card stack that fans out (product/feature cards). */
export const CardStack: React.FC<{ p: Palette; items: string[]; start?: number }> = ({ p, items, start = 0 }) => {
  const f = useCurrentFrame() - start;
  const fan = prog(f, 8, 26, EASE.pop);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", perspective: 1600 }}>
      {items.map((it, i) => {
        const k = i - (items.length - 1) / 2;
        const enter = prog(f, i * 3, 18, EASE.out);
        const float = Math.sin(f / 18 + i) * 10;
        return (
          <div key={i} style={{ position: "absolute", width: 620, height: 380, borderRadius: 40, background: i === items.length - 1 ? p.accent : shade(p.primary, 0.12 + i * 0.06), border: `2px solid ${alpha(p.paper, 0.2)}`, boxShadow: `0 40px 80px ${alpha("#000000", 0.4)}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: p.font, fontWeight: 800, fontSize: 64, color: p.paper, transform: `translateY(${k * 260 * fan + float + (1 - enter) * 600}px) rotateX(${(1 - fan) * 55}deg) rotateZ(${k * -4 * fan}deg) scale(${0.85 + 0.15 * fan})`, opacity: enter }}>{it}</div>
        );
      })}
    </AbsoluteFill>
  );
};

/** Ink splash reveal: organic blobs grow to fill, revealing the next scene in brand colour. */
export const InkReveal: React.FC<{ p: Palette; start?: number; dur?: number }> = ({ p, start = 0, dur = 30 }) => {
  const f = useCurrentFrame() - start;
  if (f < 0) return null;
  const t = prog(f, 0, dur, EASE.inOut);
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920}>
        <defs>
          <filter id="ink"><feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves={3} seed={4} /><feDisplacementMap in="SourceGraphic" scale={160} /></filter>
        </defs>
        <g filter="url(#ink)">
          {[[540, 960, 1.3], [250, 500, 0.8], [850, 1450, 0.9], [800, 400, 0.6], [250, 1500, 0.7]].map(([x, y, s], i) => (
            <circle key={i} cx={x} cy={y} r={Math.max(0, t * 1200 * s - i * 40)} fill={i % 2 ? p.accent : p.primary} />
          ))}
        </g>
      </svg>
    </AbsoluteFill>
  );
};
