import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Burst, Captions, LIME } from "./ProductExplainer";
import { Clip, Fx, Layer } from "./fx";
import { Big, Scrim, CloseupShot, LifestyleShot, LookLabel, Package, PlainView, PromoShot, StudioShot } from "./ProductCommercial";

// The main video (first work: talent, titles, sound design, outro) with the product
// shots cut in as b-roll where the script calls for them. Split into three overlay
// layers (b-roll, titles, captions) so each can also be exported on its own with alpha.
export const MAIN_DURATION = 600 + 210;

// Each b-roll block ends on one of the main video's own cuts (102, 250), so the talent
// never flashes back for a few frames at the end of a line.
const HOOK = { plain: 20, studio: 47, back: 102 }; // "product photo ka? Ganito natin siya gagawing commercial!"
const LOOKS = { a: 143, b: 172, c: 203, back: 250 }; // "product photo lang, pwede na nating gawing professional-looking AI video ad!"
const PACK = { in: 266, out: 352 }; // "...strategy, script, voiceover, at captions na."
// Showcase of other brands: the voice pauses at the main video's cut (402) for GAP frames,
// then the CTA carries on. Everything after 402 is shifted by GAP.
export const CUT = 402;
export const GAP = 210;
// Music is 120 BPM: a beat every 15 frames, and one lands on CUT. Every showcase cut sits on a beat.
const BRANDS: { n: string; label: string; enter: Fx; clips: [number, number]; at: number; mid: number; end: number }[] = [
  { n: "01", label: "Product 1", enter: "wipe", clips: [1, 2], at: 402, mid: 432, end: 477 },
  { n: "02", label: "Product 2", enter: "whipL", clips: [3, 4], at: 477, mid: 507, end: 552 },
  { n: "03", label: "Product 3", enter: "iris", clips: [5, 6], at: 552, mid: 582, end: 612 },
];
const LEAD = 10; // each block's transition starts this many frames before its slot

export const BrollLayer: React.FC = () => (
  <AbsoluteFill>
    <Layer from={HOOK.plain} to={HOOK.studio + 18} enter="fade" d={6}>
      <PlainView hideAt={HOOK.studio} />
    </Layer>
    <Layer from={HOOK.studio} to={HOOK.back} enter="scan" d={10}>
      <StudioShot from={HOOK.studio} />
    </Layer>
    <Layer from={LOOKS.a} to={LOOKS.b} enter="fade" d={6}>
      <CloseupShot from={LOOKS.a} />
    </Layer>
    <Layer from={LOOKS.b} to={LOOKS.c}>
      <LifestyleShot from={LOOKS.b} />
    </Layer>
    <Layer from={LOOKS.c} to={LOOKS.back}>
      <PromoShot from={LOOKS.c} />
    </Layer>
    <Layer from={PACK.in} to={PACK.out} enter="fade" exit="fade" d={8}>
      <Package start={PACK.in} ready={false} />
    </Layer>
    {BRANDS.map((b, i) => (
      <Layer key={b.n} from={b.at - LEAD} to={i === 2 ? b.end + 10 : b.end + 2} enter={b.enter} exit={i === 2 ? "zoom" : undefined} d={LEAD}>
        <Gate from={0} to={b.mid}>
          <Clip src={staticFile(`conex-product/b_${b.clips[0]}.mp4`)} from={b.at - LEAD} />
        </Gate>
        <Gate from={b.mid} to={b.end + 12}>
          <Clip src={staticFile(`conex-product/b_${b.clips[1]}.mp4`)} from={b.mid} />
        </Gate>
        <Scrim />
      </Layer>
    ))}
  </AbsoluteFill>
);

const Gate: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const frame = useCurrentFrame();
  return frame >= from && frame < to ? <>{children}</> : null;
};

