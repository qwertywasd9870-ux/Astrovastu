import * as THREE from "three";
import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { ARMS, ARM_SPIN, GALAXY_RADIUS } from "./particles";
import { anchor, U } from "./path";
import { journey } from "@/lib/journey";

type V3 = [number, number, number];
type MotionRef = React.RefObject<number>;

/* ------------------------------------------------------------------ */
/* Procedural gas-cloud texture atlas (two 256² clouds side by side)    */
/* ------------------------------------------------------------------ */

function hash(x: number, y: number, s: number) {
  const n = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453;
  return n - Math.floor(n);
}
function vnoise(x: number, y: number, s: number) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi, s);
  const b = hash(xi + 1, yi, s);
  const c = hash(xi, yi + 1, s);
  const d = hash(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x: number, y: number, s: number, oct = 5) {
  let sum = 0;
  let amp = 0.5;
  let f = 1;
  for (let i = 0; i < oct; i++) {
    sum += amp * vnoise(x * f, y * f, s + i * 17);
    f *= 2.03;
    amp *= 0.5;
  }
  return sum;
}
const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

let cachedCloud: THREE.CanvasTexture | null = null;
function cloudTexture() {
  if (cachedCloud) return cachedCloud;
  const T = 256;
  const c = document.createElement("canvas");
  c.width = T * 2;
  c.height = T;
  const g = c.getContext("2d")!;
  const img = g.createImageData(T * 2, T);
  for (let tile = 0; tile < 2; tile++) {
    const seed = 3 + tile * 41;
    for (let y = 0; y < T; y++) {
      for (let x = 0; x < T; x++) {
        const nx = x / T;
        const ny = y / T;
        const dx = nx - 0.5;
        const dy = ny - 0.5;
        // domain-warped fbm: wispy, filamentary gas
        const w1 = fbm(nx * 2.2 + 5, ny * 2.2 + 9, seed + 1, 4) - 0.5;
        const w2 = fbm(nx * 2.2 + 11, ny * 2.2 + 2, seed + 2, 4) - 0.5;
        const d = fbm(nx * 3.2 + w1 * 2.2, ny * 3.2 + w2 * 2.2, seed, 5);
        const r = Math.hypot(dx, dy) * 2 + (fbm(nx * 4, ny * 4, seed + 7, 3) - 0.5) * 0.28;
        const edge = Math.min(nx, 1 - nx, ny, 1 - ny);
        const mask = smooth(0.9, 0.12, r) * smooth(0.0, 0.14, edge);
        const dens = smooth(0.3, 0.82, d) * mask;
        const detail = fbm(nx * 7 + w2 * 3, ny * 7 + w1 * 3, seed + 3, 4);
        const i = (y * T * 2 + tile * T + x) * 4;
        img.data[i] = Math.min(255, dens * 255 * 1.15);
        img.data[i + 1] = detail * 255;
        img.data[i + 2] = 255;
        img.data[i + 3] = 255;
      }
    }
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.anisotropy = 4;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  cachedCloud = t;
  return t;
}

/* ------------------------------------------------------------------ */
/* Instanced billboard renderer                                         */
/* ------------------------------------------------------------------ */

export type Puff = { p: V3; size: number; rot: number; seed: number; alpha: number; color: THREE.Color };

const vert = /* glsl */ `
attribute vec3 iPos;
attribute vec4 iData;   // size, rot, seed, alpha
attribute vec3 iColor;
uniform float uTime;
uniform float uGlobal;
varying vec2 vUv;
varying vec3 vColor;
varying float vA;
varying float vTile;
void main() {
  vec4 mv = modelViewMatrix * vec4(iPos, 1.0);
  float rot = iData.y + uTime * (iData.z - 0.5) * 0.07;
  float c = cos(rot);
  float s = sin(rot);
  vec2 q = vec2(c * position.x - s * position.y, s * position.x + c * position.y);
  mv.xy += q * iData.x;
  gl_Position = projectionMatrix * mv;
  float d = -mv.z;
  // clears gently as the camera enters a puff, so flying through never pops
  float nearFade = smoothstep(iData.x * 0.04, iData.x * 0.6, d);
  float farFade = 1.0 - smoothstep(170.0, 330.0, d);
  vA = iData.w * nearFade * farFade * uGlobal;
  vUv = uv;
  vTile = step(0.5, fract(iData.z * 7.13));
  vColor = iColor;
}
`;

const frag = /* glsl */ `
uniform sampler2D uTex;
varying vec2 vUv;
varying vec3 vColor;
varying float vA;
varying float vTile;
void main() {
  vec2 uv = vec2(vUv.x * 0.5 + 0.5 * vTile, vUv.y);
  vec4 t = texture2D(uTex, uv);
  float a = t.r * vA;
  vec3 col = vColor * (0.6 + 0.8 * t.g);
  gl_FragColor = vec4(col, a);
}
`;

export function PuffCloud({
  puffs,
  motion,
  fadeOut,
}: {
  puffs: Puff[];
  motion: MotionRef;
  /** dissolve this layer between two journey progress values (far-view layers) */
  fadeOut?: [number, number];
}) {
  const { geometry, material } = useMemo(() => {
    const n = puffs.length;
    const plane = new THREE.PlaneGeometry(1, 1);
    const geo = new THREE.InstancedBufferGeometry();
    geo.index = plane.index;
    geo.setAttribute("position", plane.getAttribute("position"));
    geo.setAttribute("uv", plane.getAttribute("uv"));
    const pos = new Float32Array(n * 3);
    const dat = new Float32Array(n * 4);
    const col = new Float32Array(n * 3);
    puffs.forEach((p, i) => {
      pos.set(p.p, i * 3);
      dat.set([p.size, p.rot, p.seed, p.alpha], i * 4);
      col.set([p.color.r, p.color.g, p.color.b], i * 3);
    });
    geo.setAttribute("iPos", new THREE.InstancedBufferAttribute(pos, 3));
    geo.setAttribute("iData", new THREE.InstancedBufferAttribute(dat, 4));
    geo.setAttribute("iColor", new THREE.InstancedBufferAttribute(col, 3));
    geo.instanceCount = n;
    const mat = new THREE.ShaderMaterial({
      uniforms: { uTex: { value: cloudTexture() }, uTime: { value: 0 }, uGlobal: { value: 1 } },
      vertexShader: vert,
      fragmentShader: frag,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return { geometry: geo, material: mat };
  }, [puffs]);

  useFrame((s) => {
    material.uniforms.uTime.value = s.clock.elapsedTime * (motion.current ?? 1);
    if (fadeOut) material.uniforms.uGlobal.value = 1 - THREE.MathUtils.smoothstep(journey.u, fadeOut[0], fadeOut[1]);
  });

  return <mesh geometry={geometry} material={material} frustumCulled={false} renderOrder={2} />;
}

/* ------------------------------------------------------------------ */
/* Puff generators                                                      */
/* ------------------------------------------------------------------ */

function rand(a: number, b: number) {
  return a + Math.random() * (b - a);
}
function gauss() {
  return (Math.random() + Math.random() + Math.random() - 1.5) / 1.5; // ≈ -1..1, bell-shaped
}
const col = (c: string) => new THREE.Color(c);

type CloudSpec = {
  center: THREE.Vector3;
  radius: number;
  count: number;
  palette: string[];
  /** radii multiplier per axis (x, y, z) */
  shape?: V3;
  alpha?: [number, number];
  size?: [number, number];
};

function cloud(spec: CloudSpec): Puff[] {
  const { center, radius, count, palette, shape = [1, 1, 1], alpha = [0.05, 0.14], size = [0.45, 1] } = spec;
  const cols = palette.map(col);
  const out: Puff[] = [];
  for (let i = 0; i < count; i++) {
    const dir = new THREE.Vector3(gauss(), gauss(), gauss());
    const p = center.clone().add(
      new THREE.Vector3(dir.x * shape[0], dir.y * shape[1], dir.z * shape[2]).multiplyScalar(radius),
    );
    // colour drifts with position so clouds have large coherent colour regions
    const k = (Math.sin(p.x * 0.31 + p.y * 0.17) + Math.cos(p.z * 0.27 + p.x * 0.1)) * 0.25 + 0.5;
    const ci = Math.min(cols.length - 1, Math.floor(k * cols.length + Math.random() * 0.8));
    const c = cols[ci].clone().lerp(cols[Math.floor(Math.random() * cols.length)], Math.random() * 0.4);
    out.push({
      p: [p.x, p.y, p.z],
      size: radius * rand(size[0], size[1]) * 1.6,
      rot: Math.random() * Math.PI * 2,
      seed: Math.random(),
      alpha: rand(alpha[0], alpha[1]),
      color: c,
    });
  }
  return out;
}

/** Misty spiral arms riding the disc: seen from afar, they make the galaxy glow. */
export function buildArmPuffs(count: number): Puff[] {
  const out: Puff[] = [];
  const inner = col("#52c9ff");
  const mid = col("#8f6bff");
  const outer = col("#3f6fff");
  const pink = col("#d9b6ff");
  const tmp = new THREE.Color();
  for (let i = 0; i < count; i++) {
    const r = 7 + Math.pow(Math.random(), 1.1) * (GALAXY_RADIUS - 9);
    const arm = i % ARMS;
    const th = (arm / ARMS) * Math.PI * 2 + r * ARM_SPIN + gauss() * 0.16;
    const rr = r + gauss() * 1.4;
    const t = r / GALAXY_RADIUS;
    if (t < 0.4) tmp.copy(inner).lerp(mid, t / 0.4);
    else tmp.copy(mid).lerp(outer, (t - 0.4) / 0.6);
    if (Math.random() < 0.18) tmp.lerp(pink, 0.6);
    out.push({
      p: [Math.cos(th) * rr, gauss() * 0.35, Math.sin(th) * rr],
      size: rand(5, 11) * (0.6 + t * 0.7),
      rot: Math.random() * Math.PI * 2,
      seed: Math.random(),
      alpha: rand(0.03, 0.07) * (0.9 - t * 0.35),
      color: tmp.clone(),
    });
  }
  return out;
}

/**
 * The named clouds along the flight path. Each is placed relative to the camera
 * path itself, so the fly-through always passes through (or right beside) them.
 */
export function buildPathNebulae(density = 1): Puff[] {
  const n = (v: number) => Math.round(v * density);
  const all: Puff[] = [];

  // outer-arm wisp, first thing we meet after the side view
  all.push(
    ...cloud({
      center: anchor(U(3.7), 30, 9, -1),
      radius: 9,
      count: n(46),
      palette: ["#6d5bff", "#3f6fff", "#a98bff"],
      shape: [1.4, 0.45, 1],
      alpha: [0.05, 0.12],
    }),
  );

  // Nakshatra Nebula: cyan / blue / violet, we fly straight into it
  all.push(
    ...cloud({
      center: anchor(U(5), 14, 1.5, 0.3),
      radius: 9.5,
      count: n(130),
      palette: ["#2ee6ff", "#4f8bff", "#9d6bff", "#e6f3ff"],
      shape: [1.1, 0.55, 1],
      alpha: [0.05, 0.15],
    }),
  );
  all.push(
    ...cloud({
      center: anchor(U(5.2), 26, -7, 1.5),
      radius: 13,
      count: n(70),
      palette: ["#7c5cff", "#3f6fff", "#b08cff"],
      shape: [1.2, 0.5, 1],
      alpha: [0.04, 0.1],
    }),
  );

  // comet field: wide faint veil so the comets sweep across glowing gas
  all.push(
    ...cloud({
      center: anchor(U(6), 34, -10, 1),
      radius: 15,
      count: n(80),
      palette: ["#3f6fff", "#9d6bff", "#2ee6ff"],
      shape: [1.3, 0.45, 1],
      alpha: [0.035, 0.09],
    }),
  );
  all.push(
    ...cloud({
      center: anchor(U(6.1), 20, 12, -0.6),
      radius: 8,
      count: n(50),
      palette: ["#c9a4ff", "#8f6bff", "#ffffff"],
      shape: [1.2, 0.5, 1],
      alpha: [0.04, 0.1],
    }),
  );

  // Ishanya Pillars: three towers of gas with luminous tips
  const pc = anchor(U(7), 16, 1, 0);
  const pillars: [number, number, number, number][] = [
    [-5.5, 0, 9, 2.2],
    [0, 1, 12, 2.8],
    [5.5, -1, 7, 2],
  ];
  for (const [dx, dz, h, w] of pillars) {
    const c = pc.clone().add(new THREE.Vector3(dx, h * 0.5 - 3.2, dz));
    all.push(
      ...cloud({
        center: c,
        radius: 1,
        count: n(42),
        palette: ["#6a4bff", "#9d6bff", "#c9a4ff"],
        shape: [w * 0.9, h * 0.5, w * 0.9],
        alpha: [0.07, 0.17],
        size: [2.2, 4.2],
      }),
    );
    // bright cyan crown
    all.push(
      ...cloud({
        center: c.clone().add(new THREE.Vector3(0, h * 0.46, 0)),
        radius: 1,
        count: n(14),
        palette: ["#2ee6ff", "#e6fbff", "#7ff0ff"],
        shape: [w * 0.8, 1.4, w * 0.8],
        alpha: [0.08, 0.17],
        size: [1.6, 3.2],
      }),
    );
  }
  all.push(
    ...cloud({
      center: anchor(U(7.1), 30, 0, 2),
      radius: 17,
      count: n(70),
      palette: ["#4f8bff", "#8f6bff", "#2ee6ff"],
      shape: [1.4, 0.55, 1],
      alpha: [0.03, 0.08],
    }),
  );

  // arrival: a halo of cyan-white light around the Navagraha system
  all.push(
    ...cloud({
      center: anchor(U(8), 22, 1, 0),
      radius: 12,
      count: n(80),
      palette: ["#2ee6ff", "#9d6bff", "#e6fbff"],
      shape: [1.2, 0.6, 1],
      alpha: [0.04, 0.11],
    }),
  );

  return all;
}

export function useArmPuffs(count: number) {
  return useMemo(() => buildArmPuffs(count), [count]);
}
export function usePathNebulae(density: number) {
  return useMemo(() => buildPathNebulae(density), [density]);
}
