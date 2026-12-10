import React from "react";
import { AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/google-fonts/Poppins";
import { Clip, Layer, Particles } from "./fx";
import { BG, Backdrop, Burst, Captions, GREY, Header, INK, LIME, Line, OUTRO, Pop, S2, S3, S4, Sfx, clamp, ease, usePop } from "./ProductExplainer";

const { fontFamily } = loadFont("normal", { weights: ["700", "800"], subsets: ["latin"] });

// Full-screen version of the Day 1 product piece, built on five generated shots of the
// real cans (public/conex-product/*.jpg). Same voice track and word timing as ProductExplainer.
export const COMMERCIAL_DURATION = OUTRO + 120;

export const img = (n: string) => staticFile(`conex-product/${n}.jpg`);
const SHADOW = "0 6px 24px rgba(0,0,0,0.7), 0 2px 4px rgba(0,0,0,0.5)";

// Shot changes inside the body line, on "pwede na nating gawing" and "professional-looking".
export const B2 = 153;
export const B3 = 199;

export const Scrim: React.FC = () => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0) 28%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.8) 100%)" }} />
);

export const Big: React.FC<{ at: number; y: number; size: number; pill?: boolean; rot?: number; pulseAt?: number; children: React.ReactNode }> = ({
  at,
  y,
  size,
  pill,
  rot = 0,
  pulseAt,
  children,
}) => (
  <Pop at={at} x={540} y={y} rot={rot} pulseAt={pulseAt}>
    <div
      style={{
        fontFamily,
        fontWeight: 800,
        fontSize: size,
        lineHeight: 1,
        letterSpacing: "-0.02em",
        whiteSpace: "nowrap",
        color: pill ? INK : "#fff",
        background: pill ? LIME : undefined,
        padding: pill ? `${size * 0.2}px ${size * 0.42}px` : 0,
        borderRadius: pill ? size * 0.36 : 0,
        textShadow: pill ? undefined : SHADOW,
        boxShadow: pill ? "0 12px 34px rgba(0,0,0,0.5)" : undefined,
      }}
    >
      {children}
    </div>
  </Pop>
);

/** Before: the phone snapshot, seen through a camera viewfinder. */
export const PlainView: React.FC<{ hideAt: number }> = ({ hideAt }) => {
  const frame = useCurrentFrame();
  const finder = interpolate(frame, [hideAt, hideAt + 7], [1, 0], clamp);
  return (
    <>
      <AbsoluteFill style={{ transform: `scale(${1.07 + frame * 0.0006}) rotate(${Math.sin(frame / 9) * 0.5}deg)`, filter: "saturate(0.75) brightness(0.92)" }}>
        <Img src={img("plain")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: finder }}>
        {[
          [70, 470, 1, 1],
          [1010, 470, -1, 1],
          [70, 1450, 1, -1],
          [1010, 1450, -1, -1],
        ].map(([x, y, sx, sy], i) => (
          <div key={i} style={{ position: "absolute", left: x - (sx < 0 ? 90 : 0), top: y - (sy < 0 ? 90 : 0), width: 90, height: 90, borderLeft: "6px solid #fff", borderTop: "6px solid #fff", transform: `scale(${sx}, ${sy})` }} />
        ))}
        <div style={{ position: "absolute", left: 76, top: 1470, fontFamily, fontWeight: 700, fontSize: 28, color: "#fff", letterSpacing: "0.08em", textShadow: SHADOW }}>IMG_0412.JPG</div>
      </AbsoluteFill>
      <Scrim />
    </>
  );
};

const vid = (n: string) => staticFile(`conex-product/${n}.mp4`);
const shot = (n: string, skip = 0): React.FC<{ from: number }> => ({ from }) => (
  <>
    <Clip src={vid(n)} from={from} skip={skip} />
    <Scrim />
  </>
);
export const StudioShot = shot("studio", 26);
export const CloseupShot = shot("closeup");
export const LifestyleShot = shot("lifestyle");
export const PromoShot = shot("promo", 18);

export const LookLabel: React.FC<{ at: number; to: number; n: string; label: string }> = ({ at, to, n, label }) => {
  const frame = useCurrentFrame();
  if (frame < at || frame >= to) return null;
  return (
    <Pop at={at} x={540} y={1410}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, height: 84, padding: "0 36px 0 12px", borderRadius: 42, background: "rgba(16,20,10,0.88)", fontFamily, fontWeight: 700, fontSize: 38, color: "#fff", whiteSpace: "nowrap" }}>
        <div style={{ width: 62, height: 62, borderRadius: 31, background: LIME, color: INK, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 28 }}>{n}</div>
        {label}
      </div>
    </Pop>
  );
};

