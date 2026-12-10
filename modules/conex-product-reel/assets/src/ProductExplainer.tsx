import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont } from "@remotion/google-fonts/Poppins";

const { fontFamily } = loadFont("normal", { weights: ["500", "700", "800"], subsets: ["latin"] });

// Diagram-style explainer (pop-in cards, drawn connector lines, labelled hub) for the
// Day 1 script, using the real product cut-outs. Voice: public/conex-product/vo.wav,
// the talent's lines laid out on the first work's timing.
export const LIME = "#CAFD2D";
export const GREY = "#7B7B7B";
export const INK = "#10140A";
export const BG = "#0D110A";
const WARM = staticFile("conex-product/warm.png");
const COLD = staticFile("conex-product/cold.png");

// Scene starts (frames @30). Each scene opens on the first word of its spoken line.
export const S2 = 107; // "Kahit simpleng product photo lang..."
export const S3 = 249; // "May marketing strategy, script, voiceover, at captions na..."
export const S4 = 401; // "Send us your product photo today!"
export const OUTRO = 470;
export const PRODUCT_DURATION = OUTRO + 120;

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const ease = Easing.bezier(0.3, 0, 0.1, 1);

export const usePop = (at: number, damping = 11) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - at, fps, config: { damping, stiffness: 190, mass: 0.7 } });
};

/** Centred on (x, y); springs in at `at`, optional extra pulse at `pulseAt`. */
export const Pop: React.FC<{
  at: number;
  x: number;
  y: number;
  rot?: number;
  pulseAt?: number;
  children: React.ReactNode;
}> = ({ at, x, y, rot = 0, pulseAt, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = usePop(at);
  const pulse =
    pulseAt !== undefined && frame >= pulseAt
      ? 0.1 * (1 - spring({ frame: frame - pulseAt, fps, config: { damping: 7, stiffness: 240, mass: 0.5 } }))
      : 0;
  if (frame < at) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -50%) scale(${pop + pulse}) rotate(${rot + (1 - pop) * -8}deg)`,
      }}
    >
      {children}
    </div>
  );
};

/** A line that draws itself. Dotted = the reference reel's connector style. */
export const Line: React.FC<{ id: string; d: string; at: number; dur?: number; dotted?: boolean; arrow?: boolean }> = ({
  id,
  d,
  at,
  dur = 12,
  dotted,
  arrow,
}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [at, at + dur], [0, 1], { ...clamp, easing: ease });
  if (frame < at) return null;
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <defs>
          <mask id={id} maskUnits="userSpaceOnUse" x={0} y={0} width={1080} height={1920}>
            <path d={d} pathLength={1} stroke="#fff" strokeWidth={40} fill="none" strokeDasharray={1} strokeDashoffset={1 - p} />
          </mask>
          <marker id={`${id}-a`} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M1 1 L9 5 L1 9" fill="none" stroke={LIME} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </marker>
        </defs>
        <path
          d={d}
          mask={`url(#${id})`}
          stroke={dotted ? LIME : "rgba(255,255,255,0.45)"}
          strokeWidth={dotted ? 6 : 3}
          strokeLinecap="round"
          strokeDasharray={dotted ? "1 16" : undefined}
          fill="none"
          markerEnd={arrow && p > 0.95 ? `url(#${id}-a)` : undefined}
        />
      </svg>
    </AbsoluteFill>
  );
};

