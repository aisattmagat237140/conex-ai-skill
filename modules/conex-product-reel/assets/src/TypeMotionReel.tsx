import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  Easing,
} from "remotion";
import { loadFont } from "@remotion/google-fonts/PlusJakartaSans";

const { fontFamily } = loadFont("normal", { weights: ["500", "700", "800"], subsets: ["latin"] });

// Client brand: navy sampled from the logo, gold as the single accent.
const NAVY = "#0D1E4D";
const GOLD = "#D9A63A";
const GOLD_LIGHT = "#F2C766";

const FPS = 30;
const VO_OFFSET = 6; // voice starts 0.2 s in
// Seconds on the voice track -> composition frame. LEAD pops text 2 frames before the syllable.
const LEAD = 2;
const at = (s: number) => Math.round(s * FPS) + VO_OFFSET - LEAD;
const F = (s: number) => Math.round(s * FPS) + VO_OFFSET;

const P = (f: string) => staticFile(`type-motion/${f}`);

// Shot cuts sit inside the voice's own pauses (measured with silencedetect).
const SHOTS = [
  { src: "gen/exterior-pushin.mp4", from: 0, to: F(3.9), startAt: 0 },
  { src: "gen/interior-glide.mp4", from: F(3.9), to: F(8.5), startAt: 0 },
  { src: "gen/cr-reveal.mp4", from: F(8.5), to: F(10.75), startAt: 12 },
  { src: "gen/drone.mp4", from: F(10.75), to: F(12.5), startAt: 75 },
  { src: "gen/facade-crane.mp4", from: F(12.5), to: F(16.4), startAt: 0 },
];
const END_START = F(16.2);
export const TYPE_MOTION_DURATION = END_START + 96;

const XF = 9; // transition overlap in frames

// ---------- Shots ----------
const Shot: React.FC<{ src: string; dur: number; startAt: number; first: boolean }> = ({ src, dur, startAt, first }) => {
  const f = useCurrentFrame();
  const inP = first ? 1 : interpolate(f, [0, XF], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const scale = interpolate(f, [0, dur + XF], [1.0, 1.07]) * interpolate(inP, [0, 1], [1.14, 1]);
  const blur = interpolate(inP, [0, 1], [18, 0]);
  return (
    <AbsoluteFill style={{ opacity: inP, transform: `scale(${scale})`, filter: `blur(${blur}px)` }}>
      <OffthreadVideo src={P(src)} muted startFrom={startAt} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </AbsoluteFill>
  );
};

// Soft white veil at the top so navy type always reads, plus a light vignette.
const Grade: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(180deg, rgba(255,255,255,0.92) 0%, rgba(255,255,255,0.78) 18%, rgba(255,255,255,0.35) 34%, rgba(255,255,255,0) 46%)",
      }}
    />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 60%, rgba(0,0,0,0) 55%, rgba(13,30,77,0.28) 100%)" }} />
  </AbsoluteFill>
);

// ---------- Type ----------
type Kind = "small" | "big" | "gold";
type W = { text: string; t: number };
type LineSpec = { kind: Kind; words: W[] };

const SIZE: Record<Kind, number> = { small: 54, big: 118, gold: 104 };

// One word: blur + rise + spring scale. Big words stagger letter by letter.
const Word: React.FC<{ w: W; kind: Kind; exitAt: number }> = ({ w, kind, exitAt }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const start = at(w.t);
  const exit = interpolate(f, [exitAt - 6, exitAt], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.cubic) });
  const letters = kind === "small" ? [w.text] : w.text.split("");
  return (
    <span style={{ display: "inline-block", whiteSpace: "pre" }}>
      {letters.map((ch, i) => {
        const s = start + (kind === "small" ? 0 : i * 1.1);
        const p = spring({ frame: f - s, fps, config: { damping: 16, stiffness: 170, mass: 0.7 } });
        const o = interpolate(f - s, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const blur = interpolate(f - s, [0, 8], [16, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) + exit * 14;
        const y = interpolate(p, [0, 1], [kind === "small" ? 26 : 70, 0]) - exit * 40;
        const sc = interpolate(p, [0, 1], [0.86, 1]);
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              opacity: o * (1 - exit),
              filter: `blur(${blur}px)`,
              transform: `translateY(${y}px) scale(${sc})`,
            }}
          >
            {ch}
          </span>
        );
      })}
    </span>
  );
};