const LABELS: [number, number, string, string][] = [
  [S2, B2, "01", "Cinematic close-up"],
  [B2, B3, "02", "Lifestyle"],
  [B3, S3, "03", "Final promo"],
];
const HookText: React.FC = () => (
  <>
    <Big at={5} y={250} size={84}>
      FROM THIS
    </Big>
    <Big at={84} y={380} size={104} pill rot={-3}>
      TO THIS!
    </Big>
    <Burst at={84} x={540} y={380} r={330} />
  </>
);
const LooksText: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <div style={{ position: "absolute", left: 60, right: 60, top: 170, display: "flex", gap: 14 }}>
        {LABELS.map(([a, b]) => (
          <div key={a} style={{ flex: 1, height: 8, borderRadius: 4, background: "rgba(255,255,255,0.3)", overflow: "hidden" }}>
            <div style={{ width: `${interpolate(frame, [a, b], [0, 100], clamp)}%`, height: "100%", background: LIME }} />
          </div>
        ))}
      </div>
      <Big at={121} y={270} size={80}>
        YOUR PRODUCT.
      </Big>
      <Big at={180} y={388} size={62} pill rot={-2} pulseAt={213}>
        A WHOLE NEW LOOK.
      </Big>
      <Burst at={213} x={540} y={388} r={380} />
      {LABELS.map(([a, b, n, label]) => (
        <LookLabel key={n} at={a + 6} to={b} n={n} label={label} />
      ))}
    </>
  );
};

