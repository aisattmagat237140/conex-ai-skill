// AE Pack "Keynote" set: Apple / Google-grade restraint. Springs (not tweens), masked type,
// one object morphing into the next, lots of space. Light or dark, brand Palette only.
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, spring, interpolate } from "remotion";
import { Palette, alpha, shade } from "./palette";

const useSpring = (delay: number, cfg: { damping?: number; stiffness?: number; mass?: number } = {}) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: f - delay, fps, config: { damping: 200, stiffness: 120, mass: 1, ...cfg } });
};
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export type Tone = "light" | "dark";
const ink = (p: Palette, tone: Tone) => (tone === "light" ? p.primary : p.paper);
const bgOf = (p: Palette, tone: Tone) => (tone === "light" ? p.paper : shade(p.primary, -0.5));

/** Keynote backdrop: soft vignette gradient (use only when the layer is not transparent). */
export const KeynoteBg: React.FC<{ p: Palette; tone?: Tone }> = ({ p, tone = "dark" }) => (
  <AbsoluteFill style={{ background: tone === "light" ? `radial-gradient(ellipse at 50% 35%, ${p.paper} 0%, ${shade(p.paper, -0.06)} 100%)` : `radial-gradient(ellipse at 50% 35%, ${shade(p.primary, -0.25)} 0%, ${shade(p.primary, -0.7)} 100%)` }} />
);

/** 1. Headline lines rise out of masks, blur-to-sharp, line by line (keynote title). */
export const MaskedHeadline: React.FC<{ p: Palette; lines: string[]; tone?: Tone; size?: number; start?: number; gap?: number; accentLine?: number }> = ({ p, lines, tone = "dark", size = 130, start = 0, gap = 6, accentLine }) => (
  <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
    {lines.map((l, i) => (
      <Line key={i} p={p} text={l} delay={start + i * gap} size={size} color={i === accentLine ? p.accent : ink(p, tone)} />
    ))}
  </AbsoluteFill>
);
const Line: React.FC<{ p: Palette; text: string; delay: number; size: number; color: string }> = ({ p, text, delay, size, color }) => {
  const s = useSpring(delay, { damping: 200, stiffness: 90 });
  return (
    <div style={{ overflow: "hidden", padding: "0 20px", lineHeight: 1.08 }}>
      <div style={{ fontFamily: p.font, fontWeight: 700, fontSize: size, letterSpacing: "-0.045em", color, transform: `translateY(${(1 - s) * 110}%)`, filter: `blur(${(1 - s) * 12}px)`, opacity: interpolate(s, [0, 0.4], [0, 1], clamp) }}>{text}</div>
    </div>
  );
};

/** 2. Big product word in metallic gradient with a slow light sweep ("Pro" title). */
export const ShineTitle: React.FC<{ p: Palette; text: string; sub?: string; start?: number; size?: number }> = ({ p, text, sub, start = 0, size = 230 }) => {
  const f = useCurrentFrame() - start;
  const s = useSpring(start, { damping: 200, stiffness: 60 });
  const sweep = interpolate(f, [10, 70], [-60, 160], clamp);
  const sub2 = useSpring(start + 18, { damping: 200, stiffness: 80 });
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 24 }}>
      <div
        style={{
          fontFamily: p.font, fontWeight: 800, fontSize: size, letterSpacing: "-0.05em", lineHeight: 1,
          backgroundImage: `linear-gradient(110deg, ${shade(p.paper, -0.45)} 0%, ${shade(p.paper, -0.15)} ${sweep - 20}%, ${p.paper} ${sweep}%, ${shade(p.accent, 0.4)} ${sweep + 8}%, ${shade(p.paper, -0.2)} ${sweep + 25}%, ${shade(p.paper, -0.5)} 100%)`,
          WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent",
          transform: `scale(${1.18 - 0.18 * s})`, filter: `blur(${(1 - s) * 24}px)`, opacity: s,
        }}
      >
        {text}
      </div>
      {sub ? <div style={{ fontFamily: p.font, fontWeight: 500, fontSize: 52, letterSpacing: "-0.01em", color: shade(p.paper, -0.3), opacity: sub2, transform: `translateY(${(1 - sub2) * 24}px)` }}>{sub}</div> : null}
    </AbsoluteFill>
  );
};