const Line: React.FC<{ spec: LineSpec; exitAt: number }> = ({ spec, exitAt }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const size = SIZE[spec.kind];
  const first = at(spec.words[0].t);
  const words = spec.words.map((w, i) => (
    <React.Fragment key={i}>
      {i > 0 ? " " : ""}
      <Word w={w} kind={spec.kind} exitAt={exitAt} />
    </React.Fragment>
  ));
  if (spec.kind === "gold") {
    // Gold bar swipes in left-to-right behind the word, then the word lands on it.
    const bar = spring({ frame: f - (first - 3), fps, config: { damping: 20, stiffness: 140 } });
    const exit = interpolate(f, [exitAt - 6, exitAt], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    return (
      <div style={{ position: "relative", display: "inline-block", margin: "10px 0 6px" }}>
        <div
          style={{
            position: "absolute",
            inset: "4px -26px",
            borderRadius: 18,
            background: `linear-gradient(100deg, ${GOLD} 0%, ${GOLD_LIGHT} 50%, ${GOLD} 100%)`,
            transform: `scaleX(${bar * exit})`,
            transformOrigin: "left center",
            boxShadow: `0 18px 40px rgba(217,166,58,${0.35 * bar * exit})`,
          }}
        />
        <div style={{ position: "relative", fontSize: size, fontWeight: 800, color: NAVY, letterSpacing: -2, lineHeight: 1.08 }}>{words}</div>
      </div>
    );
  }
  return (
    <div
      style={{
        fontSize: size,
        fontWeight: spec.kind === "big" ? 800 : 600,
        color: NAVY,
        letterSpacing: spec.kind === "big" ? -3 : -0.5,
        lineHeight: spec.kind === "big" ? 1.02 : 1.2,
        textTransform: spec.kind === "small" ? "none" : "uppercase",
      }}
    >
      {words}
    </div>
  );
};

const Block: React.FC<{ lines: LineSpec[]; exitAt: number; children?: React.ReactNode }> = ({ lines, exitAt, children }) => (
  <AbsoluteFill style={{ alignItems: "center", paddingTop: 210, fontFamily, textAlign: "center" }}>
    {lines.map((l, i) => (
      <Line key={i} spec={l} exitAt={exitAt} />
    ))}
    {children}
  </AbsoluteFill>
);

// Headline blocks, timed to the measured words (seconds on the voice track).
const BLOCKS: { from: number; to: number; lines: LineSpec[] }[] = [
  {
    from: 0,
    to: F(3.85),
    lines: [
      { kind: "small", words: [{ text: "Gusto n'yo na", t: 0.03 }, { text: "ba ng", t: 0.67 }] },
      { kind: "big", words: [{ text: "SARILING", t: 1.2 }] },
      { kind: "gold", words: [{ text: "ESPASYO", t: 2.0 }] },
      { kind: "small", words: [{ text: "bilang", t: 2.55 }, { text: "pamilya?", t: 3.05 }] },
    ],
  },
  {
    from: F(3.9),
    to: F(6.75),
    lines: [
      { kind: "small", words: [{ text: "Gusto mo", t: 4.0 }, { text: "nang", t: 4.57 }] },
      { kind: "big", words: [{ text: "MAGLUTO", t: 4.9 }] },
      { kind: "small", words: [{ text: "ng sarili", t: 5.48 }, { text: "mong", t: 6.09 }] },
      { kind: "gold", words: [{ text: "ULAM", t: 6.3 }] },
    ],
  },
  {
    from: F(6.8),
    to: F(8.5),
    lines: [
      { kind: "small", words: [{ text: "sa sarili", t: 6.89 }, { text: "mong", t: 7.26 }] },
      { kind: "gold", words: [{ text: "KUSINA", t: 7.72 }] },
    ],
  },
  {
    from: F(8.5),
    to: F(10.75),
    lines: [
      { kind: "small", words: [{ text: "Hindi", t: 9.0 }, { text: "kailangang", t: 9.38 }] },
      { kind: "big", words: [{ text: "MAYAMAN.", t: 10.15 }] },
    ],
  },
  {
    from: F(10.75),
    to: F(12.5),
    lines: [
      { kind: "small", words: [{ text: "Alamin", t: 10.92 }, { text: "kung", t: 11.45 }] },
      { kind: "big", words: [{ text: "PASOK", t: 11.78 }, { text: "KA.", t: 12.22 }] },
    ],
  },
  {
    from: F(12.5),
    to: F(16.25),
    lines: [
      { kind: "small", words: [{ text: "Message us", t: 12.72 }, { text: "para sa", t: 13.45 }] },
      { kind: "gold", words: [{ text: "FREE", t: 13.96 }, { text: "SITE", t: 14.3 }, { text: "VISIT", t: 14.62 }] },
      { kind: "small", words: [{ text: "sa", t: 15.04 }] },
      { kind: "big", words: [{ text: "SAN", t: 15.24 }, { text: "PABLO", t: 15.5 }] },
    ],
  },
];

// 1,000+ PAMILYA NA counter pill on the drone shot.
const Counter: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const start = F(11.0) - F(10.75);
  const p = spring({ frame: f - start, fps, config: { damping: 15, stiffness: 150 } });
  const n = Math.round(interpolate(f - start, [0, 26], [0, 1000], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) }));
  const end = F(12.5) - F(10.75);
  const exit = interpolate(f, [end - 6, end], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div
      style={{
        marginTop: 34,
        display: "flex",
        alignItems: "center",
        gap: 18,
        padding: "18px 34px",
        borderRadius: 999,
        background: NAVY,
        boxShadow: "0 24px 60px rgba(13,30,77,0.45)",
        opacity: interpolate(p, [0, 1], [0, 1]) * (1 - exit),
        transform: `translateY(${interpolate(p, [0, 1], [40, 0]) - exit * 30}px) scale(${interpolate(p, [0, 1], [0.8, 1])})`,
        filter: `blur(${exit * 10}px)`,
      }}
    >
      <span style={{ fontSize: 64, fontWeight: 800, color: GOLD_LIGHT, fontVariantNumeric: "tabular-nums", letterSpacing: -1 }}>
        {n.toLocaleString("en-US")}+
      </span>
      <span style={{ fontSize: 40, fontWeight: 700, color: "white", letterSpacing: 1 }}>PAMILYA NA</span>
    </div>
  );
};