export const Burst: React.FC<{ at: number; x: number; y: number; r: number }> = ({ at, x, y, r }) => {
  const frame = useCurrentFrame();
  const t = (frame - at) / 12;
  if (t < 0 || t > 1) return null;
  const e = 1 - Math.pow(1 - t, 3);
  return (
    <AbsoluteFill>
      {Array.from({ length: 14 }).map((_, i) => {
        const a = (i / 14) * Math.PI * 2;
        const d = r * (0.7 + 0.5 * e);
        const len = 44 * (1 - t);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x + Math.cos(a) * d - len / 2,
              top: y + Math.sin(a) * d - 4,
              width: len,
              height: 8,
              borderRadius: 4,
              background: LIME,
              opacity: 1 - t,
              transform: `rotate(${a}rad)`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

// ---------- the cards ----------

const card = (w: number, h: number, extra: React.CSSProperties = {}): React.CSSProperties => ({
  position: "relative",
  width: w,
  height: h,
  borderRadius: 30,
  overflow: "hidden",
  boxShadow: "0 24px 60px rgba(0,0,0,0.55)",
  ...extra,
});

const Cans: React.FC<{ h: number; gap?: number; glow?: boolean }> = ({ h, gap = 0, glow }) => (
  <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "center", gap }}>
    <Img src={WARM} style={{ height: h, filter: glow ? "drop-shadow(0 0 26px rgba(255,60,40,0.75))" : undefined }} />
    <Img src={COLD} style={{ height: h, filter: glow ? "drop-shadow(0 0 26px rgba(60,110,255,0.8))" : undefined }} />
  </div>
);

/** The "before": a flat, slightly crooked phone snapshot on a table. */
const PlainPhoto: React.FC<{ w?: number }> = ({ w = 300 }) => {
  const h = w * 1.25;
  return (
    <div style={{ ...card(w, h, { borderRadius: w * 0.08 }), background: "#fff", padding: w * 0.035, boxSizing: "border-box" }}>
      <div
        style={{
          width: "100%",
          height: "100%",
          borderRadius: w * 0.055,
          overflow: "hidden",
          position: "relative",
          background: "linear-gradient(180deg, #cfc8bb 0%, #c6beb0 60%, #9f9685 60%, #b0a797 100%)",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: h * 0.2,
            transform: "rotate(3deg)",
            filter: "saturate(0.6) brightness(0.9) contrast(0.88)",
          }}
        >
          <Cans h={h * 0.5} gap={w * 0.03} />
        </div>
        <div style={{ position: "absolute", left: "22%", right: "22%", bottom: h * 0.165, height: h * 0.05, borderRadius: "50%", background: "rgba(0,0,0,0.28)", filter: "blur(6px)" }} />
      </div>
    </div>
  );
};

const Sweep: React.FC<{ speed?: number }> = ({ speed = 70 }) => {
  const frame = useCurrentFrame();
  const x = ((frame % speed) / speed) * 260 - 80;
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: `linear-gradient(110deg, transparent ${x - 14}%, rgba(255,255,255,0.22) ${x}%, transparent ${x + 14}%)`,
        mixBlendMode: "screen",
      }}
    />
  );
};

/** The "after": the same cans on a lit studio set. */
const StudioCard: React.FC = () => (
  <div style={{ ...card(520, 620), background: "radial-gradient(ellipse at 50% 38%, #3a4d16 0%, #141b0a 55%, #060805 100%)", border: `4px solid ${LIME}`, boxSizing: "border-box" }}>
    <div style={{ position: "absolute", left: 110, right: 110, top: -40, height: 560, background: "linear-gradient(180deg, rgba(255,255,255,0.20), rgba(255,255,255,0))", clipPath: "polygon(38% 0, 62% 0, 100% 100%, 0 100%)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 70 }}>
      <Cans h={440} gap={26} glow />
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 510, transform: "scaleY(-1)", opacity: 0.22, WebkitMaskImage: "linear-gradient(0deg, #000, transparent 30%)" }}>
      <Cans h={440} gap={26} />
    </div>
    <div style={{ position: "absolute", left: 60, right: 60, top: 510, height: 2, background: "rgba(202,253,45,0.5)" }} />
    <Sweep />
  </div>
);

const CloseUpCard: React.FC = () => {
  const frame = useCurrentFrame();
  const drift = interpolate(frame, [S2, S3], [0, -90], clamp);
  return (
    <div style={{ ...card(290, 420), background: "radial-gradient(ellipse at 40% 40%, #5a0d0d 0%, #1a0505 75%)" }}>
      <Img src={WARM} style={{ position: "absolute", height: 1250, left: -15, top: -560 + drift, transform: "rotate(10deg)", filter: "drop-shadow(0 0 30px rgba(255,70,40,0.7))" }} />
      <Sweep speed={55} />
    </div>
  );
};