/** 3. Bento grid: tiles spring into place one by one, each with a big stat. */
export type Tile = { big: string; small: string; col: number; row: number; w: number; h: number; accent?: boolean };
export const BentoGrid: React.FC<{ p: Palette; tiles: Tile[]; tone?: Tone; start?: number }> = ({ p, tiles, tone = "dark", start = 0 }) => {
  const cell = 230, g = 24, x0 = (1080 - (4 * cell + 3 * g)) / 2, y0 = 420;
  return (
    <AbsoluteFill>
      {tiles.map((t, i) => <BentoTile key={i} p={p} t={t} tone={tone} delay={start + i * 4} x={x0 + t.col * (cell + g)} y={y0 + t.row * (cell + g)} w={t.w * cell + (t.w - 1) * g} h={t.h * cell + (t.h - 1) * g} />)}
    </AbsoluteFill>
  );
};
const BentoTile: React.FC<{ p: Palette; t: Tile; tone: Tone; delay: number; x: number; y: number; w: number; h: number }> = ({ p, t, tone, delay, x, y, w, h }) => {
  const s = useSpring(delay, { damping: 26, stiffness: 140 });
  const txt = useSpring(delay + 6, { damping: 200 });
  const bg = t.accent ? p.accent : tone === "light" ? shade(p.paper, -0.05) : alpha(p.paper, 0.07);
  const fg = t.accent ? p.paper : ink(p, tone);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 44, background: bg, border: tone === "dark" && !t.accent ? `1px solid ${alpha(p.paper, 0.12)}` : "none", transform: `translateY(${(1 - s) * 80}px) scale(${0.9 + 0.1 * s})`, opacity: interpolate(s, [0, 0.3], [0, 1], clamp), padding: 34, display: "flex", flexDirection: "column", justifyContent: "flex-end", overflow: "hidden" }}>
      <div style={{ fontFamily: p.font, fontWeight: 700, fontSize: Math.min(h, w) > 300 ? 120 : 72, letterSpacing: "-0.04em", color: fg, lineHeight: 1, opacity: txt, transform: `translateY(${(1 - txt) * 20}px)` }}>{t.big}</div>
      <div style={{ fontFamily: p.font, fontWeight: 500, fontSize: 30, color: alpha(fg === p.paper ? p.paper : p.primary, 0.65), marginTop: 10, opacity: txt }}>{t.small}</div>
    </div>
  );
};

