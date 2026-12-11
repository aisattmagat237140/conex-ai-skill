// Broadcast-style graphics: lower third, callout, stat counter, end card, marker highlight,
// typewriter and glitch text. All transparent; colours from the Palette.
import React from "react";
import { AbsoluteFill, Img, useCurrentFrame } from "remotion";
import { Palette, prog, EASE, alpha, rand } from "./palette";

export const LowerThird: React.FC<{ p: Palette; name: string; title: string; start?: number; end?: number; y?: number }> = ({ p, name, title, start = 0, end = 120, y = 1380 }) => {
  const f = useCurrentFrame() - start;
  const bar = prog(f, 0, 12), box = prog(f, 4, 16), n = prog(f, 10, 14), t = prog(f, 16, 14);
  const out = prog(f, end - start - 12, 12, EASE.in);
  return (
    <AbsoluteFill style={{ opacity: 1 - out, transform: `translateX(${-out * 120}px)` }}>
      <div style={{ position: "absolute", left: 70, top: y, display: "flex", alignItems: "stretch" }}>
        <div style={{ width: 14, background: p.accent, transform: `scaleY(${bar})`, transformOrigin: "bottom" }} />
        <div style={{ overflow: "hidden" }}>
          <div style={{ background: p.primary, padding: "22px 40px 18px", clipPath: `inset(0 ${100 - box * 100}% 0 0)` }}>
            <div style={{ fontFamily: p.font, fontWeight: 900, fontSize: 64, color: p.paper, transform: `translateY(${(1 - n) * 70}px)`, opacity: n }}>{name}</div>
          </div>
          <div style={{ background: p.paper, padding: "12px 40px", display: "inline-block", clipPath: `inset(0 ${100 - t * 100}% 0 0)` }}>
            <div style={{ fontFamily: p.font, fontWeight: 700, fontSize: 36, letterSpacing: "0.08em", textTransform: "uppercase", color: p.primary }}>{title}</div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Leader-line callout: dot pops on a point, line draws, label slides out. */
export const Callout: React.FC<{ p: Palette; x: number; y: number; label: string; dx?: number; dy?: number; start?: number }> = ({ p, x, y, label, dx = 260, dy = -220, start = 0 }) => {
  const f = useCurrentFrame() - start;
  const dot = prog(f, 0, 12, EASE.pop), line = prog(f, 6, 14, EASE.inOut), lab = prog(f, 16, 14);
  const ex = x + dx, ey = y + dy, len = Math.hypot(dx, dy);
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <circle cx={x} cy={y} r={36 * dot} fill="none" stroke={p.accent} strokeWidth={4} opacity={1 - prog(f, 12, 20)} />
        <circle cx={x} cy={y} r={14 * dot} fill={p.accent} />
        <line x1={x} y1={y} x2={x + dx * line} y2={y + dy * line} stroke={p.paper} strokeWidth={5} strokeDasharray={len} />
        <line x1={ex} y1={ey} x2={ex + (dx > 0 ? 1 : -1) * 60 * lab} y2={ey} stroke={p.paper} strokeWidth={5} />
      </svg>
      <div style={{ position: "absolute", top: ey - 46, left: dx > 0 ? ex + 76 : undefined, right: dx > 0 ? undefined : 1080 - ex + 76, background: p.primary, color: p.paper, fontFamily: p.font, fontWeight: 800, fontSize: 44, padding: "14px 28px", whiteSpace: "nowrap", borderRadius: 14, border: `3px solid ${p.accent}`, opacity: lab, transform: `translateX(${(1 - lab) * (dx > 0 ? -40 : 40)}px)`, filter: `blur(${(1 - lab) * 8}px)` }}>{label}</div>
    </AbsoluteFill>
  );
};

/** Big number that counts up, with a ring filling around it. */
export const StatCounter: React.FC<{ p: Palette; value: number; prefix?: string; suffix?: string; label: string; start?: number; dur?: number; decimals?: number }> = ({ p, value, prefix = "", suffix = "", label, start = 0, dur = 40, decimals = 0 }) => {
  const f = useCurrentFrame() - start;
  const c = prog(f, 0, dur, EASE.silk), ring = prog(f, 0, dur, EASE.inOut), lab = prog(f, 10, 16);
  const R = 400, L = 2 * Math.PI * R;
  const num = (value * c).toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <svg width={900} height={900} style={{ position: "absolute", transform: "rotate(-90deg)" }}>
        <circle cx={450} cy={450} r={R} fill="none" stroke={alpha(p.paper, 0.15)} strokeWidth={22} />
        <circle cx={450} cy={450} r={R} fill="none" stroke={p.accent} strokeWidth={22} strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - ring)} />
      </svg>
      <div style={{ fontFamily: p.font, fontWeight: 900, fontSize: 150, color: p.paper, fontVariantNumeric: "tabular-nums", transform: `scale(${0.8 + 0.2 * prog(f, 0, 14, EASE.pop)})` }}>{prefix}{num}{suffix}</div>
      <div style={{ position: "absolute", top: 1460, fontFamily: p.font, fontWeight: 700, fontSize: 48, letterSpacing: "0.12em", textTransform: "uppercase", color: p.paper, opacity: lab, transform: `translateY(${(1 - lab) * 30}px)` }}>{label}</div>
    </AbsoluteFill>
  );
};