const LifestyleCard: React.FC = () => {
  const frame = useCurrentFrame();
  const bob = Math.sin(frame / 14) * 6;
  return (
    <div style={{ ...card(290, 420), background: "linear-gradient(115deg, #ff8a3c 0%, #ff5a2a 48%, #2e6bff 52%, #8fd0ff 100%)" }}>
      <div style={{ position: "absolute", left: 150, top: 36, width: 110, height: 110, borderRadius: "50%", background: "rgba(255,255,255,0.35)" }} />
      <div style={{ position: "absolute", left: -30, right: -30, bottom: -60, height: 150, borderRadius: "50%", background: "rgba(255,255,255,0.28)" }} />
      <Img src={WARM} style={{ position: "absolute", height: 290, left: 62, top: 78 + bob, transform: "rotate(-9deg)", filter: "drop-shadow(0 14px 16px rgba(0,0,0,0.35))" }} />
      <Img src={COLD} style={{ position: "absolute", height: 290, left: 154, top: 78 - bob, transform: "rotate(9deg)", filter: "drop-shadow(0 14px 16px rgba(0,0,0,0.35))" }} />
    </div>
  );
};

const PromoCard: React.FC = () => (
  <div style={{ ...card(290, 420), background: `linear-gradient(180deg, ${LIME} 0%, #a9c94a 70%, ${GREY} 130%)` }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 26, textAlign: "center", fontFamily, fontWeight: 800, fontSize: 30, letterSpacing: "0.02em", color: INK }}>
      NEW LOOK
    </div>
    <div style={{ position: "absolute", left: 55, right: 55, top: 250, height: 70, borderRadius: "50%", background: "rgba(16,20,10,0.35)", filter: "blur(8px)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 76 }}>
      <Cans h={235} gap={14} />
    </div>
    <div style={{ position: "absolute", left: 62, right: 62, bottom: 28, height: 50, borderRadius: 25, background: INK, color: LIME, fontFamily, fontWeight: 700, fontSize: 21, display: "flex", alignItems: "center", justifyContent: "center", letterSpacing: "0.06em" }}>
      SHOP NOW
    </div>
  </div>
);

// ---------- text ----------

export const Header: React.FC<{ at: number; a: string; b: string; bAt?: number }> = ({ at, a, b, bAt = at }) => {
  const frame = useCurrentFrame();
  const pa = usePop(at, 13);
  const pb = usePop(bAt, 13);
  if (frame < at) return null;
  const st = (p: number): React.CSSProperties => ({ display: "inline-block", transform: `translateY(${(1 - p) * 30}px) scale(${0.7 + 0.3 * p})`, opacity: Math.min(1, p * 2) });
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 300, textAlign: "center", fontFamily, fontWeight: 800, fontSize: 68, lineHeight: 1.12, letterSpacing: "-0.02em" }}>
      <div style={{ ...st(pa), color: LIME }}>{a}</div>
      <br />
      <div style={{ ...st(pb), color: "#fff", visibility: frame >= bAt ? "visible" : "hidden" }}>{b}</div>
    </div>
  );
};

const Tag: React.FC<{ n?: string; children: React.ReactNode; size?: number }> = ({ n, children, size = 32 }) => (
  <div style={{ fontFamily, textAlign: "center", whiteSpace: "nowrap" }}>
    {n ? <div style={{ color: LIME, fontWeight: 700, fontSize: size * 0.72, letterSpacing: "0.08em" }}>{n}</div> : null}
    <div style={{ color: "#fff", fontWeight: 700, fontSize: size, letterSpacing: "-0.01em" }}>{children}</div>
  </div>
);

