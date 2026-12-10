import * as THREE from "three";
import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { LAST, U, journey } from "@/lib/journey";
import type { Mahadeva as MahadevaData } from "./mahadevaShape";
import { REVEAL_FROM, REVEAL_TO } from "./Mahadeva";
import { BURN_LEN_U, rockField, type Rock } from "./asteroids";

/**
 * The hand-over from the asteroid belt to Mahadeva.
 *
 * Instead of the rocks simply vanishing, every rock that burns sheds glowing motes. Each mote is *assigned* to one star
 * of the Mahadeva constellation and its flight is timed so that it lands on that star at the very instant the star
 * ignites (the same `aT` that drives the figure's reveal). The belt therefore doesn't disappear: it pours itself into
 * the figure, rock by rock, star by star. Stardust that has no rock to come from gathers in from the surrounding sky.
 *
 * Everything is a pure function of the journey progress, evaluated on the GPU: scroll back and it un-gathers.
 */

const vert = /* glsl */ `
attribute vec3 aTarget;
attribute vec3 aTimes;
attribute vec3 aColor;
attribute float aSize;
uniform float uU;
uniform float uTime;
uniform float uPx;
varying vec3 vColor;
varying float vA;
void main() {
  float span = max(aTimes.y - aTimes.x, 0.0001);
  float k = (uU - aTimes.x) / span;
  if (k <= 0.0 || k >= 1.0) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    gl_PointSize = 0.0;
    vA = 0.0;
    vColor = vec3(0.0);
    return;
  }
  float seed = aTimes.z;
  float e = k * k * (3.0 - 2.0 * k);
  vec3 S = position;
  vec3 T = aTarget;
  vec3 d = T - S;
  float len = length(d);
  vec3 side = normalize(cross(d, vec3(0.0, 1.0, 0.0)) + vec3(0.0001));
  vec3 lift = normalize(cross(d, side) + vec3(0.0001));
  // a curved, swirling path (never a straight line): a quadratic bezier bent sideways and up by a per-mote amount
  vec3 C = (S + T) * 0.5 + side * (sin(seed * 37.0) * 0.34 * len) + lift * (cos(seed * 53.0) * 0.22 * len);
  float ie = 1.0 - e;
  vec3 p = ie * ie * S + 2.0 * ie * e * C + e * e * T;
  float w = sin(e * 3.14159);
  p += (side * sin(uTime * 2.1 + seed * 60.0 + e * 11.0) + lift * cos(uTime * 1.7 + seed * 40.0 + e * 9.0)) * 0.5 * w;

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;

  float born = smoothstep(0.0, 0.1, k);
  float land = 1.0 - smoothstep(0.9, 1.0, k);
  float tw = 0.72 + 0.28 * sin(uTime * (2.0 + seed * 3.0) + seed * 80.0);
  vA = born * land * tw;

  // ember at birth (cyan / violet, like the rock rims) that matures into the exact colour of the star it will become
  vec3 c0 = mix(vec3(0.2, 0.9, 1.0), vec3(0.66, 0.42, 1.0), fract(seed * 7.3));
  float hot = 1.0 + 1.6 * (1.0 - smoothstep(0.0, 0.22, k));
  vColor = mix(c0 * 1.25, aColor * 1.5, smoothstep(0.3, 0.95, k)) * hot;

  float s = aSize * (0.75 + 0.55 * w + 0.4 * smoothstep(0.85, 1.0, k)) * uPx / max(0.5, -mv.z);
  gl_PointSize = clamp(s, 1.6, 30.0);
}
`;

const frag = /* glsl */ `
varying vec3 vColor;
varying float vA;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  float a = (exp(-d * d * 3.4) + 0.5 * exp(-d * d * 22.0)) * smoothstep(1.0, 0.8, d);
  gl_FragColor = vec4(vColor, a * vA);
}
`;

/** inverse of smoothstep(x) = 3x² − 2x³ : the progress x at which the eased value reaches y */
const invSmooth = (y: number) => 0.5 - Math.sin(Math.asin(1 - 2 * THREE.MathUtils.clamp(y, 0, 1)) / 3);
const rnd = (a: number, b: number) => a + Math.random() * (b - a);

type Built = {
  geo: THREE.BufferGeometry;
  start: Float32Array;
  rockOf: Int32Array;
  local: Float32Array;
  from: number;
  to: number;
};

