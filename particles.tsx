"use client";

import * as THREE from "three";
import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { journey } from "./journey";

/* ------------------------------------------------------------------ */
/* Shared helpers                                                      */
/* ------------------------------------------------------------------ */

let cachedGlow: THREE.CanvasTexture | null = null;

export function useGlowTexture() {
  return useMemo(() => {
    if (cachedGlow) return cachedGlow;
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d")!;
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, "rgba(255,255,255,1)");
    gr.addColorStop(0.2, "rgba(255,255,255,0.45)");
    gr.addColorStop(0.55, "rgba(255,255,255,0.1)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    cachedGlow = t;
    return t;
  }, []);
}

export function Glow({
  position = [0, 0, 0],
  size = 6,
  color = "#8b5cf6",
  opacity = 0.5,
}: {
  position?: [number, number, number];
  size?: number;
  color?: string;
  opacity?: number;
}) {
  const tex = useGlowTexture();
  return (
    <sprite position={position} scale={[size, size, 1]}>
      <spriteMaterial
        map={tex}
        color={color}
        transparent
        opacity={opacity}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </sprite>
  );
}

/* ------------------------------------------------------------------ */
/* Spiral galaxy                                                       */
/* ------------------------------------------------------------------ */

const galaxyVert = /* glsl */ `
uniform float uTime;
uniform float uPixel;
uniform float uSize;
attribute float aScale;
attribute vec3 aColor;
varying vec3 vColor;
varying float vFade;
void main() {
  vec3 p = position;
  float r = length(p.xz);
  float ang = uTime * 0.16 / (1.0 + r * 0.1);
  float c = cos(ang);
  float s = sin(ang);
  p.xz = vec2(c * p.x - s * p.z, s * p.x + c * p.z);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  float size = uSize * aScale * uPixel * (60.0 / -mv.z);
  gl_PointSize = clamp(size, 1.0 * uPixel, 14.0 * uPixel);
  vColor = aColor;
  vFade = smoothstep(0.8, 7.0, -mv.z);
}
`;

const galaxyFrag = /* glsl */ `
uniform float uFade;
varying vec3 vColor;
varying float vFade;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.0, d);
  a = pow(a, 2.2);
  gl_FragColor = vec4(vColor * 0.95, a * 0.85 * vFade * uFade);
}
`;

function buildGalaxy(count: number, radius: number, arms: number) {
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  const scale = new Float32Array(count);
  const inner = new THREE.Color("#b6f3ff");
  const mid = new THREE.Color("#8b5cf6");
  const outer = new THREE.Color("#2f6bff");
  const tmp = new THREE.Color();
  const sign = () => (Math.random() < 0.5 ? 1 : -1);

  for (let i = 0; i < count; i++) {
    let x: number, y: number, z: number, t: number;
    if (i < count * 0.16) {
      // bulge
      const rr = Math.pow(Math.random(), 1.8) * radius * 0.2;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      x = rr * Math.sin(ph) * Math.cos(th);
      y = rr * Math.cos(ph) * 0.6;
      z = rr * Math.sin(ph) * Math.sin(th);
      t = rr / radius;
    } else {
      const rr = Math.pow(Math.random(), 1.6) * radius;
      const branch = ((i % arms) / arms) * Math.PI * 2;
      const spin = rr * 0.26;
      const rx = Math.pow(Math.random(), 3) * sign() * 0.42 * rr;
      const ry = Math.pow(Math.random(), 3) * sign() * 0.1 * rr * (1.2 - rr / radius);
      const rz = Math.pow(Math.random(), 3) * sign() * 0.42 * rr;
      x = Math.cos(branch + spin) * rr + rx;
      y = ry;
      z = Math.sin(branch + spin) * rr + rz;
      t = rr / radius;
    }
    pos.set([x, y, z], i * 3);
    if (t < 0.3) tmp.copy(inner).lerp(mid, t / 0.3);
    else tmp.copy(mid).lerp(outer, Math.min(1, (t - 0.3) / 0.7));
    const b = 0.55 + Math.random() * 0.6;
    col.set([tmp.r * b, tmp.g * b, tmp.b * b], i * 3);
    scale[i] = 0.5 + Math.pow(Math.random(), 3) * 2.4;
  }
  return { pos, col, scale };
}

export const GALAXY_ROTATION: [number, number, number] = [0.95, 0, 0.28];

