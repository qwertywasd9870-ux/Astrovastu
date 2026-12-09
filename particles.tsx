
import * as THREE from "three";
import { forwardRef, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { sample } from "./path";
import { U, U6, journey } from "@/lib/journey";

const smoothstep = THREE.MathUtils.smoothstep;

type MotionRef = React.RefObject<number>;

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

export const Glow = forwardRef<
  THREE.Sprite,
  {
    position?: [number, number, number];
    size?: number;
    color?: string;
    opacity?: number;
  }
>(function Glow({ position = [0, 0, 0], size = 6, color = "#8b5cf6", opacity = 0.5 }, ref) {
  const tex = useGlowTexture();
  return (
    <sprite ref={ref} position={position} scale={[size, size, 1]}>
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
});

/* ------------------------------------------------------------------ */
/* Spiral galaxy                                                       */
/* ------------------------------------------------------------------ */

export const GALAXY_RADIUS = 34;
/** radians of spiral winding per unit of radius (shared by stars and arm haze) */
export const ARM_SPIN = 0.2;
export const ARMS = 3;

const galaxyVert = /* glsl */ `
uniform float uPixel;
uniform float uSize;
uniform float uTime;
attribute float aScale;
attribute vec3 aColor;
varying vec3 vColor;
varying float vFade;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  float size = uSize * aScale * uPixel * (62.0 / -mv.z);
  gl_PointSize = clamp(size, 1.5 * uPixel, 11.0 * uPixel);
  vColor = aColor;
  // big (near) points stack into clipped white blobs: thin them out
  float bigK = 1.0 - 0.72 * smoothstep(3.5, 11.0, size / uPixel);
  float tw = 0.82 + 0.18 * sin(uTime * (0.4 + aScale * 0.5) + position.x * 3.7 + position.z * 1.9);
  vFade = smoothstep(0.6, 6.0, -mv.z) * tw * bigK;
  // seen edge-on from far away the whole disc piles onto one line and clips to white: ease it back
  vec3 wp = (modelMatrix * vec4(position, 1.0)).xyz;
  vec3 vd = normalize(cameraPosition - wp);
  float edge = 1.0 - abs(vd.y);
  float far = smoothstep(14.0, 48.0, length(cameraPosition - wp));
  vFade *= 1.0 - 0.68 * edge * edge * far;
}
`;

const galaxyFrag = /* glsl */ `
uniform float uFade;
varying vec3 vColor;
varying float vFade;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.0, d);
  a = pow(a, 2.0);
  gl_FragColor = vec4(vColor, a * 0.8 * vFade * uFade);
}
`;

function buildGalaxy(count: number, radius: number) {
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  const scale = new Float32Array(count);
  const core = new THREE.Color("#a8eeff");
  const inner = new THREE.Color("#7ff0ff");
  const mid = new THREE.Color("#8f6bff");
  const outer = new THREE.Color("#3a6dff");
  const white = new THREE.Color("#ffffff");
  const pink = new THREE.Color("#c9a4ff");
  const tmp = new THREE.Color();
  const sign = () => (Math.random() < 0.5 ? 1 : -1);

  for (let i = 0; i < count; i++) {
    let x: number, y: number, z: number, t: number;
    if (i < count * 0.05) {
      // bulge
      const rr = Math.pow(Math.random(), 1.7) * radius * 0.22;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      x = rr * Math.sin(ph) * Math.cos(th);
      y = rr * Math.cos(ph) * 0.55;
      z = rr * Math.sin(ph) * Math.sin(th);
      t = rr / radius;
    } else {
      const rr = Math.pow(Math.random(), 1.45) * radius;
      const branch = ((i % ARMS) / ARMS) * Math.PI * 2;
      const spin = rr * ARM_SPIN;
      const rx = Math.pow(Math.random(), 3) * sign() * 0.38 * rr;
      const ry = Math.pow(Math.random(), 3) * sign() * 0.1 * rr * (1.2 - rr / radius) + (Math.random() - 0.5) * 0.25;
      const rz = Math.pow(Math.random(), 3) * sign() * 0.38 * rr;
      x = Math.cos(branch + spin) * rr + rx;
      y = ry;
      z = Math.sin(branch + spin) * rr + rz;
      t = rr / radius;
    }
    pos.set([x, y, z], i * 3);
    if (t < 0.12) tmp.copy(core).lerp(inner, t / 0.12);
    else if (t < 0.45) tmp.copy(inner).lerp(mid, (t - 0.12) / 0.33);
    else tmp.copy(mid).lerp(outer, Math.min(1, (t - 0.45) / 0.55));
    const r = Math.random();
    if (r < 0.07) tmp.lerp(white, 0.85);
    else if (r < 0.14) tmp.lerp(pink, 0.5);
    // the bulge is very dense: dim it so additive blending glows instead of clipping to white
    const dense = i < count * 0.05 ? 0.3 : t < 0.25 ? 0.35 : 1;
    const b = (0.6 + Math.random() * 0.6) * dense;
    col.set([tmp.r * b, tmp.g * b, tmp.b * b], i * 3);
    scale[i] = (0.5 + Math.pow(Math.random(), 3) * 2.6) * (i < count * 0.05 ? 0.7 : 1);
  }
  return { pos, col, scale };
}

export const Galaxy = forwardRef<THREE.Points, { count: number; radius?: number; size?: number }>(function Galaxy(
  { count, radius = GALAXY_RADIUS, size = 2.4 },
  ref,
) {
  const dpr = useThree((s) => s.viewport.dpr);
  const data = useMemo(() => buildGalaxy(count, radius), [count, radius]);
  const mat = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({ uPixel: { value: 1 }, uSize: { value: size }, uFade: { value: 1 }, uTime: { value: 0 } }),
    [size],
  );
  useFrame((s) => {
    if (!mat.current) return;
    mat.current.uniforms.uPixel.value = dpr;
    mat.current.uniforms.uTime.value = s.clock.elapsedTime;
  });
  return (
    <points ref={ref} frustumCulled={false}>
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
  );
});

/** Soft glow haze lying in the disc plane (adds body to the arms when seen from above). */
function makeDiscTexture() {
  const S = 512;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d")!;
  const img = g.createImageData(S, S);
  const cInner = [200, 245, 255];
  const cMid = [150, 110, 255];
  const cOuter = [60, 110, 255];
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const px = ((x + 0.5) / S - 0.5) * 2;
      const pz = ((y + 0.5) / S - 0.5) * 2;
      const r = Math.hypot(px, pz); // 0..1 (1 = galaxy radius)
      const th = Math.atan2(pz, px);
      let arm = 0;
      for (let k = 0; k < ARMS; k++) {
        let d = th - ((k / ARMS) * Math.PI * 2 + r * GALAXY_RADIUS * ARM_SPIN);
        d = Math.atan2(Math.sin(d), Math.cos(d));
        arm += Math.exp(-(d * d) / (2 * 0.28 * 0.28));
      }
      const fall = Math.pow(Math.max(0, 1 - r), 1.4);
      const bulge = Math.exp(-r * r * 70);
      const a = Math.min(1, (arm * 0.55 + 0.12) * fall + bulge * 0.45);
      const m = r < 0.3 ? r / 0.3 : 1;
      const mixA = r < 0.3 ? cInner : cMid;
      const mixB = r < 0.3 ? cMid : cOuter;
      const tt = r < 0.3 ? m : Math.min(1, (r - 0.3) / 0.7);
      const i = (y * S + x) * 4;
      // brightness baked into RGB (opaque alpha) so canvas premultiplication can't wash colours to grey
      img.data[i] = (mixA[0] + (mixB[0] - mixA[0]) * tt) * a;
      img.data[i + 1] = (mixA[1] + (mixB[1] - mixA[1]) * tt) * a;
      img.data[i + 2] = (mixA[2] + (mixB[2] - mixA[2]) * tt) * a;
      img.data[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function DiscHaze({ opacity = 0.5 }: { opacity?: number }) {
  const tex = useMemo(() => makeDiscTexture(), []);
  const mats = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const R = GALAXY_RADIUS * 1.02;
  const ys = [-0.25, 0, 0.25];
  useFrame(() => {
    // the haze is a far-view effect: dissolve it once we are inside the disc
    const away = smoothstep(journey.u, U6(0.22), U6(0.42));
    // …and it returns as we leave the nebula, so the finale sees the whole galaxy again
    const back = smoothstep(journey.u, U(6.3), U(7.6));
    const k = 1 - away * (1 - 0.7 * back);
    mats.current.forEach((m, i) => {
      if (m) m.opacity = opacity * (i === 1 ? 1 : 0.55) * k;
    });
  });
  return (
    <>
      {ys.map((y, i) => (
        <mesh key={i} position={[0, y, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={-1}>
          <planeGeometry args={[R * 2, R * 2]} />
          <meshBasicMaterial
            ref={(m) => {
              mats.current[i] = m;
            }}
            map={tex}
            transparent
            opacity={opacity}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Star fields                                                         */
/* ------------------------------------------------------------------ */

const starVert = /* glsl */ `
uniform float uTime;
uniform float uPixel;
uniform float uBase;
attribute float aRand;
attribute vec3 aColor;
varying vec3 vColor;
varying float vTw;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  float size = (0.8 + aRand * 2.2) * uPixel * (uBase / max(8.0, -mv.z));
  gl_PointSize = clamp(size, 1.3 * uPixel, 8.0 * uPixel);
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

const PALETTE = ["#ffffff", "#bfe9ff", "#a5b4fc", "#c4b5fd", "#67e8f9", "#ffffff"].map((c) => new THREE.Color(c));

function StarPoints({ positions, motion, base }: { positions: Float32Array; motion: MotionRef; base: number }) {
  const dpr = useThree((s) => s.viewport.dpr);
  const count = positions.length / 3;
  const data = useMemo(() => {
    const col = new Float32Array(count * 3);
    const rnd = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const c = PALETTE[Math.floor(Math.random() * PALETTE.length)];
      col.set([c.r, c.g, c.b], i * 3);
      rnd[i] = Math.random();
    }
    return { col, rnd };
  }, [count]);
  const mat = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uPixel: { value: 1 }, uBase: { value: base } }), [base]);
  useFrame((s) => {
    if (!mat.current) return;
    mat.current.uniforms.uTime.value = s.clock.elapsedTime * (motion.current ?? 1);
    mat.current.uniforms.uPixel.value = dpr;
  });
  return (
    <points frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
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

/** Distant stars on a huge sphere: the deep-space backdrop. */
export function Backdrop({ count, motion }: { count: number; motion: MotionRef }) {
  const positions = useMemo(() => {
    const p = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      const r = 520 + Math.random() * 80;
      p.set([r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph), r * Math.sin(ph) * Math.sin(th)], i * 3);
    }
    return p;
  }, [count]);
  return <StarPoints positions={positions} motion={motion} base={900} />;
}

/** Stars scattered around the flight path: gives hard parallax while you fly through. */
export function PathDust({ count, motion }: { count: number; motion: MotionRef }) {
  const positions = useMemo(() => {
    const p = new Float32Array(count * 3);
    const f = sample(0);
    for (let i = 0; i < count; i++) {
      const u = U(1.4) + Math.random() * (1 - U(1.4));
      sample(u, f);
      const r = 2 + Math.pow(Math.random(), 0.8) * 22;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      p.set(
        [
          f.pos.x + f.fwd.x * (Math.random() * 20) + r * Math.sin(ph) * Math.cos(th),
          f.pos.y + f.fwd.y * (Math.random() * 20) + r * Math.cos(ph) * 0.7,
          f.pos.z + f.fwd.z * (Math.random() * 20) + r * Math.sin(ph) * Math.sin(th),
        ],
        i * 3,
      );
    }
    return p;
  }, [count]);
  return <StarPoints positions={positions} motion={motion} base={60} />;
}