function build(shape: MahadevaData, rocks: Rock[], count: number): Built {
  const dust = shape.dust;
  const dp = dust.attributes.position.array as ArrayLike<number>;
  const dc = dust.attributes.aColor.array as ArrayLike<number>;
  const dt = dust.attributes.aT.array as ArrayLike<number>;
  const dn = dust.attributes.position.count;

  const order = rocks.map((_, i) => i).sort((a, b) => rocks[a].burn - rocks[b].burn);
  const burns = order.map((i) => rocks[i].burn);
  const nearest = (u: number) => {
    let lo = 0;
    let hi = burns.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (burns[mid] < u) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  };

  const start = new Float32Array(count * 3);
  const target = new Float32Array(count * 3);
  const times = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  const size = new Float32Array(count);
  const rockOf = new Int32Array(count).fill(-1);
  const local = new Float32Array(count * 3);
  const a0 = U(REVEAL_FROM);
  const a1 = U(REVEAL_TO);
  const minFlight = 0.4 / LAST;
  let from = 1;
  let to = 0;

  for (let j = 0; j < count; j++) {
    const di = Math.floor(Math.random() * dn);
    target.set([dp[di * 3], dp[di * 3 + 1], dp[di * 3 + 2]], j * 3);
    col.set([dc[di * 3], dc[di * 3 + 1], dc[di * 3 + 2]], j * 3);

    // the star ignites at reveal = aT ⇒ the mote lands then
    let uA = a0 + invSmooth(THREE.MathUtils.clamp(dt[di], 0, 1)) * (a1 - a0);
    const flight = (0.62 + Math.random() * 0.55) / LAST;
    let uL = uA - flight;

    if (rocks.length > 0 && Math.random() < 0.74) {
      // born on whichever burning rock is shedding dust at the moment this mote has to leave
      const k = nearest(uL - BURN_LEN_U * 0.4);
      const pick = order[THREE.MathUtils.clamp(k + Math.round(rnd(-5, 5)), 0, order.length - 1)];
      const r = rocks[pick];
      uL = r.burn + BURN_LEN_U * rnd(0.1, 0.8);
      if (uA < uL + minFlight) uA = uL + minFlight * rnd(1, 1.6);
      rockOf[j] = pick;
      const v = new THREE.Vector3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize().multiplyScalar(rnd(0.55, 1));
      local.set([v.x, v.y, v.z], j * 3);
      size[j] = rnd(0.26, 0.5);
    } else {
      // stardust that gathers in from the surrounding sky
      uL = Math.max(uL, U(5.75) + rnd(0, 0.01));
      if (uA < uL + minFlight) uA = uL + minFlight;
      const v = new THREE.Vector3(rnd(-1, 1), rnd(-0.7, 1), rnd(-0.6, 1)).normalize().multiplyScalar(rnd(48, 125));
      start.set([v.x, 22 + v.y, v.z], j * 3);
      size[j] = rnd(0.18, 0.38);
    }
    times.set([uL, uA, Math.random()], j * 3);
    from = Math.min(from, uL);
    to = Math.max(to, uA);
  }

  const geo = new THREE.BufferGeometry();
  const startAttr = new THREE.BufferAttribute(start, 3);
  startAttr.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute("position", startAttr);
  geo.setAttribute("aTarget", new THREE.BufferAttribute(target, 3));
  geo.setAttribute("aTimes", new THREE.BufferAttribute(times, 3));
  geo.setAttribute("aColor", new THREE.BufferAttribute(col, 3));
  geo.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
  return { geo, start, rockOf, local, from, to };
}

export function Transmute({ shape, rocks, count }: { shape: MahadevaData; rocks: Rock[]; count: number }) {
  const built = useMemo(() => build(shape, rocks, count), [shape, rocks, count]);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uU: { value: 0 }, uTime: { value: 0 }, uPx: { value: 800 } },
        vertexShader: vert,
        fragmentShader: frag,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  );
  const pts = useRef<THREE.Points>(null);
  const frames = useRef(0);

  useEffect(
    () => () => {
      built.geo.dispose();
    },
    [built],
  );
  useEffect(() => () => mat.dispose(), [mat]);

  useFrame((state) => {
    const p = pts.current;
    if (!p) return;
    const u = journey.u;
    frames.current++;
    // (kept drawable for the first frames so its shader is compiled during boot, not at the finale)
    const live = u > built.from - 0.01 && u < built.to + 0.01;
    p.visible = live || frames.current < 14;
    if (!live) return;

    const cam = state.camera as THREE.PerspectiveCamera;
    mat.uniforms.uU.value = u;
    mat.uniforms.uTime.value = state.clock.elapsedTime;
    mat.uniforms.uPx.value = (state.size.height * state.viewport.dpr) / (2 * Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2));

    // rock-born motes ride on their rock (which tumbles and drifts) until they let go
    const mesh = rockField.mesh;
    if (mesh && mesh.visible) {
      const m = mesh.instanceMatrix.array;
      const { rockOf, local, start } = built;
      for (let j = 0; j < rockOf.length; j++) {
        const r = rockOf[j];
        if (r < 0) continue;
        const o = r * 16;
        const x = local[j * 3];
        const y = local[j * 3 + 1];
        const z = local[j * 3 + 2];
        start[j * 3] = m[o] * x + m[o + 4] * y + m[o + 8] * z + m[o + 12];
        start[j * 3 + 1] = m[o + 1] * x + m[o + 5] * y + m[o + 9] * z + m[o + 13];
        start[j * 3 + 2] = m[o + 2] * x + m[o + 6] * y + m[o + 10] * z + m[o + 14];
      }
      built.geo.attributes.position.needsUpdate = true;
    }
  });

  return <points ref={pts} geometry={built.geo} material={mat} frustumCulled={false} renderOrder={7} visible={false} />;
}
