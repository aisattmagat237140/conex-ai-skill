// AE Pack showcase: every graphic back to back, labelled. Preview only (demo palette).
import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { DEMO, Palette, shade } from "./palette";
import { LogoReveal, LogoVariant } from "./logo";
import { Transition, TransitionVariant } from "./transitions";
import { LowerThird, Callout, StatCounter, MarkerText, Typewriter, GlitchText, EndCard } from "./broadcast";
import { LightLeak, ParticleBurst, Bokeh, FilmFinish } from "./fx";
import { MeshGradient, Metaballs, FlipLetters, WordSwap, SlotNumber, ScribbleCircle, ShapeBurst, MarqueeStrips, NeonText, ZoomTunnel, CardStack, InkReveal } from "./anims";
import { ChromeLogo3D, GlassCard3D, LiquidMetalBg, ProductSpin3D, BloomRings3D, ParticleGalaxy3D } from "./three";
import { KeynoteBg, MaskedHeadline, ShineTitle, BentoGrid, IslandMorph, ContainerTransform, DotsToWord, PhoneReveal, SpecList, DepthIntro, SpotlightLine } from "./keynote";
import { BlenderClip, hasBlenderFrames } from "./blender";

type Item = { name: string; dur: number; el: React.ReactNode };

const Label: React.FC<{ p: Palette; text: string }> = ({ p, text }) => (
  <div style={{ position: "absolute", top: 90, left: 0, right: 0, textAlign: "center", fontFamily: p.font, fontWeight: 700, fontSize: 34, letterSpacing: "0.25em", color: p.paper, opacity: 0.55, textTransform: "uppercase" }}>{text}</div>
);

const Panel: React.FC<{ p: Palette; letter: string; c: string }> = ({ p, letter, c }) => (
  <AbsoluteFill style={{ background: c, alignItems: "center", justifyContent: "center", fontFamily: p.font, fontWeight: 900, fontSize: 400, color: p.paper, opacity: 0.9 }}>{letter}</AbsoluteFill>
);