export function Galaxy({
  count,
  radius = 26,
  position,
  motion,
  glow = true,
  size = 2.1,
  fadeIn = false,
}: {
  count: number;
  radius?: number;
  position: [number, number, number];
  motion: React.RefObject<number>;
  glow?: boolean;
  size?: number;
  /** fade this layer in as the camera dives (keeps the hero identical) */
  fadeIn?: boolean;
}) {
  const dpr = useThree((s) => s.viewport.dpr);
  const data = useMemo(() => buildGalaxy(count, radius, 3), [count, radius]);
  const mat = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({ uTime: { value: 0 }, uPixel: { value: 1 }, uSize: { value: size }, uFade: { value: fadeIn ? 0 : 1 } }),
    [size, fadeIn],
  );
  useFrame((s) => {
    if (!mat.current) return;
    mat.current.uniforms.uTime.value = s.clock.elapsedTime * (motion.current ?? 1);
    mat.current.uniforms.uPixel.value = dpr;
    if (fadeIn) mat.current.uniforms.uFade.value = THREE.MathUtils.smoothstep(journey.u, 0.18, 0.5);
  });
  return (
    <group position={position} rotation={GALAXY_ROTATION}>
      <points frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[data.pos, 3]} />
          <bufferAttribute attach="attributes-aColor" args={[data.col, 3]} />
          <bufferAttribute attach="attributes-aScale" args={[data.scale, 1]} />
        </bufferGeometry>
        <shaderMaterial
          ref={mat}
          uniforms={uniforms}
          vertexShader={galaxyVert}
          fragmentShader={galaxyFrag}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
      {glow && (
        <>
          <Glow size={radius * 0.9} color="#7c5cff" opacity={0.22} />
          <Glow size={radius * 0.38} color="#67e8f9" opacity={0.35} />
          <Glow size={radius * 0.12} color="#ffffff" opacity={0.6} />
        </>
      )}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Starfield                                                           */
/* ------------------------------------------------------------------ */

const starVert = /* glsl */ `
uniform float uTime;
uniform float uPixel;
attribute float aRand;
attribute vec3 aColor;
varying vec3 vColor;
varying float vTw;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  float size = (0.8 + aRand * 2.2) * uPixel * (46.0 / max(8.0, -mv.z));
  gl_PointSize = clamp(size, 1.2 * uPixel, 7.0 * uPixel);
  vColor = aColor;
  vTw = 0.55 + 0.45 * sin(uTime * (0.6 + aRand * 2.0) + aRand * 60.0);
}
`;

const starFrag = /* glsl */ `
varying vec3 vColor;
varying float vTw;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.0, d);
  a = pow(a, 1.6) * vTw;
  gl_FragColor = vec4(vColor, a);
}
`;

export function Stars({ count, motion }: { count: number; motion: React.RefObject<number> }) {
  const dpr = useThree((s) => s.viewport.dpr);
  const data = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const rnd = new Float32Array(count);
    const palette = ["#ffffff", "#bfe9ff", "#a5b4fc", "#c4b5fd", "#67e8f9"].map((c) => new THREE.Color(c));
    for (let i = 0; i < count; i++) {
      pos.set(
        [(Math.random() - 0.5) * 300, (Math.random() - 0.5) * 190, 50 - Math.random() * 230],
        i * 3,
      );
      const c = palette[Math.floor(Math.random() * palette.length)];
      col.set([c.r, c.g, c.b], i * 3);
      rnd[i] = Math.random();
    }
    return { pos, col, rnd };
  }, [count]);
  const mat = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uPixel: { value: 1 } }), []);
  useFrame((s) => {
    if (!mat.current) return;
    mat.current.uniforms.uTime.value = s.clock.elapsedTime * (motion.current ?? 1);
    mat.current.uniforms.uPixel.value = dpr;
  });
  return (
    <points frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[data.pos, 3]} />
        <bufferAttribute attach="attributes-aColor" args={[data.col, 3]} />
        <bufferAttribute attach="attributes-aRand" args={[data.rnd, 1]} />
      </bufferGeometry>
      <shaderMaterial
        ref={mat}
        uniforms={uniforms}
        vertexShader={starVert}
        fragmentShader={starFrag}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

/* ------------------------------------------------------------------ */
/* Nebula clouds along the flight path                                 */
/* ------------------------------------------------------------------ */

