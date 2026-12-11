// Logo reveals (AE "logo sting" templates). Pass a logo image (staticFile) or a wordmark text.
import React from "react";
import { AbsoluteFill, Img, useCurrentFrame, interpolate } from "remotion";
import { Palette, prog, EASE, alpha, rand } from "./palette";

export type LogoVariant = "blur" | "split" | "wipe" | "glitch" | "spin" | "stroke" | "pulse";

type Props = {
  p: Palette;
  variant: LogoVariant;
  src?: string; // logo image
  text?: string; // or a wordmark
  tagline?: string;
  size?: number; // logo width (px) or font size for text
  start?: number;
};

const Mark: React.FC<{ p: Palette; src?: string; text?: string; size: number; color?: string; style?: React.CSSProperties }> = ({ p, src, text, size, color, style }) =>
  src ? (
    <Img src={src} style={{ width: size, ...style }} />
  ) : (
    <div style={{ fontFamily: p.font, fontWeight: 900, fontSize: size * 0.22, letterSpacing: "-0.02em", color: color ?? p.paper, whiteSpace: "nowrap", ...style }}>{text}</div>
  );

export const LogoReveal: React.FC<Props> = ({ p, variant, src, text = "BRAND", tagline, size = 620, start = 0 }) => {
  const f = useCurrentFrame() - start;
  const t = prog(f, 0, 24);
  const tag = prog(f, 22, 16, EASE.silk);

  let body: React.ReactNode;

  if (variant === "blur") {
    body = <Mark p={p} src={src} text={text} size={size} style={{ filter: `blur(${(1 - t) * 40}px)`, opacity: t, transform: `scale(${1.25 - 0.25 * t})` }} />;
  } else if (variant === "split") {
    const g = prog(f, 0, 22, EASE.inOut);
    const half = (top: boolean) => (
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", clipPath: top ? "inset(0 0 50% 0)" : "inset(50% 0 0 0)", transform: `translateX(${(top ? -1 : 1) * (1 - g) * 700}px)` }}>
        <Mark p={p} src={src} text={text} size={size} />
      </div>
    );
    const line = prog(f, 0, 10);
    body = (
      <div style={{ position: "relative", width: 1080, height: 320 }}>
        {half(true)}
        {half(false)}
        <div style={{ position: "absolute", top: "50%", left: "50%", height: 4, width: 900 * line * (1 - prog(f, 18, 10)), transform: "translate(-50%,-50%)", background: p.accent, boxShadow: `0 0 30px ${p.accent}` }} />
      </div>
    );
  } else if (variant === "wipe") {
    const w = prog(f, 0, 26, EASE.inOut);
    body = (
      <div style={{ position: "relative" }}>
        <Mark p={p} src={src} text={text} size={size} style={{ clipPath: `inset(0 ${100 - w * 100}% 0 0)` }} />
        <div style={{ position: "absolute", top: -40, bottom: -40, left: `${w * 100}%`, width: 10, background: p.accent, opacity: 1 - prog(f, 24, 8), boxShadow: `0 0 40px 10px ${alpha(p.accent, 0.7)}` }} />
      </div>
    );
  } else if (variant === "glitch") {
    const on = f < 26;
    const j = (s: number) => (on ? (rand(Math.floor(f / 2) * 7 + s) - 0.5) * 60 * (1 - f / 26) : 0);
    const slices = [0, 1, 2, 3, 4, 5];
    body = (
      <div style={{ position: "relative", opacity: f < 2 ? 0 : 1 }}>
        <Mark p={p} src={src} text={text} size={size} color={p.accent} style={{ position: "absolute", inset: 0, transform: `translate(${j(1)}px,0)`, opacity: on ? 0.8 : 0, mixBlendMode: "screen" }} />
        {slices.map((i) => (
          <div key={i} style={{ position: i === 0 ? "relative" : "absolute", inset: 0, clipPath: `inset(${(i * 100) / 6}% 0 ${100 - ((i + 1) * 100) / 6}% 0)`, transform: `translateX(${j(i + 10)}px)` }}>
            <Mark p={p} src={src} text={text} size={size} />
          </div>
        ))}
      </div>
    );
  } else if (variant === "spin") {
    const s = prog(f, 0, 28, EASE.pop);
    body = <Mark p={p} src={src} text={text} size={size} style={{ transform: `perspective(1400px) rotateY(${(1 - s) * 540}deg) scale(${0.4 + 0.6 * s})`, opacity: prog(f, 0, 6) }} />;
  } else if (variant === "stroke") {
    const d = prog(f, 0, 34, EASE.inOut);
    const fill = prog(f, 26, 14);
    body = (
      <svg width={1000} height={300} viewBox="0 0 1000 300">
        <text x="500" y="200" textAnchor="middle" fontFamily={p.font} fontWeight={900} fontSize={size * 0.22} fill={alpha(p.paper, fill)} stroke={p.accent} strokeWidth={4} strokeDasharray={1800} strokeDashoffset={1800 * (1 - d)}>
          {text}
        </text>
      </svg>
    );
  } else {
    // pulse: rings ripple out, logo settles from the centre
    const rings = [0, 6, 12];
    body = (
      <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
        {rings.map((d) => {
          const r = prog(f, d, 30);
          return <div key={d} style={{ position: "absolute", width: 900 * r, height: 900 * r, borderRadius: "50%", border: `${6 * (1 - r)}px solid ${p.accent}`, opacity: 1 - r }} />;
        })}
        <Mark p={p} src={src} text={text} size={size} style={{ transform: `scale(${0.6 + 0.4 * prog(f, 4, 20, EASE.pop)})`, opacity: prog(f, 4, 8) }} />
      </div>
    );
  }

  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 40 }}>
      {body}
      {tagline ? (
        <div style={{ fontFamily: p.font, fontWeight: 700, fontSize: 44, letterSpacing: "0.3em", color: p.paper, opacity: tag, transform: `translateY(${(1 - tag) * 30}px)`, filter: `blur(${(1 - tag) * 8}px)`, textTransform: "uppercase" }}>{tagline}</div>
      ) : null}
    </AbsoluteFill>
  );
};

/** Exit used by every component: blur + shrink + fade. */
export const useExit = (end: number, dur = 9) => {
  const f = useCurrentFrame();
  const e = interpolate(f, [end - dur, end], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE.in });
  return { opacity: 1 - e, filter: `blur(${e * 16}px)`, transform: `scale(${1 - e * 0.06})` } as React.CSSProperties;
};