// Word starts: hand-timed against the voice, on the first work's timing.
type W = { t: string; f: number; hi?: boolean };
const CHUNKS: { words: W[]; end: number }[] = [
  { words: [{ t: "May", f: 5 }, { t: "product", f: 11 }, { t: "photo", f: 23 }, { t: "ka?", f: 33 }], end: 47 },
  { words: [{ t: "Ganito", f: 47 }, { t: "natin", f: 56 }, { t: "siya", f: 64 }], end: 70 },
  { words: [{ t: "gagawing", f: 70 }, { t: "commercial!", f: 84, hi: true }], end: 101 },
  { words: [{ t: "Kahit", f: 109 }, { t: "simpleng", f: 115 }], end: 121 },
  { words: [{ t: "product", f: 121 }, { t: "photo", f: 132 }, { t: "lang,", f: 143 }], end: 153 },
  { words: [{ t: "pwede", f: 153 }, { t: "na", f: 160 }, { t: "nating", f: 163 }, { t: "gawing", f: 172 }], end: 180 },
  { words: [{ t: "professional-", f: 180, hi: true }, { t: "looking", f: 199, hi: true }], end: 213 },
  { words: [{ t: "AI", f: 213, hi: true }, { t: "video", f: 220, hi: true }, { t: "ad!", f: 235, hi: true }], end: 248 },
  { words: [{ t: "May", f: 251 }, { t: "marketing", f: 257 }, { t: "strategy,", f: 273 }], end: 294 },
  { words: [{ t: "script,", f: 294 }, { t: "voiceover,", f: 305 }], end: 324 },
  { words: [{ t: "at", f: 324 }, { t: "captions", f: 327 }, { t: "na.", f: 339 }], end: 348 },
  { words: [{ t: "Ready", f: 350 }, { t: "na", f: 357 }, { t: "for", f: 362 }, { t: "your", f: 366 }], end: 371 },
  { words: [{ t: "next", f: 371 }, { t: "campaign!", f: 380, hi: true }], end: 400 },
  { words: [{ t: "Send", f: 405 }, { t: "us", f: 413 }, { t: "your", f: 417 }], end: 424 },
  { words: [{ t: "product", f: 424 }, { t: "photo", f: 437 }], end: 448 },
  { words: [{ t: "today!", f: 448, hi: true }], end: 462 },
];

const CaptionWord: React.FC<{ w: W }> = ({ w }) => {
  const frame = useCurrentFrame();
  const pop = usePop(w.f, 12);
  return (
    <span style={{ display: "inline-block", color: w.hi ? LIME : "#fff", opacity: frame >= w.f ? 1 : 0, transform: `translateY(${(1 - pop) * 20}px) scale(${0.6 + 0.4 * pop})` }}>
      {w.t}
    </span>
  );
};

export const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const chunk = CHUNKS.find((c) => frame >= c.words[0].f && frame < c.end);
  if (!chunk) return null;
  return (
    <div style={{ position: "absolute", left: 40, right: 40, top: 1530, display: "flex", justifyContent: "center", gap: 16, fontFamily, fontWeight: 800, fontSize: 60, letterSpacing: "-0.02em", whiteSpace: "nowrap", textShadow: "0 6px 22px rgba(0,0,0,0.6)" }}>
      {chunk.words.map((w) => (
        <CaptionWord key={w.f} w={w} />
      ))}
    </div>
  );
};

// ---------- scenes ----------

/** Shows children for [from, to); the last 5 frames shrink away so the next scene pops in clean. */
const Scene: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const frame = useCurrentFrame();
  if (frame < from || frame >= to) return null;
  const out = interpolate(frame, [to - 5, to], [1, 0], clamp);
  return <AbsoluteFill style={{ opacity: out, transform: `scale(${0.94 + 0.06 * out})` }}>{children}</AbsoluteFill>;
};

// 1. "May product photo ka? Ganito natin siya gagawing commercial!"
const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const pop = usePop(3);
  const move = interpolate(frame, [47, 61], [0, 1], { ...clamp, easing: ease });
  const y = interpolate(move, [0, 1], [900, 640]);
  const s = interpolate(move, [0, 1], [1.7, 0.72]);
  return (
    <>
      <Header at={5} a="From this" b="to this!" bAt={84} />
      <div style={{ position: "absolute", left: 540, top: y, transform: `translate(-50%, -50%) scale(${pop * s}) rotate(${-4 + (1 - pop) * -10}deg)` }}>
        <PlainPhoto />
      </div>
      <Line id="h1" d="M540 790 L540 850" at={60} dur={8} dotted arrow />
      <Pop at={66} x={540} y={1180} pulseAt={84}>
        <StudioCard />
      </Pop>
      <Burst at={84} x={540} y={1180} r={400} />
    </>
  );
};