const NEBULAE: { p: [number, number, number]; s: number; c: string; o: number }[] = [
  { p: [-16, 7, -18], s: 46, c: "#6d28d9", o: 0.2 },
  { p: [18, -5, -28], s: 52, c: "#1d4ed8", o: 0.22 },
  { p: [-10, -8, -64], s: 54, c: "#7c3aed", o: 0.2 },
  { p: [16, 6, -72], s: 50, c: "#0891b2", o: 0.16 },
  { p: [-14, 4, -96], s: 56, c: "#2563eb", o: 0.18 },
  { p: [12, -4, -112], s: 60, c: "#8b5cf6", o: 0.22 },
  { p: [0, 10, 0], s: 40, c: "#4f46e5", o: 0.14 },
  { p: [0, 0, -128], s: 70, c: "#22d3ee", o: 0.14 },
];

export function Nebulae() {
  return (
    <>
      {NEBULAE.map((n, i) => (
        <Glow key={i} position={n.p} size={n.s} color={n.c} opacity={n.o} />
      ))}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Dust & gas lanes: big soft billboards that you fly through          */
/* ------------------------------------------------------------------ */

const dustVert = /* glsl */ `
uniform float uTime;
uniform float uPixel;
uniform float uFade;
attribute float aSize;
attribute float aAlpha;
attribute vec3 aColor;
varying vec3 vColor;
varying float vAlpha;
void main() {
  vec3 p = position;
  float r = length(p.xz);
  float ang = uTime * 0.16 / (1.0 + r * 0.1);
  float c = cos(ang);
  float s = sin(ang);
  p.xz = vec2(c * p.x - s * p.z, s * p.x + c * p.z);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  float d = max(0.001, -mv.z);
  gl_PointSize = clamp(aSize * uPixel * (110.0 / d), 2.0, 560.0 * uPixel);
  vColor = aColor;
  // dissolve as we pass through them so nothing ever blocks the view
  vAlpha = aAlpha * uFade * smoothstep(1.5, 9.0, d) * (1.0 - smoothstep(70.0, 140.0, d));
}
`;

const dustFrag = /* glsl */ `
varying vec3 vColor;
varying float vAlpha;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  float a = pow(clamp(1.0 - d, 0.0, 1.0), 2.2);
  gl_FragColor = vec4(vColor, a * vAlpha);
}
`;

export function Dust({
  count,
  radius = 24,
  position,
  motion,
}: {
  count: number;
  radius?: number;
  position: [number, number, number];
  motion: React.RefObject<number>;
}) {
  const dpr = useThree((s) => s.viewport.dpr);
  const data = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const size = new Float32Array(count);
    const alpha = new Float32Array(count);
    const palette = ["#22d3ee", "#6366f1", "#8b5cf6", "#3b82f6", "#c084fc", "#67e8f9"].map((c) => new THREE.Color(c));
    for (let i = 0; i < count; i++) {
      const rr = 1.5 + Math.pow(Math.random(), 0.85) * radius;
      const branch = ((i % 3) / 3) * Math.PI * 2;
      const spin = rr * 0.26;
      const jitter = (Math.random() - 0.5) * rr * 0.34;
      const jitter2 = (Math.random() - 0.5) * rr * 0.34;
      pos.set(
        [Math.cos(branch + spin) * rr + jitter, (Math.random() - 0.5) * 1.6, Math.sin(branch + spin) * rr + jitter2],
        i * 3,
      );
      const c = palette[Math.floor(Math.random() * palette.length)];
      col.set([c.r, c.g, c.b], i * 3);
      size[i] = 3 + Math.random() * 9;
      alpha[i] = 0.035 + Math.random() * 0.06;
    }
    return { pos, col, size, alpha };
  }, [count, radius]);
  const mat = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uPixel: { value: 1 }, uFade: { value: 0.3 } }), []);
  useFrame((s) => {
    if (!mat.current) return;
    mat.current.uniforms.uTime.value = s.clock.elapsedTime * (motion.current ?? 1);
    mat.current.uniforms.uPixel.value = dpr;
    mat.current.uniforms.uFade.value = 0.3 + 0.7 * THREE.MathUtils.smoothstep(journey.u, 0.1, 0.45);
  });
  return (
    <group position={position} rotation={GALAXY_ROTATION}>
      <points frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[data.pos, 3]} />
          <bufferAttribute attach="attributes-aColor" args={[data.col, 3]} />
          <bufferAttribute attach="attributes-aSize" args={[data.size, 1]} />
          <bufferAttribute attach="attributes-aAlpha" args={[data.alpha, 1]} />
        </bufferGeometry>
        <shaderMaterial
          ref={mat}
          uniforms={uniforms}
          vertexShader={dustVert}
          fragmentShader={dustFrag}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}
