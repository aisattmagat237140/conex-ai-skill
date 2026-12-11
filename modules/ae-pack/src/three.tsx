// AE Pack 3D + shaders (Three.js via @remotion/three). Frame-driven, offline (no HDR downloads),
// transparent canvas. Colours only from the Palette.
import React, { useMemo } from "react";
import { AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { Text3D, Center, Environment, Lightformer, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
const FONT_URL = staticFile("ae-pack/helvetiker_bold.typeface.json");
import { Palette, prog, EASE, shade, rand } from "./palette";

const W = 1080, H = 1920;

/** Studio reflections built from light panels (no network). */
const Studio: React.FC<{ p: Palette }> = ({ p }) => (
  <Environment resolution={256} frames={1}>
    <Lightformer intensity={4} position={[0, 5, -6]} scale={[12, 2, 1]} color={p.paper} />
    <Lightformer intensity={3} position={[-6, 1, 2]} rotation-y={Math.PI / 2} scale={[8, 3, 1]} color={p.accent} />
    <Lightformer intensity={2} position={[6, -1, 2]} rotation-y={-Math.PI / 2} scale={[8, 3, 1]} color={p.paper} />
    <Lightformer intensity={2.5} position={[2, 2, 8]} scale={[6, 1.2, 1]} color={p.paper} />
    <Lightformer intensity={1.5} position={[0, -5, 3]} rotation-x={-Math.PI / 2} scale={[10, 10, 1]} color={shade(p.accent, -0.3)} />
  </Environment>
);

const Canvas: React.FC<{ children: React.ReactNode; z?: number; fov?: number }> = ({ children, z = 10, fov = 35 }) => (
  <ThreeCanvas linear={false} width={W} height={H} gl={{ alpha: true, antialias: true, preserveDrawingBuffer: true }} camera={{ position: [0, 0, z], fov }} dpr={1}>
    {children}
  </ThreeCanvas>
);

// ---------- 1. Chrome 3D logo reveal ----------
const ChromeWord: React.FC<{ p: Palette; text: string; start: number }> = ({ p, text, start }) => {
  const f = useCurrentFrame() - start;
  const t = prog(f, 0, 40, EASE.out);
  return (
    <group rotation={[0.25 * (1 - t), (1 - t) * -2.4 + Math.sin(f / 40) * 0.12, 0]} scale={0.6 + 0.4 * t} position={[0, 0, -4 * (1 - t)]}>
      <Center>
        <Text3D font={FONT_URL} size={0.55} height={0.22} bevelEnabled bevelSize={0.04} bevelThickness={0.06} bevelSegments={6} curveSegments={10} letterSpacing={0.02}>
          {text}
          <meshPhysicalMaterial color={shade(p.paper, -0.05)} metalness={0.55} roughness={0.22} clearcoat={1} envMapIntensity={2} />
        </Text3D>
      </Center>
    </group>
  );
};

export const ChromeLogo3D: React.FC<{ p: Palette; text?: string; start?: number; bloom?: boolean }> = ({ p, text = "BRAND", start = 0, bloom = true }) => (
  <AbsoluteFill style={{ filter: bloom ? `drop-shadow(0 0 30px ${p.accent})` : undefined }}>
    <Canvas z={9}>
      <Studio p={p} />
      <ambientLight intensity={0.6} />
      <directionalLight position={[3, 4, 5]} intensity={2} />
      <ChromeWord p={p} text={text} start={start} />
    </Canvas>
  </AbsoluteFill>
);

// ---------- 2. Glass cards over brand shapes ----------
const GlassScene: React.FC<{ p: Palette; start: number }> = ({ p, start }) => {
  const f = useCurrentFrame() - start;
  const t = prog(f, 0, 36, EASE.out);
  return (
    <>
      <Studio p={p} />
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[Math.sin(f / 30 + i * 2) * 1.6, (i - 1) * 2.4 + Math.cos(f / 25 + i) * 0.4, -3]}>
          <sphereGeometry args={[1 + i * 0.25, 48, 48]} />
          <meshStandardMaterial color={i === 1 ? p.accent : shade(p.accent, i === 0 ? 0.4 : -0.35)} emissive={p.accent} emissiveIntensity={0.25} roughness={0.4} />
        </mesh>
      ))}
      <group rotation={[0.15 - 0.15 * t, (1 - t) * 1.2 + Math.sin(f / 50) * 0.15, 0]} position={[0, -6 * (1 - t), 0]}>
        <RoundedBox args={[3.6, 5.2, 0.25]} radius={0.2} smoothness={6}>
          <meshPhysicalMaterial transmission={1} thickness={1.2} roughness={0.12} ior={1.4} metalness={0} clearcoat={1} color={p.paper} />
        </RoundedBox>
      </group>
    </>
  );
};