const buildItems = (p: Palette): Item[] => {
  const logos: LogoVariant[] = ["blur", "split", "wipe", "glitch", "spin", "stroke", "pulse"];
  const trans: TransitionVariant[] = ["bars", "iris", "liquid", "clock", "diagonal", "flash", "whip"];
  return [
    ...logos.map((v) => ({ name: `Logo reveal: ${v}`, dur: 60, el: <LogoReveal p={p} variant={v} text="BRAND" tagline="your tagline" /> })),
    ...trans.map((v) => ({
      name: `Transition: ${v}`,
      dur: 44,
      el: (
        <>
          <Sequence durationInFrames={22}><Panel p={p} letter="A" c={shade(p.primary, 0.15)} /></Sequence>
          <Sequence from={22}><Panel p={p} letter="B" c={shade(p.accent, -0.35)} /></Sequence>
          <Sequence from={10}><Transition p={p} variant={v} dur={24} /></Sequence>
        </>
      ),
    })),
    { name: "Lower third", dur: 100, el: <LowerThird p={p} name="Juan Dela Cruz" title="Founder, Brand Co." end={100} /> },
    { name: "Callout", dur: 80, el: <Callout p={p} x={260} y={1100} label="New formula" /> },
    { name: "Stat counter", dur: 80, el: <StatCounter p={p} value={12500} suffix="+" label="happy customers" /> },
    { name: "Marker highlight", dur: 70, el: <MarkerText p={p} before="Results in just" word="7 days" after="guaranteed" /> },
    { name: "Typewriter", dur: 80, el: <Typewriter p={p} text="Type anything here and it writes itself." /> },
    { name: "Glitch title", dur: 80, el: <GlitchText p={p} text="GLITCH" /> },
    { name: "End card", dur: 90, el: <EndCard p={p} logoText="BRAND" cta="Shop now" handle="@yourbrand" /> },
    { name: "Light leak", dur: 60, el: <><Panel p={p} letter="" c={shade(p.primary, 0.1)} /><LightLeak p={p} dur={60} /></> },
    { name: "Particle burst", dur: 60, el: <ParticleBurst p={p} /> },
    { name: "Bokeh + film finish", dur: 70, el: <><Bokeh p={p} /><FilmFinish /></> },
    { name: "Mesh gradient bg", dur: 70, el: <MeshGradient p={p} /> },
    { name: "Liquid metaballs", dur: 80, el: <Metaballs p={p} /> },
    { name: "3D flip letters", dur: 60, el: <FlipLetters p={p} text="LAUNCH" /> },
    { name: "Word swap", dur: 100, el: <WordSwap p={p} lead="Made for" words={["creators", "brands", "teams", "you"]} /> },
    { name: "Slot number", dur: 80, el: <SlotNumber p={p} value="98%" label="satisfaction" /> },
    { name: "Scribble circle", dur: 60, el: <ScribbleCircle p={p} text="FREE" /> },
    { name: "Shape burst", dur: 50, el: <><ShapeBurst p={p} /><ShapeBurst p={p} x={300} y={600} start={10} scale={0.6} /><ShapeBurst p={p} x={800} y={1350} start={18} scale={0.7} /></> },
    { name: "Marquee strips", dur: 80, el: <MarqueeStrips p={p} text="NEW DROP" /> },
    { name: "Neon sign", dur: 70, el: <NeonText p={p} text="OPEN" /> },
    { name: "Zoom tunnel", dur: 70, el: <ZoomTunnel p={p} text="BRAND" /> },
    { name: "3D card stack", dur: 80, el: <CardStack p={p} items={["Fast", "Simple", "Secure"]} /> },
    { name: "Ink reveal", dur: 45, el: <InkReveal p={p} /> },
    { name: "3D chrome logo", dur: 80, el: <ChromeLogo3D p={p} text="BRAND" /> },
    { name: "3D glass card", dur: 80, el: <GlassCard3D p={p} /> },
    { name: "Liquid metal shader", dur: 70, el: <LiquidMetalBg p={p} /> },
    { name: "3D product spin", dur: 80, el: <ProductSpin3D p={p} /> },
    { name: "Bloom energy rings", dur: 70, el: <BloomRings3D p={p} /> },
    { name: "Particle galaxy", dur: 80, el: <ParticleGalaxy3D p={p} /> },
    { name: "Keynote: masked headline", dur: 75, el: <><KeynoteBg p={p} /><MaskedHeadline p={p} lines={["Designed to", "move you.", "Literally."]} accentLine={2} /></> },
    { name: "Keynote: shine title", dur: 80, el: <><KeynoteBg p={p} /><ShineTitle p={p} text="Pro" sub="The most advanced yet." /></> },
    { name: "Keynote: bento grid", dur: 80, el: <><KeynoteBg p={p} /><BentoGrid p={p} tiles={[{ big: "2x", small: "faster", col: 0, row: 0, w: 2, h: 2, accent: true }, { big: "18h", small: "battery", col: 2, row: 0, w: 2, h: 1 }, { big: "4K", small: "video", col: 2, row: 1, w: 1, h: 1 }, { big: "5G", small: "ready", col: 3, row: 1, w: 1, h: 1 }, { big: "48MP", small: "main camera", col: 0, row: 2, w: 4, h: 1 }]} /></> },
    { name: "Keynote: island morph", dur: 90, el: <><KeynoteBg p={p} tone="light" /><IslandMorph p={p} title="Order on the way" detail="Arriving in 12 min" /></> },
    { name: "Keynote: container transform", dur: 85, el: <><KeynoteBg p={p} tone="dark" /><ContainerTransform p={p} label="Smart Home" heading="Everything, in one place." body="Lights, locks and cameras, together." /></> },
    { name: "Keynote: dots to word", dur: 90, el: <><KeynoteBg p={p} tone="light" /><DotsToWord p={p} word="brand" tone="light" /></> },
    { name: "Keynote: phone reveal", dur: 90, el: <><KeynoteBg p={p} /><PhoneReveal p={p} /></> },
    { name: "Keynote: spec list", dur: 80, el: <><KeynoteBg p={p} /><SpecList p={p} specs={[{ value: 48, unit: "MP", label: "Main camera" }, { value: 6.1, unit: "in", label: "Display", decimals: 1 }, { value: 29, unit: "hrs", label: "Video playback" }]} /></> },
    { name: "Keynote: depth intro", dur: 75, el: <><KeynoteBg p={p} /><DepthIntro p={p} small="And one more thing." big="Ultra." /></> },
    { name: "Keynote: spotlight line", dur: 80, el: <><KeynoteBg p={p} /><SpotlightLine p={p} text="Power that lasts all day" lit="all" /></> },
    ...(hasBlenderFrames("ae-pack/blender/chrome") ? [{ name: "Blender: 3D chrome logo", dur: 110, el: <><KeynoteBg p={p} /><BlenderClip folder="ae-pack/blender/chrome" frames={90} /></> }] : []),
  ];
};

export const AE_SHOWCASE_DURATION = buildItems(DEMO).reduce((s, i) => s + i.dur, 0);

export const AeShowcase: React.FC<{ palette?: Palette; transparent?: boolean }> = ({ palette = DEMO, transparent = false }) => {
  const p = palette;
  let at = 0;
  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : `radial-gradient(ellipse at 50% 40%, ${shade(p.primary, 0.12)} 0%, ${p.primary} 70%)` }}>
      {buildItems(p).map((it) => {
        const from = at;
        at += it.dur;
        return (
          <Sequence key={it.name} from={from} durationInFrames={it.dur} name={it.name}>
            {it.el}
            {transparent ? null : <Label p={p} text={it.name} />}
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
