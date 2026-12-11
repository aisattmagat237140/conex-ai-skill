// Plays a Blender render (transparent PNG sequence in public/<folder>/0001.png ...) inside a reel.
// Render it first: blender -b -P scripts/blender/logo_reveal.py -- <config.json>  (see the module docs)
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, getStaticFiles } from "remotion";

/** True when the frames for this folder exist in public/ (they are rendered per PC, not committed). */
export const hasBlenderFrames = (folder: string) => getStaticFiles().some((f) => f.name.startsWith(`${folder}/`) && f.name.endsWith("0001.png"));

export const BlenderClip: React.FC<{ folder: string; frames: number; start?: number; hold?: boolean; style?: React.CSSProperties }> = ({ folder, frames, start = 0, hold = true, style }) => {
  const f = useCurrentFrame() - start;
  if (f < 0 || (!hold && f >= frames)) return null;
  const n = Math.min(frames, Math.max(1, f + 1));
  return (
    <AbsoluteFill style={style}>
      <Img src={staticFile(`${folder}/${String(n).padStart(4, "0")}.png`)} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