export const GlassCard3D: React.FC<{ p: Palette; start?: number }> = ({ p, start = 0 }) => (
  <AbsoluteFill>
    <Canvas z={12}>
      <GlassScene p={p} start={start} />
    </Canvas>
  </AbsoluteFill>
);

// ---------- 3. Liquid-metal shader background ----------
const vert = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const frag = `
uniform float uTime; uniform vec3 cA; uniform vec3 cB; uniform vec3 cC; varying vec2 vUv;
vec2 h(vec2 p){ p = vec2(dot(p,vec2(127.1,311.7)), dot(p,vec2(269.5,183.3))); return -1.0 + 2.0*fract(sin(p)*43758.5453); }
float n(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.0-2.0*f);
  return mix(mix(dot(h(i),f), dot(h(i+vec2(1,0)),f-vec2(1,0)),u.x), mix(dot(h(i+vec2(0,1)),f-vec2(0,1)), dot(h(i+vec2(1,1)),f-vec2(1,1)),u.x),u.y); }
float fbm(vec2 p){ float v=0.0, a=0.5; for(int i=0;i<5;i++){ v+=a*n(p); p*=2.0; a*=0.5; } return v; }
void main(){
  vec2 uv = vUv * vec2(1.0, 1.78);
  float t = uTime * 0.15;
  vec2 q = vec2(fbm(uv*0.9 + t), fbm(uv*0.9 - t + 4.0));
  float v = fbm(uv*1.1 + q*1.6 + t);
  float bands = sin(v*6.0 + q.x*3.0)*0.5+0.5;
  vec3 col = mix(cA, cB, smoothstep(0.1, 0.9, bands));
  col = mix(col, cC, pow(smoothstep(0.82, 1.0, bands), 4.0) * 0.8);   // specular streaks
  gl_FragColor = vec4(col, 1.0);
}`;

const ShaderPlane: React.FC<{ p: Palette }> = ({ p }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const uniforms = useMemo(
    () => ({ uTime: { value: 0 }, cA: { value: new THREE.Color(shade(p.primary, -0.2)) }, cB: { value: new THREE.Color(p.accent) }, cC: { value: new THREE.Color(p.paper) } }),
    [p],
  );
  uniforms.uTime.value = f / fps;
  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial vertexShader={vert} fragmentShader={frag} uniforms={uniforms} depthWrite={false} />
    </mesh>
  );
};

export const LiquidMetalBg: React.FC<{ p: Palette }> = ({ p }) => (
  <AbsoluteFill>
    <Canvas>
      <ShaderPlane p={p} />
    </Canvas>
  </AbsoluteFill>
);