// 2. "Kahit simpleng product photo lang, pwede na nating gawing professional-looking AI video ad!"
const XS = [190, 540, 890];
const Scenes: React.FC = () => (
  <>
    <Header at={S2 + 2} a="Your Product." b="A Whole New Look." bAt={153} />
    <Pop at={S2 + 2} x={540} y={640} rot={-4}>
      <PlainPhoto w={200} />
    </Pop>
    <Line id="t0" d="M540 775 L540 830 M190 830 L890 830" at={121} dur={10} />
    {XS.map((x, i) => (
      <Line key={x} id={`t${i + 1}`} d={`M${x} 830 L${x} 880`} at={[143, 172, 199][i]} dur={5} />
    ))}
    <Pop at={147} x={XS[0]} y={1100} pulseAt={235}>
      <CloseUpCard />
    </Pop>
    <Pop at={176} x={XS[1]} y={1100} pulseAt={238}>
      <LifestyleCard />
    </Pop>
    <Pop at={203} x={XS[2]} y={1100} pulseAt={241}>
      <PromoCard />
    </Pop>
    <Pop at={151} x={XS[0]} y={1375}>
      <Tag n="01">Close-up</Tag>
    </Pop>
    <Pop at={180} x={XS[1]} y={1375}>
      <Tag n="02">Lifestyle</Tag>
    </Pop>
    <Pop at={207} x={XS[2]} y={1375}>
      <Tag n="03">Final promo</Tag>
    </Pop>
  </>
);

// 3. "May marketing strategy, script, voiceover, at captions na. Ready na for your next campaign!"
const HUB: { label: string; at: number; x: number; y: number; d: string }[] = [
  { label: "Strategy", at: 273, x: 175, y: 660, d: "M235 720 Q300 800 370 850" },
  { label: "Script", at: 294, x: 905, y: 660, d: "M845 720 Q780 800 710 850" },
  { label: "Voiceover", at: 305, x: 175, y: 1420, d: "M235 1360 Q300 1290 370 1240" },
  { label: "Captions", at: 327, x: 905, y: 1420, d: "M845 1360 Q780 1290 710 1240" },
];
const Package: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      {frame < 350 ? <Header at={S3 + 2} a="Kasama na:" b="the full package" /> : <Header at={350} a="Ready" b="for your next campaign!" bAt={362} />}
      <Pop at={S3 + 2} x={540} y={1045} pulseAt={380}>
        <div style={{ transform: "scale(1.38)" }}>
          <PromoCard />
        </div>
      </Pop>
      {HUB.map((h, i) => (
        <React.Fragment key={h.label}>
          <Pop at={h.at} x={h.x} y={h.y}>
            <Tag n={`0${i + 1}`} size={44}>
              {h.label}
            </Tag>
          </Pop>
          <Line id={`p${i}`} d={h.d} at={h.at + 3} dur={9} dotted arrow />
        </React.Fragment>
      ))}
      <Pop at={380} x={540} y={1360} rot={-3}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, height: 84, padding: "0 34px 0 18px", borderRadius: 42, background: LIME, color: INK, fontFamily, fontWeight: 800, fontSize: 38, boxShadow: "0 12px 30px rgba(0,0,0,0.5)", whiteSpace: "nowrap" }}>
          <div style={{ width: 52, height: 52, borderRadius: 26, background: INK, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none">
              <path d="M5 12.5l4.5 4.5L19 7.5" stroke={LIME} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          Campaign-ready
        </div>
      </Pop>
      <Burst at={380} x={540} y={1045} r={430} />
    </>
  );
};