/** 4. Island morph: a black pill breathes open into a live notification and closes (springs, no overshoot on close). */
export const IslandMorph: React.FC<{ p: Palette; title: string; detail: string; start?: number; hold?: number }> = ({ p, title, detail, start = 0, hold = 50 }) => {
  const open = useSpring(start + 8, { damping: 18, stiffness: 160 });
  const openH = useSpring(start + 11, { damping: 20, stiffness: 140 });
  const close = useSpring(start + 8 + hold, { damping: 200, stiffness: 160 });
  const ow = open - close, oh = openH - close;
  const W = 250 + ow * 650, H = 74 + oh * 230, R = 40 + oh * 30;
  const c = interpolate(ow, [0.6, 1], [0, 1], clamp);
  const f = useCurrentFrame() - start;
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ position: "absolute", top: 140, width: W, height: H, borderRadius: R, background: "#000", boxShadow: `0 30px 80px ${alpha("#000000", 0.35)}`, overflow: "hidden", display: "flex", alignItems: "center", gap: 30, padding: "0 40px", boxSizing: "border-box" }}>
        <div style={{ width: 120 * c, height: 120 * c, borderRadius: 30, background: `linear-gradient(135deg, ${shade(p.accent, 0.3)}, ${p.accent})`, flexShrink: 0, opacity: c }} />
        <div style={{ opacity: c, transform: `translateY(${(1 - c) * 12}px)`, filter: `blur(${(1 - c) * 6}px)`, whiteSpace: "nowrap" }}>
          <div style={{ fontFamily: p.font, fontWeight: 700, fontSize: 46, color: "#fff" }}>{title}</div>
          <div style={{ fontFamily: p.font, fontWeight: 500, fontSize: 34, color: alpha("#FFFFFF", 0.6) }}>{detail}</div>
          <div style={{ marginTop: 18, height: 8, width: 420, borderRadius: 4, background: alpha("#FFFFFF", 0.15) }}>
            <div style={{ height: 8, borderRadius: 4, width: 420 * interpolate(f, [20, 20 + hold], [0, 1], clamp), background: p.accent }} />
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** 5. Material container transform: a card grows into a full-screen surface, content cross-fades. */
export const ContainerTransform: React.FC<{ p: Palette; label: string; heading: string; body: string; start?: number; tone?: Tone }> = ({ p, label, heading, body, start = 0, tone = "light" }) => {
  const enter = useSpring(start, { damping: 200, stiffness: 120 });
  const grow = useSpring(start + 24, { damping: 200, stiffness: 70 });
  const surf = tone === "light" ? p.paper : shade(p.primary, -0.2);
  const l = interpolate(grow, [0, 1], [190, 0]), t = interpolate(grow, [0, 1], [1180, 0]);
  const w = interpolate(grow, [0, 1], [700, 1080]), h = interpolate(grow, [0, 1], [260, 1920]);
  const r = interpolate(grow, [0, 1], [48, 0]);
  const a = interpolate(grow, [0, 0.35], [1, 0], clamp), b = interpolate(grow, [0.55, 1], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: l, top: t + (1 - enter) * 120, width: w, height: h, borderRadius: r, background: surf, opacity: enter, boxShadow: `0 ${30 * (1 - grow)}px 80px ${alpha("#000000", 0.25 * (1 - grow))}`, overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", gap: 36, padding: "0 50px", opacity: a }}>
          <div style={{ width: 150, height: 150, borderRadius: 40, background: p.accent }} />
          <div style={{ fontFamily: p.font, fontWeight: 700, fontSize: 56, color: ink(p, tone) }}>{label}</div>
        </div>
        <div style={{ position: "absolute", left: 90, right: 90, top: 520, opacity: b, transform: `translateY(${(1 - b) * 40}px)` }}>
          <div style={{ width: 220, height: 220, borderRadius: 60, background: p.accent, marginBottom: 70 }} />
          <div style={{ fontFamily: p.font, fontWeight: 700, fontSize: 110, letterSpacing: "-0.04em", lineHeight: 1.05, color: ink(p, tone) }}>{heading}</div>
          <div style={{ fontFamily: p.font, fontWeight: 400, fontSize: 46, lineHeight: 1.35, color: alpha(ink(p, tone), 0.6), marginTop: 40 }}>{body}</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** 6. Dots to word (Google-style): brand dots bounce in rhythm, then stretch into pills that become the word. */
export const DotsToWord: React.FC<{ p: Palette; word: string; start?: number; tone?: Tone }> = ({ p, word, start = 0, tone = "dark" }) => {
  const f = useCurrentFrame() - start;
  const { fps } = useVideoConfig();
  const cols = [p.accent, shade(p.accent, 0.45), ink(p, tone), shade(p.accent, -0.3)];
  const morph = spring({ frame: f - 48, fps, config: { damping: 200, stiffness: 90 } });
  const wordIn = spring({ frame: f - 60, fps, config: { damping: 200, stiffness: 90 } });
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div style={{ display: "flex", gap: 34 * (1 - morph) + 8, opacity: 1 - wordIn }}>
        {cols.map((c, i) => {
          const enter = spring({ frame: f - i * 3, fps, config: { damping: 12, stiffness: 180 } });
          const bounce = f > 14 && morph < 0.05 ? Math.max(0, Math.sin((f - 14) / 4.5 - i * 0.8)) * -70 : 0;
          return <div key={i} style={{ width: 70 + morph * 130, height: 70, borderRadius: 35, background: c, transform: `translateY(${bounce + (1 - enter) * 80}px) scale(${enter})` }} />;
        })}
      </div>
      <div style={{ position: "absolute", fontFamily: p.font, fontWeight: 700, fontSize: 170, letterSpacing: "-0.04em", color: ink(p, tone), opacity: wordIn, transform: `scale(${0.92 + 0.08 * wordIn})`, filter: `blur(${(1 - wordIn) * 14}px)` }}>{word}</div>
    </AbsoluteFill>
  );
};

/** 7. Phone reveal: device rises and settles in perspective, UI cards stack in on its screen. */
export const PhoneReveal: React.FC<{ p: Palette; rows?: string[]; start?: number }> = ({ p, rows = ["Today", "Activity", "Rewards", "Settings"], start = 0 }) => {
  const s = useSpring(start, { damping: 200, stiffness: 50 });
  const f = useCurrentFrame() - start;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", perspective: 2400 }}>
      <div style={{ width: 560, height: 1160, borderRadius: 96, background: "#0B0B0C", padding: 18, boxShadow: `0 80px 160px ${alpha("#000000", 0.45)}, inset 0 0 0 3px ${alpha("#FFFFFF", 0.18)}`, transform: `translateY(${(1 - s) * 900}px) rotateX(${(1 - s) * 40}deg) rotateY(${(1 - s) * -18 + Math.sin(f / 60) * 3}deg)` }}>
        <div style={{ width: "100%", height: "100%", borderRadius: 80, background: p.paper, overflow: "hidden", position: "relative", padding: "120px 34px 0" }}>
          <div style={{ position: "absolute", top: 24, left: "50%", transform: "translateX(-50%)", width: 170, height: 50, borderRadius: 25, background: "#000" }} />
          <div style={{ fontFamily: p.font, fontWeight: 700, fontSize: 64, letterSpacing: "-0.03em", color: p.primary, marginBottom: 30 }}>{rows[0]}</div>
          {rows.map((r, i) => {
            const k = spring({ frame: f - 30 - i * 5, fps: 30, config: { damping: 200, stiffness: 120 } });
            return (
              <div key={i} style={{ height: i === 0 ? 300 : 150, borderRadius: 36, marginBottom: 22, background: i === 0 ? `linear-gradient(135deg, ${shade(p.accent, 0.25)}, ${p.accent})` : shade(p.paper, -0.05), transform: `translateY(${(1 - k) * 60}px)`, opacity: k, display: "flex", alignItems: "flex-end", padding: 28, boxSizing: "border-box", fontFamily: p.font, fontWeight: 600, fontSize: 36, color: i === 0 ? p.paper : p.primary }}>{i === 0 ? "" : r}</div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** 8. Spec list: thin hairline draws, each spec counts up and lands (keynote "tech specs"). */
export type Spec = { value: number; unit: string; label: string; decimals?: number };
export const SpecList: React.FC<{ p: Palette; specs: Spec[]; tone?: Tone; start?: number }> = ({ p, specs, tone = "dark", start = 0 }) => {
  const f = useCurrentFrame() - start;
  return (
    <AbsoluteFill style={{ justifyContent: "center", padding: "0 110px" }}>
      {specs.map((s, i) => {
        const d = i * 8;
        const k = spring({ frame: f - d, fps: 30, config: { damping: 200, stiffness: 100 } });
        const line = interpolate(f, [d, d + 22], [0, 1], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 3) });
        const v = (s.value * interpolate(f, [d, d + 36], [0, 1], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 4) })).toFixed(s.decimals ?? 0);
        return (
          <div key={i} style={{ padding: "44px 0", position: "relative" }}>
            <div style={{ position: "absolute", top: 0, left: 0, height: 2, width: `${line * 100}%`, background: alpha(ink(p, tone), 0.25) }} />
            <div style={{ display: "flex", alignItems: "baseline", gap: 16, opacity: k, transform: `translateY(${(1 - k) * 30}px)` }}>
              <span style={{ fontFamily: p.font, fontWeight: 700, fontSize: 140, letterSpacing: "-0.05em", color: i === 0 ? p.accent : ink(p, tone), fontVariantNumeric: "tabular-nums" }}>{v}</span>
              <span style={{ fontFamily: p.font, fontWeight: 600, fontSize: 60, color: ink(p, tone) }}>{s.unit}</span>
            </div>
            <div style={{ fontFamily: p.font, fontWeight: 500, fontSize: 38, color: alpha(ink(p, tone), 0.6), opacity: k }}>{s.label}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** 9. "One more thing": huge word scales down from the camera into place, everything else hushed. */
export const DepthIntro: React.FC<{ p: Palette; small: string; big: string; start?: number; tone?: Tone }> = ({ p, small, big, start = 0, tone = "dark" }) => {
  const a = useSpring(start, { damping: 200, stiffness: 80 });
  const b = useSpring(start + 26, { damping: 200, stiffness: 45 });
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 30 }}>
      <div style={{ fontFamily: p.font, fontWeight: 500, fontSize: 54, color: alpha(ink(p, tone), 0.6), opacity: a * (1 - b * 0.3), transform: `translateY(${(1 - a) * 20 - b * 10}px)` }}>{small}</div>
      <div style={{ fontFamily: p.font, fontWeight: 800, fontSize: 200, letterSpacing: "-0.05em", color: ink(p, tone), transform: `scale(${interpolate(b, [0, 1], [6, 1])})`, opacity: interpolate(b, [0, 0.25], [0, 1], clamp), filter: `blur(${(1 - b) * 30}px)` }}>{big}</div>
    </AbsoluteFill>
  );
};

/** 10. Spotlight: the line sits almost dark, a soft light passes and leaves the key word lit. */
export const SpotlightLine: React.FC<{ p: Palette; text: string; lit: string; start?: number; size?: number }> = ({ p, text, lit, start = 0, size = 120 }) => {
  const f = useCurrentFrame() - start;
  const x = interpolate(f, [0, 50], [-20, 120], { ...clamp, easing: (t) => t * t * (3 - 2 * t) });
  const settle = interpolate(f, [45, 70], [0, 1], clamp);
  const words = text.split(" ");
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", padding: 90 }}>
      <div style={{ fontFamily: p.font, fontWeight: 700, fontSize: size, letterSpacing: "-0.04em", lineHeight: 1.1, textAlign: "center", backgroundImage: `radial-gradient(circle at ${x}% 50%, ${p.paper} 0%, ${alpha(p.paper, 0.9)} 12%, ${alpha(p.paper, 0.14 + 0.5 * settle)} 32%)`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>
        {words.map((w, i) => (
          <span key={i} style={w === lit ? { color: settle > 0 ? alpha(p.accent, settle) : "transparent", WebkitTextFillColor: settle > 0 ? alpha(p.accent, settle) : undefined } : undefined}>{w}{i < words.length - 1 ? " " : ""}</span>
        ))}
      </div>
    </AbsoluteFill>
  );
};

export { bgOf as keynoteBg };
