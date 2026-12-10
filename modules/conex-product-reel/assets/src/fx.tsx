import React from "react";
import { AbsoluteFill, Easing, Img, OffthreadVideo, Sequence, interpolate, useCurrentFrame } from "remotion";
import { LIME, clamp, ease } from "./ProductExplainer";

// Transition + liveliness kit for full-screen stills.
export type Fx = "whipL" | "whipR" | "whipU" | "zoom" | "iris" | "wipe" | "scan" | "flash" | "fade" | "none";

const DIAG = 1558; // clip-path circle % reference for 1080x1920

/** A full-screen layer that transitions in over whatever is below it, and optionally out again. */
export const Layer: React.FC<{ from: number; to: number; enter?: Fx; exit?: Fx; d?: number; children: React.ReactNode }> = ({
  from,
  to,
  enter = "none",
  exit,
  d = 10,
  children,
}) => {
  const frame = useCurrentFrame();
  if (frame < from || frame >= to) return null;
  const pi = enter === "none" ? 1 : interpolate(frame, [from, from + d], [0, 1], { ...clamp, easing: ease });
  const po = exit ? interpolate(frame, [to - d, to], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) }) : 0;
  const q = 1 - pi;
  let tf = "";
  let op = 1;
  let clip: string | undefined;
  let blur = 0;
  let accent: React.ReactNode = null;
  const band = (x: number) => (
    <AbsoluteFill style={{ background: LIME, clipPath: `polygon(${x}% 0, ${x + 9}% 0, ${x - 26}% 100%, ${x - 35}% 100%)`, boxShadow: `0 0 60px ${LIME}` }} />
  );
  const ring = (r: number) => (
    <div style={{ position: "absolute", left: 540 - r, top: 922 - r, width: r * 2, height: r * 2, borderRadius: "50%", border: `12px solid ${LIME}`, boxSizing: "border-box", boxShadow: `0 0 50px ${LIME}` }} />
  );
  const line = (y: number) => <div style={{ position: "absolute", left: 0, right: 0, top: `${y}%`, height: 10, marginTop: -5, background: LIME, boxShadow: `0 0 60px 18px ${LIME}` }} />;

  if (pi < 1) {
    if (enter === "whipL") tf = `translateX(${q * 100}%)`;
    if (enter === "whipR") tf = `translateX(${-q * 100}%)`;
    if (enter === "whipU") tf = `translateY(${q * 100}%)`;
    if (enter.startsWith("whip")) blur = Math.sin(Math.PI * pi) * 22;
    if (enter === "zoom") {
      tf = `scale(${1 + q * 0.9})`;
      op = Math.min(1, pi * 2.5);
      blur = q * 18;
    }
    if (enter === "flash") tf = `scale(${1 + q * 0.14})`;
    if (enter === "fade") op = pi;
    if (enter === "iris") {
      clip = `circle(${pi * 78}% at 50% 48%)`;
      accent = ring((pi * 78 * DIAG) / 100);
    }
    if (enter === "wipe") {
      const x = -10 + pi * 150;
      clip = `polygon(0 0, ${x}% 0, ${x - 35}% 100%, 0 100%)`;
      accent = band(x);
    }
    if (enter === "scan") {
      clip = `inset(0 0 ${q * 100}% 0)`;
      accent = line(pi * 100);
    }
  } else if (po > 0 && exit) {
    if (exit === "whipL") tf = `translateX(${-po * 100}%)`;
    if (exit === "whipR") tf = `translateX(${po * 100}%)`;
    if (exit === "whipU") tf = `translateY(${-po * 100}%)`;
    if (exit.startsWith("whip")) blur = Math.sin(Math.PI * po) * 22;
    if (exit === "zoom") {
      tf = `scale(${1 + po * 0.9})`;
      op = 1 - po;
      blur = po * 18;
    }
    if (exit === "flash" || exit === "fade") op = 1 - po;
    if (exit === "iris") {
      clip = `circle(${(1 - po) * 78}% at 50% 48%)`;
      accent = ring(((1 - po) * 78 * DIAG) / 100);
    }
    if (exit === "wipe") {
      const x = -10 + po * 150;
      clip = `polygon(${x}% 0, 100% 0, 100% 100%, ${x - 35}% 100%)`;
      accent = band(x - 9);
    }
    if (exit === "scan") {
      clip = `inset(${po * 100}% 0 0 0)`;
      accent = line(po * 100);
    }
  }
  return (
    <>
      <AbsoluteFill style={{ transform: tf || undefined, opacity: op, clipPath: clip, filter: blur > 0.5 ? `blur(${blur}px)` : undefined, overflow: "hidden", background: "#000" }}>
        {children}
      </AbsoluteFill>
      {enter === "flash" && pi < 1 ? <AbsoluteFill style={{ background: "#fff", opacity: q * 0.8 }} /> : null}
      {accent ? <AbsoluteFill>{accent}</AbsoluteFill> : null}
    </>
  );
};