export const TitlesLayer: React.FC = () => (
  <AbsoluteFill>
    <LookLabel at={HOOK.plain + 6} to={HOOK.studio} n="1" label="Before" />
    <LookLabel at={HOOK.studio + 16} to={HOOK.back} n="2" label="After" />
    <LookLabel at={LOOKS.a + 6} to={LOOKS.b} n="01" label="Cinematic close-up" />
    <LookLabel at={LOOKS.b + 6} to={LOOKS.c} n="02" label="Lifestyle" />
    <LookLabel at={LOOKS.c + 6} to={LOOKS.back} n="03" label="Final promo" />
    <Gate from={LOOKS.a + 8} to={LOOKS.back}>
      <Big at={LOOKS.a + 8} y={270} size={80}>
        YOUR PRODUCT.
      </Big>
      <Big at={180} y={388} size={62} pill rot={-2} pulseAt={213}>
        A WHOLE NEW LOOK.
      </Big>
    </Gate>
    <Gate from={CUT + 2} to={CUT + GAP - 4}>
      <Big at={CUT + 2} y={270} size={64} pill rot={-2}>
        MORE OF OUR WORK
      </Big>
    </Gate>
    {BRANDS.map((b, i) => (
      <LookLabel key={b.n} at={b.at + 4} to={b.end - (i === 2 ? 4 : LEAD)} n={b.n} label={b.label} />
    ))}
  </AbsoluteFill>
);

export const CaptionsLayer: React.FC = () => (
  <AbsoluteFill>
    <Gate from={0} to={CUT}>
      <Captions />
    </Gate>
    <Sequence from={GAP} layout="none">
      <Gate from={CUT} to={600}>
        <Captions />
      </Gate>
    </Sequence>
  </AbsoluteFill>
);

/** The main video on the extended timeline: black (silent) while the showcase plays. */
export const BaseLayer: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Sequence durationInFrames={CUT}>
      <OffthreadVideo src={staticFile("recordings/first_a.mp4")} muted />
    </Sequence>
    <Sequence from={CUT + GAP}>
      <OffthreadVideo src={staticFile("recordings/first_b.mp4")} muted />
    </Sequence>
  </AbsoluteFill>
);

const END = CUT + GAP; // where the CTA resumes
const ON: [number, number][] = [
  [HOOK.plain, HOOK.back],
  [LOOKS.a, LOOKS.back],
  [PACK.in, PACK.out],
  [CUT - LEAD, END + 4],
];
const BEATS = Array.from({ length: 15 }, (_, i) => CUT + i * 15);
const ENTRIES = [HOOK.plain, HOOK.studio, LOOKS.a, LOOKS.b, LOOKS.c, PACK.in, ...BRANDS.flatMap((b) => [b.at, b.mid])];

/** Extra motion on top of the b-roll: HUD frame, glitch bars on every entry, beat pulses, ray bursts, brand marquee. */
export const FxLayer: React.FC = () => {
  const frame = useCurrentFrame();
  const on = ON.some(([a, b]) => frame >= a && frame < b);
  const beat = BEATS.map((b) => frame - b).filter((k) => k >= 0 && k < 9)[0];
  const entry = ENTRIES.map((e) => frame - e).filter((k) => k >= 0 && k < 5)[0];
  const brand = BRANDS.find((b) => frame >= b.at && frame < b.end);
  const corner = (x: number, y: number, sx: number, sy: number) => (
    <div key={`${x}-${y}`} style={{ position: "absolute", left: x - (sx < 0 ? 70 : 0), top: y - (sy < 0 ? 70 : 0), width: 70, height: 70, borderLeft: `4px solid ${LIME}`, borderTop: `4px solid ${LIME}`, transform: `scale(${sx}, ${sy})` }} />
  );
  return (
    <AbsoluteFill>
      {brand ? (
        <div style={{ position: "absolute", top: 1160, left: 0, whiteSpace: "nowrap", fontFamily: "Poppins, sans-serif", fontWeight: 800, fontSize: 190, letterSpacing: "-0.03em", color: "transparent", WebkitTextStroke: `3px ${LIME}`, opacity: 0.55, transform: `translateX(${1080 - (frame - brand.at) * 26}px)` }}>
          {`${brand.label.toUpperCase()} · ${brand.label.toUpperCase()} · ${brand.label.toUpperCase()}`}
        </div>
      ) : null}
      {on ? (
        <>
          {corner(44, 60, 1, 1)}
          {corner(1036, 60, -1, 1)}
          {corner(44, 1860, 1, -1)}
          {corner(1036, 1860, -1, -1)}
          <div style={{ position: "absolute", left: 70, right: 70, top: 1838, height: 3, background: "rgba(255,255,255,0.25)" }}>
            <div style={{ width: `${(frame / MAIN_DURATION) * 100}%`, height: "100%", background: LIME }} />
          </div>
        </>
      ) : null}
      {entry !== undefined
        ? [0, 1, 2].map((i) => {
            const r = ((frame * 7 + i * 13) * 0.618) % 1;
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  top: r * 1920,
                  height: 4 + ((i * 37 + frame * 11) % 22),
                  background: i % 2 ? LIME : "#fff",
                  opacity: 0.4 * (1 - entry / 5),
                  mixBlendMode: "screen",
                  transform: `translateX(${(i % 2 ? 1 : -1) * (40 - entry * 8)}px)`,
                }}
              />
            );
          })
        : null}
      {beat !== undefined ? <AbsoluteFill style={{ boxShadow: `inset 0 0 ${160 - beat * 14}px ${LIME}`, opacity: 0.55 * (1 - beat / 9) }} /> : null}
      <Burst at={HOOK.studio + 8} x={540} y={900} r={620} />
      <Burst at={213} x={540} y={388} r={420} />
      <Burst at={CUT} x={540} y={960} r={700} />
      <Burst at={END} x={540} y={960} r={700} />
    </AbsoluteFill>
  );
};