// 4. "Send us your product photo today!"
const Cta: React.FC = () => {
  const frame = useCurrentFrame();
  const pop = usePop(S4 + 2);
  const fly = interpolate(frame, [448, 459], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const y = interpolate(fly, [0, 1], [1210, 760]);
  return (
    <>
      <Header at={S4 + 2} a="Send us" b="your product photo" bAt={424} />
      <Line id="c1" d="M540 1010 L540 900" at={424} dur={10} dotted arrow />
      <Pop at={424} x={540} y={760} pulseAt={459}>
        <div style={{ width: 230, height: 230, borderRadius: "50%", background: LIME, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 70px rgba(202,253,45,0.45)" }}>
          <svg width="120" height="120" viewBox="0 0 24 24" fill="none">
            <path d="M3.5 11.2 20 4l-5.2 16-3.4-6.6L3.5 11.2Z" stroke={INK} strokeWidth="1.9" strokeLinejoin="round" />
            <path d="M11.4 13.4 20 4" stroke={INK} strokeWidth="1.9" strokeLinecap="round" />
          </svg>
        </div>
      </Pop>
      <div style={{ position: "absolute", left: 540, top: y, transform: `translate(-50%, -50%) scale(${pop * (1 - 0.85 * fly)}) rotate(${-4 + fly * 20}deg)`, opacity: 1 - fly * fly }}>
        <PlainPhoto w={290} />
      </div>
      <Burst at={459} x={540} y={760} r={190} />
    </>
  );
};

export const Backdrop: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: BG }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 45% at 50% 52%, rgba(202,253,45,0.13), rgba(202,253,45,0) 70%)" }} />
      <AbsoluteFill
        style={{
          backgroundImage: "radial-gradient(rgba(255,255,255,0.09) 2px, transparent 2.5px)",
          backgroundSize: "54px 54px",
          backgroundPosition: `0px ${-frame * 0.4}px`,
        }}
      />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)" }} />
    </AbsoluteFill>
  );
};

export const Sfx: React.FC<{ at: number; file: string; volume: number }> = ({ at, file, volume }) => (
  <Sequence from={at} layout="none">
    <Audio src={staticFile(`sound pack/${file}`)} volume={volume} />
  </Sequence>
);

const POPS = [3, 66, 147, 176, 203, 424];
const TICKS = [273, 294, 305, 327];

export const ProductExplainer: React.FC = () => {
  const frame = useCurrentFrame();
  const wipe = interpolate(frame, [460, OUTRO + 2], [0, 130], { ...clamp, easing: ease });
  return (
    <AbsoluteFill style={{ background: BG }}>
      <Backdrop />
      <Scene from={0} to={S2}>
        <Hook />
      </Scene>
      <Scene from={S2} to={S3}>
        <Scenes />
      </Scene>
      <Scene from={S3} to={S4}>
        <Package />
      </Scene>
      <Scene from={S4} to={OUTRO + 4}>
        <Cta />
      </Scene>
      <Captions />

      {/* the send button swallows the screen and becomes the outro */}
      {frame >= 460 ? (
        <AbsoluteFill style={{ background: `linear-gradient(180deg, ${LIME} 0%, ${GREY} 100%)`, clipPath: `circle(${wipe}% at 50% 39.6%)` }} />
      ) : null}
      <Sequence from={OUTRO}>
        <AbsoluteFill style={{ opacity: interpolate(frame, [OUTRO, OUTRO + 4], [0, 1], clamp) }}>
          <OffthreadVideo src={staticFile("conex-product/outro.mp4")} />
        </AbsoluteFill>
      </Sequence>

      <Audio src={staticFile("conex-product/vo.wav")} />
      {POPS.map((f) => (
        <Sfx key={f} at={f - 1} file="pop.wav" volume={0.5} />
      ))}
      {TICKS.map((f) => (
        <Sfx key={f} at={f} file="tick.wav" volume={0.55} />
      ))}
      <Sfx at={45} file="whoosh.wav" volume={0.35} />
      <Sfx at={S2 - 4} file="whoosh.wav" volume={0.35} />
      <Sfx at={S3 - 4} file="whoosh.wav" volume={0.35} />
      <Sfx at={S4 - 4} file="whoosh.wav" volume={0.35} />
      <Sfx at={84} file="ding.wav" volume={0.4} />
      <Sfx at={380} file="ding.wav" volume={0.4} />
      <Sfx at={448} file="riser.wav" volume={0.45} />
      <Sfx at={459} file="ding.wav" volume={0.45} />
    </AbsoluteFill>
  );
};