// ---------- 4. 3D product spin (placeholder can; swap geometry for a GLB) ----------
const Can: React.FC<{ p: Palette; start: number }> = ({ p, start }) => {
  const f = useCurrentFrame() - start;
  const t = prog(f, 0, 30, EASE.pop);
  return (
    <group rotation={[0.2, f / 22, -0.12]} scale={t} position={[0, Math.sin(f / 20) * 0.15, 0]}>
      <mesh>
        <cylinderGeometry args={[1.1, 1.1, 3.6, 96]} />
        <meshPhysicalMaterial color={p.accent} metalness={0.85} roughness={0.22} clearcoat={1} />
      </mesh>
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[1.115, 1.115, 1.1, 96, 1, true]} />
        <meshPhysicalMaterial color={p.paper} metalness={0.3} roughness={0.35} />
      </mesh>
      {[1.83, -1.83].map((y) => (
        <mesh key={y} position={[0, y, 0]}>
          <cylinderGeometry args={[0.98, 1.1, 0.1, 96]} />
          <meshPhysicalMaterial color={shade(p.paper, -0.25)} metalness={1} roughness={0.15} />
        </mesh>
      ))}
    </group>
  );
};

export const ProductSpin3D: React.FC<{ p: Palette; start?: number }> = ({ p, start = 0 }) => (
  <AbsoluteFill>
    <Canvas z={11}>
      <Studio p={p} />
      <Can p={p} start={start} />
    </Canvas>
  </AbsoluteFill>
);

// ---------- 5. Bloom energy rings ----------
const Rings: React.FC<{ p: Palette }> = ({ p }) => {
  const f = useCurrentFrame();
  return (
    <>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} rotation={[f / (40 + i * 9) + i, f / (55 - i * 6), i * 0.7]}>
          <torusGeometry args={[1.8 + i * 0.45, 0.035, 16, 200]} />
          <meshBasicMaterial color={new THREE.Color(i % 2 ? p.paper : p.accent)} toneMapped={false} />
        </mesh>
      ))}
      <mesh scale={0.6 + Math.sin(f / 8) * 0.05}>
        <sphereGeometry args={[1, 48, 48]} />
        <meshBasicMaterial color={new THREE.Color(p.accent)} toneMapped={false} />
      </mesh>
    </>
  );
};

export const BloomRings3D: React.FC<{ p: Palette }> = ({ p }) => (
  <AbsoluteFill style={{ filter: `drop-shadow(0 0 18px ${p.accent}) drop-shadow(0 0 50px ${p.accent})` }}>
    <Canvas z={12}>
      <Rings p={p} />
    </Canvas>
  </AbsoluteFill>
);

// ---------- 6. Particle galaxy ----------
const Galaxy: React.FC<{ p: Palette; count: number }> = ({ p, count }) => {
  const f = useCurrentFrame();
  const { positions, colors } = useMemo(() => {
    const pos = new Float32Array(count * 3), col = new Float32Array(count * 3);
    const a = new THREE.Color(p.accent), b = new THREE.Color(p.paper);
    for (let i = 0; i < count; i++) {
      const r = Math.pow(rand(i), 0.6) * 5, arm = (i % 3) * ((Math.PI * 2) / 3), spin = r * 1.1;
      const s = (rand(i + 1) - 0.5) * (0.6 / (r + 0.4));
      pos[i * 3] = Math.cos(arm + spin) * r + s;
      pos[i * 3 + 1] = (rand(i + 2) - 0.5) * 0.3;
      pos[i * 3 + 2] = Math.sin(arm + spin) * r + s;
      const c = a.clone().lerp(b, 1 - r / 5);
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    return { positions: pos, colors: col };
  }, [p, count]);
  return (
    <points rotation={[0.9, f / 90, 0]}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.035} vertexColors sizeAttenuation transparent opacity={0.95} toneMapped={false} />
    </points>
  );
};

export const ParticleGalaxy3D: React.FC<{ p: Palette; count?: number }> = ({ p, count = 30000 }) => (
  <AbsoluteFill style={{ filter: `drop-shadow(0 0 10px ${p.accent})` }}>
    <Canvas z={12}>
      <Galaxy p={p} count={count} />
    </Canvas>
  </AbsoluteFill>
);