/** Still with a camera move that starts fast and settles (so every cut lands with energy). */
export const Still: React.FC<{ src: string; from: number; to: number; z: [number, number]; origin?: string; drift?: [number, number] }> = ({
  src,
  from,
  to,
  z,
  origin = "50% 50%",
  drift = [0, 0],
}) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [from, to], [0, 1], { ...clamp, easing: Easing.out(Easing.quad) });
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Img
        src={src}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transformOrigin: origin,
          transform: `translate(${drift[0] * t}px, ${drift[1] * t}px) scale(${z[0] + (z[1] - z[0]) * t})`,
        }}
      />
    </AbsoluteFill>
  );
};

/** A generated clip, muted, starting on `from`, with a slight settle so the cut lands. */
export const Clip: React.FC<{ src: string; from: number; skip?: number }> = ({ src, from, skip = 0 }) => {
  const frame = useCurrentFrame();
  const z = interpolate(frame, [from, from + 14], [1.06, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill style={{ overflow: "hidden", transform: `scale(${z})` }}>
      <Sequence from={from} layout="none">
        <OffthreadVideo src={src} muted trimBefore={skip} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </Sequence>
    </AbsoluteFill>
  );
};

const rnd = (i: number, k: number) => ((i * 0.61803398875 + k * 0.3247) * 7.13) % 1;

export const Particles: React.FC<{ kind: "embers" | "frost" | "dust"; n?: number }> = ({ kind, n = 34 }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ mixBlendMode: "screen", pointerEvents: "none" }}>
      {Array.from({ length: n }).map((_, i) => {
        const speed = (kind === "dust" ? 0.0012 : 0.004) * (0.5 + rnd(i, 1));
        const cycle = (rnd(i, 2) + frame * speed) % 1;
        const y = kind === "frost" ? cycle * 2000 - 40 : (1 - cycle) * 2000 - 40;
        const x = rnd(i, 3) * 1080 + Math.sin(frame / (14 + rnd(i, 4) * 20) + i) * (kind === "dust" ? 30 : 50);
        const size = kind === "dust" ? 14 + rnd(i, 5) * 36 : 4 + rnd(i, 5) * 9;
        const color = kind === "embers" ? "rgba(255,150,50,0.9)" : kind === "frost" ? "rgba(225,245,255,0.9)" : i % 3 ? "rgba(255,255,255,0.16)" : "rgba(202,253,45,0.22)";
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: size,
              height: size,
              borderRadius: "50%",
              background: color,
              filter: `blur(${kind === "dust" ? 6 : 1}px)`,
              opacity: Math.sin(Math.PI * cycle),
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** One pass of a soft diagonal light across the frame. */
export const Sweep: React.FC<{ at: number; dur?: number }> = ({ at, dur = 18 }) => {
  const frame = useCurrentFrame();
  if (frame < at || frame > at + dur) return null;
  const x = interpolate(frame, [at, at + dur], [-30, 130]);
  return (
    <AbsoluteFill
      style={{ background: `linear-gradient(105deg, transparent ${x - 16}%, rgba(255,255,255,0.38) ${x}%, transparent ${x + 16}%)`, mixBlendMode: "screen" }}
    />
  );
};

export const Sparkle: React.FC<{ at: number; x: number; y: number; size?: number }> = ({ at, x, y, size = 90 }) => {
  const frame = useCurrentFrame();
  const t = (frame - at) / 16;
  if (t < 0 || t > 1) return null;
  const s = Math.sin(Math.PI * t);
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      style={{ position: "absolute", left: x - size / 2, top: y - size / 2, transform: `scale(${s}) rotate(${t * 90}deg)`, filter: "drop-shadow(0 0 12px #fff)" }}
    >
      <path d="M12 0 C12.8 8 16 11.2 24 12 C16 12.8 12.8 16 12 24 C11.2 16 8 12.8 0 12 C8 11.2 11.2 8 12 0Z" fill="#fff" />
    </svg>
  );
};

/** Short decaying camera shake at each of `hits`. */
export const useShake = (hits: number[], amp = 14) => {
  const frame = useCurrentFrame();
  for (const h of hits) {
    const k = frame - h;
    if (k >= 0 && k < 8) {
      const a = (1 - k / 8) * amp;
      return `translate(${Math.sin(k * 2.4) * a}px, ${Math.cos(k * 3.1) * a}px)`;
    }
  }
  return undefined;
};