// Small brand mark that sits at the very top through the reel.
const TopLogo: React.FC = () => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 12, END_START - 8, END_START], [0, 1, 1, 0], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 92 }}>
      <Img src={P("logo-navy.png")} style={{ width: 230, opacity: o }} />
    </AbsoluteFill>
  );
};

// ---------- End card ----------
const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const bg = interpolate(f, [0, 10], [0, 1], { extrapolateRight: "clamp" });
  const rings = [0, 6, 12].map((d) => {
    const t = interpolate(f - 6 - d, [0, 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
    return { r: 40 + t * 900, o: (1 - t) * (t > 0 ? 0.55 : 0) };
  });
  const dot = spring({ frame: f - 4, fps, config: { damping: 12, stiffness: 160 } });
  const logo = spring({ frame: f - 16, fps, config: { damping: 15, stiffness: 120 } });
  const dotOut = interpolate(f, [14, 22], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const tag = spring({ frame: f - 30, fps, config: { damping: 16, stiffness: 140 } });
  const pill = spring({ frame: f - 38, fps, config: { damping: 18, stiffness: 140 } });
  return (
    <AbsoluteFill style={{ fontFamily }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 45%, #FFFFFF 0%, #F3F5FA 70%, #E6EAF3 100%)`, opacity: bg }} />
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        {rings.map((r, i) => (
          <circle key={i} cx={540} cy={860} r={r.r} fill="none" stroke={GOLD} strokeWidth={6} opacity={r.o} />
        ))}
        <circle cx={540} cy={860} r={46 * dot * dotOut} fill={GOLD} />
      </svg>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", paddingBottom: 120 }}>
        <Img
          src={P("logo-navy.png")}
          style={{
            width: 640,
            opacity: logo,
            filter: `blur(${(1 - logo) * 16}px)`,
            transform: `scale(${interpolate(logo, [0, 1], [0.7, 1])})`,
          }}
        />
        <div
          style={{
            marginTop: 70,
            fontSize: 50,
            fontWeight: 600,
            color: NAVY,
            opacity: tag,
            transform: `translateY(${(1 - tag) * 30}px)`,
            filter: `blur(${(1 - tag) * 10}px)`,
          }}
        >
          Message us para sa
        </div>
        <div
          style={{
            marginTop: 22,
            padding: "20px 46px",
            borderRadius: 999,
            background: `linear-gradient(100deg, ${GOLD} 0%, ${GOLD_LIGHT} 50%, ${GOLD} 100%)`,
            fontSize: 62,
            fontWeight: 800,
            color: NAVY,
            letterSpacing: -1,
            transform: `scale(${interpolate(pill, [0, 1], [0.6, 1])})`,
            opacity: pill,
            boxShadow: "0 20px 50px rgba(217,166,58,0.4)",
          }}
        >
          FREE SITE VISIT
        </div>
        <div style={{ marginTop: 26, fontSize: 44, fontWeight: 700, color: NAVY, opacity: pill, letterSpacing: 4 }}>SAN PABLO</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- Sound ----------
const SFX: { f: number; src: string; v: number }[] = [
  ...SHOTS.slice(1).map((s) => ({ f: s.from - 4, src: "sfx/airy_woosh.mp3", v: 0.35 })),
  { f: at(2.0) - 3, src: "sfx/pop3.mp3", v: 0.3 },
  { f: at(6.3) - 3, src: "sfx/pop3.mp3", v: 0.3 },
  { f: at(7.72) - 3, src: "sfx/pop3.mp3", v: 0.3 },
  { f: F(11.0), src: "sfx/click_2.mp3", v: 0.35 },
  { f: at(13.96) - 3, src: "sfx/pop3.mp3", v: 0.3 },
  { f: END_START - 20, src: "sfx/riser.wav", v: 0.25 },
  { f: END_START + 4, src: "sfx/cine_impact_2.mp3", v: 0.4 },
  { f: END_START + 38, src: "sfx/ding.wav", v: 0.25 },
];

export const TypeMotionReel: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "white" }}>
    {SHOTS.map((s, i) => {
      const from = i === 0 ? 0 : s.from - XF;
      const dur = (i === SHOTS.length - 1 ? END_START + 12 : s.to) - from;
      return (
        <Sequence key={s.src} from={from} durationInFrames={dur}>
          <Shot src={s.src} dur={dur} startAt={s.startAt} first={i === 0} />
        </Sequence>
      );
    })}
    <Sequence durationInFrames={END_START + 4}>
      <Grade />
    </Sequence>
    <TopLogo />
    {BLOCKS.map((b, i) => (
      <Sequence key={i} from={b.from} durationInFrames={b.to - b.from}>
        <Sequence from={-b.from} layout="none">
          <Block lines={b.lines} exitAt={b.to}>
            {i === 4 ? (
              <Sequence from={b.from} layout="none">
                <Counter />
              </Sequence>
            ) : null}
          </Block>
        </Sequence>
      </Sequence>
    ))}
    <Sequence from={END_START}>
      <EndCard />
    </Sequence>
    <Sequence from={VO_OFFSET}>
      <Audio src={P("audio/vo.mp3")} volume={1} />
    </Sequence>
    {SFX.map((s, i) => (
      <Sequence key={i} from={Math.max(0, s.f)}>
        <Audio src={P(s.src)} volume={s.v} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