// 3. "May marketing strategy, script, voiceover, at captions na. Ready na for your next campaign!"
const HUB: { label: string; at: number; x: number; y: number; d: string }[] = [
  { label: "Strategy", at: 273, x: 170, y: 730, d: "M170 785 Q185 880 300 900" },
  { label: "Script", at: 294, x: 910, y: 730, d: "M910 785 Q895 880 780 900" },
  { label: "Voiceover", at: 305, x: 170, y: 1350, d: "M170 1295 Q185 1210 300 1190" },
  { label: "Captions", at: 327, x: 910, y: 1350, d: "M910 1295 Q895 1210 780 1190" },
];
const PH = { w: 450, h: 800, y: 1040 };
export const Package: React.FC<{ start?: number; ready?: boolean }> = ({ start = S3, ready = true }) => {
  const frame = useCurrentFrame();
  // the full-screen promo shot shrinks into a phone: the finished ad
  const t = interpolate(frame, [start, start + 14], [0, 1], { ...clamp, easing: ease });
  const s = interpolate(t, [0, 1], [1920 / PH.h, 1]);
  const y = interpolate(t, [0, 1], [960, PH.y]);
  const pulse = usePop(380, 7);
  return (
    <>
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <Img src={img("promo")} style={{ width: "100%", height: "100%", objectFit: "cover", transform: "scale(1.25)", filter: "blur(28px) brightness(0.32)" }} />
      </AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: 540,
          top: y,
          width: PH.w,
          height: PH.h,
          transform: `translate(-50%, -50%) scale(${s * (frame >= 380 ? 1 + 0.07 * (1 - pulse) : 1)})`,
          borderRadius: 54,
          overflow: "hidden",
          border: `${10 * t}px solid #0b0b0b`,
          boxSizing: "border-box",
          boxShadow: `0 30px 80px rgba(0,0,0,0.6), 0 0 0 ${3 * t}px rgba(255,255,255,0.18)`,
        }}
      >
        <Img src={img("promo")} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${interpolate(frame, [S3, S4], [1.1, 1.0], clamp)})` }} />
        <div style={{ position: "absolute", left: 24, right: 24, bottom: 26, height: 64, borderRadius: 32, background: LIME, color: INK, fontFamily, fontWeight: 800, fontSize: 26, letterSpacing: "0.05em", display: "flex", alignItems: "center", justifyContent: "center", opacity: t }}>
          SHOP NOW
        </div>
      </div>

      {frame < 350 || !ready ? <Header at={start + 6} a="Kasama na:" b="the full package" /> : <Header at={350} a="Ready" b="for your next campaign!" bAt={362} />}

      {HUB.map((h, i) => (
        <React.Fragment key={h.label}>
          <Line id={`k${i}`} d={h.d} at={h.at + 3} dur={9} dotted arrow />
          <Pop at={h.at} x={h.x} y={h.y}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, height: 78, padding: "0 26px 0 14px", borderRadius: 39, background: LIME, color: INK, fontFamily, fontWeight: 800, fontSize: 34, boxShadow: "0 12px 30px rgba(0,0,0,0.5)", whiteSpace: "nowrap" }}>
              <div style={{ width: 50, height: 50, borderRadius: 25, background: INK, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                  <path d="M5 12.5l4.5 4.5L19 7.5" stroke={LIME} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              {h.label}
            </div>
          </Pop>
        </React.Fragment>
      ))}
      <Particles kind="dust" n={20} />
      {ready ? <Burst at={380} x={540} y={PH.y} r={470} /> : null}
    </>
  );
};

// 4. "Send us your product photo today!"
const Cta: React.FC = () => {
  const frame = useCurrentFrame();
  const pop = usePop(S4 + 2);
  const fly = interpolate(frame, [448, 459], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const y = interpolate(fly, [0, 1], [1200, 740]);
  return (
    <>
      <Backdrop />
      <Header at={S4 + 2} a="Send us" b="your product photo" bAt={424} />
      <Line id="s1" d="M540 990 L540 880" at={424} dur={10} dotted arrow />
      <Pop at={424} x={540} y={740} pulseAt={459}>
        <div style={{ width: 230, height: 230, borderRadius: "50%", background: LIME, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 70px rgba(202,253,45,0.45)" }}>
          <svg width="120" height="120" viewBox="0 0 24 24" fill="none">
            <path d="M3.5 11.2 20 4l-5.2 16-3.4-6.6L3.5 11.2Z" stroke={INK} strokeWidth="1.9" strokeLinejoin="round" />
            <path d="M11.4 13.4 20 4" stroke={INK} strokeWidth="1.9" strokeLinecap="round" />
          </svg>
        </div>
      </Pop>
      <div style={{ position: "absolute", left: 540, top: y, transform: `translate(-50%, -50%) scale(${pop * (1 - 0.85 * fly)}) rotate(${-5 + fly * 20}deg)`, opacity: 1 - fly * fly }}>
        <div style={{ width: 300, height: 390, padding: 12, boxSizing: "border-box", borderRadius: 26, background: "#fff", boxShadow: "0 24px 60px rgba(0,0,0,0.55)" }}>
          <Img src={img("plain")} style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: 16, display: "block" }} />
        </div>
      </div>
      <Burst at={459} x={540} y={740} r={190} />
    </>
  );
};

const POPS = [5, 121, 180, 424];
const WHOOSH = [45, S3 - 2, S4 - 4];
const TICKS = [273, 294, 305, 327];

export const ProductCommercial: React.FC = () => {
  const frame = useCurrentFrame();
  const wipe = interpolate(frame, [460, OUTRO + 2], [0, 130], { ...clamp, easing: ease });
  return (
    <AbsoluteFill style={{ background: BG }}>
      <AbsoluteFill>
        <Layer from={0} to={47 + 12}>
          <PlainView hideAt={47} />
        </Layer>
        <Layer from={47} to={S2 + 12} enter="scan" d={16}>
          <StudioShot from={47} />
        </Layer>
        <Layer from={S2} to={B2}>
          <CloseupShot from={S2} />
        </Layer>
        <Layer from={B2} to={B3}>
          <LifestyleShot from={B2} />
        </Layer>
        <Layer from={B3} to={S3 + 2}>
          <PromoShot from={B3} />
        </Layer>
        <Layer from={S3} to={S4 + 12}>
          <Package />
        </Layer>
        <Layer from={S4} to={OUTRO + 4} enter="fade" d={8}>
          <Cta />
        </Layer>
      </AbsoluteFill>
      {frame >= 46 && frame < 53 ? <AbsoluteFill style={{ background: "#fff", opacity: interpolate(frame, [46, 47, 53], [0, 0.75, 0], clamp) }} /> : null}
      {frame < S2 ? <HookText /> : frame < S3 ? <LooksText /> : null}
      <Captions />

      {frame >= 460 ? (
        <AbsoluteFill style={{ background: `linear-gradient(180deg, ${LIME} 0%, ${GREY} 100%)`, clipPath: `circle(${wipe}% at 50% 38.5%)` }} />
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
      {WHOOSH.map((f) => (
        <Sfx key={f} at={f} file="whoosh.wav" volume={0.4} />
      ))}
      {TICKS.map((f) => (
        <Sfx key={f} at={f} file="tick.wav" volume={0.55} />
      ))}
      <Sfx at={84} file="ding.wav" volume={0.45} />
      <Sfx at={380} file="ding.wav" volume={0.4} />
      <Sfx at={448} file="riser.wav" volume={0.45} />
      <Sfx at={459} file="ding.wav" volume={0.45} />
    </AbsoluteFill>
  );
};