/** Marker highlight sweeping behind a word. */
export const MarkerText: React.FC<{ p: Palette; before?: string; word: string; after?: string; start?: number; size?: number }> = ({ p, before = "", word, after = "", start = 0, size = 96 }) => {
  const f = useCurrentFrame() - start;
  const t = prog(f, 0, 14), m = prog(f, 12, 14, EASE.inOut);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", padding: 80 }}>
      <div style={{ fontFamily: p.font, fontWeight: 900, fontSize: size, lineHeight: 1.15, color: p.paper, textAlign: "center", opacity: t, transform: `translateY(${(1 - t) * 40}px)`, filter: `blur(${(1 - t) * 10}px)` }}>
        {before}{" "}
        <span style={{ position: "relative", whiteSpace: "nowrap", color: m > 0.5 ? p.primary : p.paper }}>
          <span style={{ position: "absolute", left: -12, right: -12, top: "8%", bottom: "4%", background: p.accent, transform: `scaleX(${m}) skewX(-8deg)`, transformOrigin: "left", zIndex: -1, borderRadius: 8 }} />
          {word}
        </span>{" "}
        {after}
      </div>
    </AbsoluteFill>
  );
};

/** Typewriter with blinking caret. */
export const Typewriter: React.FC<{ p: Palette; text: string; start?: number; cps?: number; size?: number }> = ({ p, text, start = 0, cps = 22, size = 80 }) => {
  const f = useCurrentFrame() - start;
  const n = Math.max(0, Math.min(text.length, Math.floor((f / 30) * cps)));
  const caret = Math.floor(f / 15) % 2 === 0 || n < text.length;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", padding: 90 }}>
      <div style={{ fontFamily: p.font, fontWeight: 800, fontSize: size, color: p.paper, lineHeight: 1.2, textAlign: "left", width: "100%" }}>
        {text.slice(0, n)}
        <span style={{ display: "inline-block", width: size * 0.08, height: size, background: p.accent, marginLeft: 8, verticalAlign: "-0.15em", opacity: caret ? 1 : 0 }} />
      </div>
    </AbsoluteFill>
  );
};

/** RGB-split glitch title (uses accent + paper only). */
export const GlitchText: React.FC<{ p: Palette; text: string; start?: number; size?: number }> = ({ p, text, start = 0, size = 150 }) => {
  const f = useCurrentFrame() - start;
  const burst = f < 20 || (f % 45 > 38); // intro + periodic hits during hold
  const j = (s: number) => (burst ? (rand(Math.floor(f) * 3 + s) - 0.5) * 40 : 0);
  const base: React.CSSProperties = { position: "absolute", fontFamily: p.font, fontWeight: 900, fontSize: size, letterSpacing: "-0.02em", whiteSpace: "nowrap" };
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: f < 0 ? 0 : 1 }}>
      <div style={{ ...base, color: p.accent, transform: `translate(${j(1)}px,${j(2) / 3}px)`, opacity: burst ? 0.9 : 0 }}>{text}</div>
      <div style={{ ...base, color: p.primary, transform: `translate(${j(3)}px,${j(4) / 3}px)`, opacity: burst ? 0.9 : 0 }}>{text}</div>
      <div style={{ ...base, color: p.paper, clipPath: burst ? `inset(${rand(f) * 60}% 0 ${rand(f + 9) * 30}% 0)` : "none", transform: `translateX(${j(5) / 2}px)` }}>{text}</div>
      {burst ? <div style={{ ...base, color: p.paper, clipPath: `inset(0 0 ${100 - rand(f + 4) * 50}% 0)` }}>{text}</div> : null}
    </AbsoluteFill>
  );
};

/** End card: logo, CTA button with shine, handle. */
export const EndCard: React.FC<{ p: Palette; logoSrc?: string; logoText?: string; cta: string; handle?: string; start?: number }> = ({ p, logoSrc, logoText = "BRAND", cta, handle, start = 0 }) => {
  const f = useCurrentFrame() - start;
  const l = prog(f, 0, 18, EASE.pop), b = prog(f, 10, 16, EASE.pop), h = prog(f, 20, 14);
  const shine = ((f - 30) % 60) / 60;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", gap: 90, flexDirection: "column" }}>
      <div style={{ transform: `scale(${l})`, opacity: l }}>
        {logoSrc ? <Img src={logoSrc} style={{ width: 560 }} /> : <div style={{ fontFamily: p.font, fontWeight: 900, fontSize: 140, color: p.paper }}>{logoText}</div>}
      </div>
      <div style={{ position: "relative", overflow: "hidden", background: p.accent, color: p.paper, fontFamily: p.font, fontWeight: 900, fontSize: 60, padding: "34px 80px", borderRadius: 999, transform: `scale(${b})`, boxShadow: `0 20px 60px ${alpha(p.accent, 0.5)}` }}>
        {cta}
        {f > 30 ? <div style={{ position: "absolute", top: 0, bottom: 0, width: 120, left: `${-20 + shine * 140}%`, background: `linear-gradient(90deg, transparent, ${alpha(p.paper, 0.6)}, transparent)`, transform: "skewX(-20deg)" }} /> : null}
      </div>
      {handle ? <div style={{ fontFamily: p.font, fontWeight: 700, fontSize: 46, color: p.paper, opacity: h, transform: `translateY(${(1 - h) * 20}px)` }}>{handle}</div> : null}
    </AbsoluteFill>
  );
};