const mv = (f: number) =>
  interpolate(f, [0, 8, CUT - 14, CUT, END - 6, END + 8, END + 60, END + 76, MAIN_DURATION - 24, MAIN_DURATION], [0, 0.2, 0.2, 0.6, 0.6, 0.22, 0.22, 0.45, 0.45, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
const X: React.FC<{ at: number; f: string; v: number }> = ({ at, f, v }) => (
  <Sequence from={at} layout="none">
    <Audio src={staticFile(`conex-product/sfx/${f}.wav`)} volume={v} />
  </Sequence>
);

/** Clean voice from the raw footage + the new music bed + sound design (the first work's baked music is gone). */
export const AudioMix: React.FC = () => (
  <>
    <Sequence durationInFrames={CUT} layout="none">
      <Audio src={staticFile("conex-product/vo.wav")} volume={1.1} />
    </Sequence>
    <Sequence from={END} layout="none">
      <Audio src={staticFile("conex-product/vo.wav")} trimBefore={CUT} volume={1.1} />
    </Sequence>
    <Audio src={staticFile("conex-product/music.wav")} trimBefore={3} volume={mv} />
    <Sequence from={END + 68} layout="none">
      <Audio src={staticFile("conex-product/outro.mp4")} volume={0.7} />
    </Sequence>
    {/* the main video's own title reveals */}
    {[20, 111, 189, 261, END + 12].map((f) => (
      <X key={f} at={f} f="glitch" v={0.35} />
    ))}
    {/* b-roll */}
    <X at={HOOK.plain - 2} f="whoosh_fast" v={0.5} />
    <X at={HOOK.studio - 24} f="riser" v={0.35} />
    <X at={HOOK.studio + 8} f="impact" v={0.5} />
    <X at={HOOK.studio + 10} f="shimmer" v={0.4} />
    <X at={LOOKS.a - 3} f="whoosh" v={0.5} />
    <X at={LOOKS.b - 1} f="pop" v={0.5} />
    <X at={LOOKS.c - 1} f="pop" v={0.5} />
    <X at={213} f="impact" v={0.45} />
    <X at={PACK.in - 3} f="whoosh_fast" v={0.5} />
    {[273, 294, 305, 327].map((f) => (
      <X key={f} at={f} f="tick" v={0.6} />
    ))}
    <X at={329} f="shimmer" v={0.35} />
    {/* showcase */}
    <X at={CUT - 38} f="riser" v={0.5} />
    {BRANDS.map((b) => (
      <React.Fragment key={b.n}>
        <X at={b.at - LEAD} f="whoosh" v={0.6} />
        <X at={b.at} f="impact" v={0.5} />
        <X at={b.mid - 1} f="pop" v={0.5} />
      </React.Fragment>
    ))}
    <X at={END - 8} f="whoosh_fast" v={0.5} />
    <X at={END} f="impact" v={0.45} />
    {/* CTA and outro */}
    <X at={END + 30} f="pop" v={0.5} />
    <X at={END + 46} f="shimmer" v={0.5} />
    <X at={END + 34} f="riser" v={0.4} />
    <X at={END + 63} f="impact" v={0.5} />
  </>
);

export const MainWithProduct: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <BaseLayer />
    <BrollLayer />
    <FxLayer />
    <TitlesLayer />
    <CaptionsLayer />
    <AudioMix />
  </AbsoluteFill>
);
