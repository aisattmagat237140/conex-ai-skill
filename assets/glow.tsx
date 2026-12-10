// Glow-split primitives for CONEX overlays. Copy into src/<project>/ (don't import across clients).
//
// layer = "full"  -> preview: crisp element + halo, as designed
// layer = "solid" -> transparent .mov: crisp element only (no halo, so alpha blending can't dull it)
// layer = "glow"  -> halo only, on pure black: set to Screen/Add in CapCut, or unmult to alpha
//
// Usage: const layer = useLayer(props.layer); wrap the whole overlay in <LayerRoot layer={layer}>.
import React from "react";
import { AbsoluteFill } from "remotion";

export type Layer = "full" | "solid" | "glow";
const LayerCtx = React.createContext<Layer>("full");
export const useLayer = (l?: Layer): Layer => l ?? "full";

export const useLayerCtx = (): Layer => React.useContext(LayerCtx);

export const LayerRoot: React.FC<{ layer: Layer; children: React.ReactNode }> = ({ layer, children }) => (
  <LayerCtx.Provider value={layer}>
    {/* only the glow pass gets a background: pure black, so Screen/Add and unmult work */}
    <AbsoluteFill style={layer === "glow" ? { backgroundColor: "#000" } : undefined}>{children}</AbsoluteFill>
  </LayerCtx.Provider>
);

type GlowProps = {
  children: React.ReactNode;
  color: string;          // a theme.ts colour only
  radius?: number;        // halo blur in px
  strength?: number;      // halo brightness multiplier (1 = as designed)
  style?: React.CSSProperties;
};

// Halo = a blurred copy of the element. Crisp copy = the element itself.
const Halo: React.FC<GlowProps> = ({ children, color, radius = 24, strength = 1 }) => (
  <div
    aria-hidden
    style={{
      position: "absolute", inset: 0, pointerEvents: "none",
      filter: `blur(${radius}px) brightness(${strength})`,
      color, // text inside inherits the glow colour
    }}
  >
    {children}
  </div>
);

export const Glow: React.FC<GlowProps> = (p) => {
  const layer = React.useContext(LayerCtx);
  return (
    <div style={{ position: "relative", display: "inline-block", ...p.style }}>
      {layer !== "solid" && <Halo {...p} />}
      {/* in the glow pass the crisp copy stays for layout but is invisible */}
      <div style={{ position: "relative", visibility: layer === "glow" ? "hidden" : "visible" }}>{p.children}</div>
    </div>
  );
};

// Anything that is ONLY light (light sweeps, flares, bloom blobs): visible in full + glow, gone in solid.
export const LightOnly: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const layer = React.useContext(LayerCtx);
  return layer === "solid" ? null : <>{children}</>;
};

// Anything that must NOT appear in the glow pass (solid cards, photos, dark text).
export const SolidOnly: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const layer = React.useContext(LayerCtx);
  return layer === "glow" ? null : <>{children}</>;
};
