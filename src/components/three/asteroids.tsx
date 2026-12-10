
import * as THREE from "three";
import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { sample, U } from "./path";
import { journey } from "@/lib/journey";
import { EYE_WORLD } from "./mahadevaShape";

type MotionRef = React.RefObject<number>;

const rnd = (a: number, b: number) => a + Math.random() * (b - a);

/* ------------------------------------------------------------------ */
/* One lumpy, cratered rock; every instance gets its own stretch/spin   */
/* ------------------------------------------------------------------ */

function rockGeometry() {
  const g = new THREE.IcosahedronGeometry(1, 2);
  const pos = g.attributes.position as THREE.BufferAttribute;
  const craters = Array.from({ length: 7 }, () => new THREE.Vector3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize());
  const ph = Array.from({ length: 6 }, () => rnd(0, 6.28));
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i).normalize();
    let d = 1;
    d += 0.2 * Math.sin(v.x * 3.1 + ph[0]) * Math.sin(v.y * 2.7 + ph[1]);
    d += 0.13 * Math.sin(v.z * 5.3 + ph[2] + v.x * 2) * Math.cos(v.y * 4.1 + ph[3]);
    d += 0.06 * Math.sin(v.x * 11 + ph[4]) * Math.sin(v.z * 9 + ph[5]);
    for (const c of craters) {
      const k = v.dot(c);
      if (k > 0.9) d -= 0.2 * THREE.MathUtils.smoothstep(k, 0.9, 0.985);
    }
    pos.setXYZ(i, v.x * d, v.y * d, v.z * d);
  }
  g.computeVertexNormals();
  return g;
}

const vert = /* glsl */ `
attribute float aSeed;
attribute float aFade;
varying float vFade;
varying vec3 vN;
varying vec3 vV;
varying vec3 vLocal;
varying float vSeed;
void main() {
  vec4 mv = modelViewMatrix * instanceMatrix * vec4(position, 1.0);
  mat3 nm = mat3(modelViewMatrix) * mat3(instanceMatrix);
  vN = normalize(nm * normal);
  vV = mv.xyz;
  vLocal = position;
  vSeed = aSeed;
  vFade = aFade;
  gl_Position = projectionMatrix * mv;
}
`;

const frag = /* glsl */ `
varying vec3 vN;
varying vec3 vV;
varying vec3 vLocal;
varying float vSeed;
varying float vFade;
float h3(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
float vn(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(h3(i), h3(i + vec3(1, 0, 0)), f.x), mix(h3(i + vec3(0, 1, 0)), h3(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(h3(i + vec3(0, 0, 1)), h3(i + vec3(1, 0, 1)), f.x), mix(h3(i + vec3(0, 1, 1)), h3(i + vec3(1, 1, 1)), f.x), f.y),
    f.z
  );
}
void main() {
  vec3 fn = normalize(cross(dFdx(vV), dFdy(vV)));
  vec3 n = normalize(mix(normalize(vN), fn, 0.55));
  vec3 v = normalize(-vV);
  float depth = length(vV);

  // rock: deep indigo with mottled, cratered variation
  float m = vn(vLocal * 3.2 + vSeed * 17.0);
  float m2 = vn(vLocal * 9.0 + vSeed * 5.0);
  vec3 base = mix(vec3(0.03, 0.028, 0.085), vec3(0.13, 0.12, 0.27), m);
  base *= 0.75 + 0.5 * m2;

  // two neon key lights: cold cyan from the upper left, violet from lower right
  float d1 = max(dot(n, normalize(vec3(-0.55, 0.65, 0.6))), 0.0);
  float d2 = max(dot(n, normalize(vec3(0.75, -0.35, 0.35))), 0.0);
  vec3 col = base * (0.35 + d1 * vec3(0.55, 1.15, 1.35) * 1.3 + d2 * vec3(0.7, 0.35, 1.2) * 1.0);

  // neon rim: the edge of every rock glows
  float rim = pow(1.0 - max(dot(n, v), 0.0), 2.4);
  vec3 rimCol = mix(vec3(0.18, 0.9, 1.0), vec3(0.62, 0.38, 1.0), vn(vLocal * 1.7 + vSeed * 3.0));
  col += rim * rimCol * 0.85;
  // a few glittering mineral veins
  col += vec3(0.4, 0.85, 1.0) * smoothstep(0.86, 0.93, m2) * 0.35 * d1;

  // the finale: each rock erodes away, grain by grain, leaving a white-hot cyan edge, as if sublimating into stardust
  float dn = vn(vLocal * 3.4 + vSeed * 9.0) * 0.6 + vn(vLocal * 9.5 + vSeed * 4.0) * 0.4;
  float thr = vFade * 1.08;
  if (dn < thr) discard;
  float edge = (1.0 - smoothstep(0.0, 0.16, dn - thr)) * smoothstep(0.0, 0.06, vFade);
  col = mix(col, col * 0.4 + vec3(0.35, 0.95, 1.0), edge * 0.9);
  col += vec3(0.5, 0.95, 1.0) * edge * 1.4;
  col += rimCol * rim * vFade * 0.9;

  float a = smoothstep(1.2, 5.5, depth) * (1.0 - smoothstep(110.0, 170.0, depth));
  gl_FragColor = vec4(col, a);
}
`;

type Rock = {
  base: THREE.Vector3;
  axis: THREE.Vector3;
  drift: THREE.Vector3;
  spin: number;
  phase: number;
  scale: number;
  stretch: THREE.Vector3;
  /** 0..1: where in the finale hand-over this rock lets go (staggered, so the belt thins out instead of vanishing) */
  delay: number;
};

function buildRocks(n: number): Rock[] {
  const f = sample(0);
  const rocks: Rock[] = [];
  for (let i = 0; i < n; i++) {
    // more than half crowd into one dense belt as we dive; the rest straggle along the rest of the flight
    const u = Math.random() < 0.55 ? rnd(U(2.4), U(3.7)) : rnd(U(0.9), U(5.4));
    sample(u, f);
    const side = (Math.random() < 0.5 ? -1 : 1) * (4 + Math.pow(Math.random(), 1.4) * 24);
    const up = rnd(-7, 7);
    const fwd = rnd(6, 40);
    const base = f.pos!.clone().addScaledVector(f.fwd!, fwd).addScaledVector(f.right!, side).addScaledVector(f.up!, up);
    let scale = 0.18 + Math.pow(Math.random(), 3.2) * 2.6;
    if (Math.random() < 0.04) scale *= 1.8;
    rocks.push({
      base,
      axis: new THREE.Vector3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize(),
      drift: new THREE.Vector3(rnd(-1, 1), rnd(-0.4, 0.4), rnd(-1, 1)).normalize(),
      spin: rnd(0.05, 0.5) * (Math.random() < 0.5 ? -1 : 1),
      phase: rnd(0, 6.28),
      scale,
      stretch: new THREE.Vector3(1, rnd(0.55, 1), rnd(0.6, 1.1)),
      delay: Math.random(),
    });
  }
  return rocks;
}

/* ------------------------------------------------------------------ */
/* The hand-over to the finale                                         */
/*                                                                     */
/* Instead of the belt being switched off, it is released in stages:   */
/*  1. rocks erode grain by grain (staggered), edges burning cyan      */
/*  2. they shrink and drift on, still tumbling, as they let go        */
/*  3. the stardust they shed streams in a curl toward the third eye,  */
/*     where Mahadeva ignites. The belt becomes the constellation.     */
/* ------------------------------------------------------------------ */

/** journey range over which the belt hands over to the constellation (Mahadeva's glow starts at U(6.4)) */
const HAND_FROM = () => U(5.7);
const HAND_TO = () => U(7.15);
const sstep = THREE.MathUtils.smoothstep;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
/** a gentler ease than smoothstep: slow start, long soft landing */
const easeInOut = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

const moteVert = /* glsl */ `
attribute vec3 aColor;
attribute float aSize;
attribute float aA;
uniform float uPx;
varying vec3 vColor;
varying float vA;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  vColor = aColor;
  vA = aA;
  gl_PointSize = clamp(aSize * uPx / max(0.5, -mv.z), 0.0, 120.0);
}
`;

const moteFrag = /* glsl */ `
varying vec3 vColor;
varying float vA;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  float a = exp(-d * d * 3.8) * smoothstep(1.0, 0.75, d);
  gl_FragColor = vec4(vColor * (1.0 + 0.6 * a), a * vA);
}
`;

const PER_ROCK = 3;

export function Asteroids({ count, motion }: { count: number; motion: MotionRef }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const motes = useRef<THREE.Points>(null);
  const rocks = useMemo(() => buildRocks(count), [count]);
  const fade = useMemo(() => {
    const a = new THREE.InstancedBufferAttribute(new Float32Array(count), 1);
    a.setUsage(THREE.DynamicDrawUsage);
    return a;
  }, [count]);
  const geo = useMemo(() => {
    const g = rockGeometry();
    g.setAttribute("aSeed", new THREE.InstancedBufferAttribute(Float32Array.from({ length: count }, () => Math.random()), 1));
    g.setAttribute("aFade", fade);
    return g;
  }, [count, fade]);
  const mat = useMemo(
    () => new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, transparent: true, depthWrite: true }),
    [],
  );
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const q = useMemo(() => new THREE.Quaternion(), []);
  const clock = useRef(0);

  /* stardust shed by the dissolving rocks */
  const dust = useMemo(() => {
    const n = count * PER_ROCK;
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(n * 3);
    const col = new Float32Array(n * 3);
    const size = new Float32Array(n);
    const alpha = new Float32Array(n);
    const surface: THREE.Vector3[] = [];
    const dest: THREE.Vector3[] = [];
    const bend: THREE.Vector3[] = [];
    const sz = new Float32Array(n);
    const lag = new Float32Array(n);
    const cyan = new THREE.Color("#7ff0ff");
    const white = new THREE.Color("#ffffff");
    const violet = new THREE.Color("#a98bff");
    const c = new THREE.Color();
    const eye = new THREE.Vector3(...EYE_WORLD);
    for (let i = 0; i < n; i++) {
      surface.push(new THREE.Vector3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize().multiplyScalar(rnd(0.3, 1)));
      // they settle in a broad cloud around the third eye: the very stars Mahadeva is about to be drawn from
      const r = 3 + Math.pow(Math.random(), 0.8) * 24;
      dest.push(eye.clone().add(new THREE.Vector3(rnd(-1, 1) * r, rnd(-0.7, 1) * r * 0.9, rnd(-0.5, 0.5) * r * 0.5)));
      bend.push(new THREE.Vector3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize().multiplyScalar(rnd(4, 15)));
      sz[i] = rnd(0.28, 0.7);
      lag[i] = rnd(0, 0.1);
      const k = Math.random();
      c.copy(cyan).lerp(k < 0.22 ? white : violet, k < 0.22 ? rnd(0.4, 1) : rnd(0, 0.5));
      col.set([c.r, c.g, c.b], i * 3);
    }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aColor", new THREE.BufferAttribute(col, 3));
    g.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
    g.setAttribute("aA", new THREE.BufferAttribute(alpha, 1));
    return { g, pos, size, alpha, surface, dest, bend, sz, lag, n };
  }, [count]);
  const moteMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uPx: { value: 800 } },
        vertexShader: moteVert,
        fragmentShader: moteFrag,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  );
  const rockPos = useMemo(() => rocks.map(() => new THREE.Vector3()), [rocks]);
  const tmpA = useMemo(() => new THREE.Vector3(), []);
  const tmpB = useMemo(() => new THREE.Vector3(), []);

  useEffect(
    () => () => {
      geo.dispose();
      mat.dispose();
      dust.g.dispose();
      moteMat.dispose();
    },
    [geo, mat, dust, moteMat],
  );

  useFrame((state, rawDt) => {
    const m = mesh.current;
    if (!m) return;
    // 0 → 1 across the hand-over; the belt is only retired once every rock has fully let go
    const L = sstep(journey.u, HAND_FROM(), HAND_TO());
    const done = L >= 0.9995;
    m.visible = !done;
    const pts = motes.current;
    if (pts) pts.visible = L > 0.002 && !done;
    if (done) return;

    clock.current += Math.min(rawDt, 0.05) * (motion.current ?? 1);
    const t = clock.current;
    const cam = state.camera as THREE.PerspectiveCamera;
    const px = (state.size.height * state.viewport.dpr) / (2 * Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2));
    moteMat.uniforms.uPx.value = px;

    for (let i = 0; i < rocks.length; i++) {
      const r = rocks[i];
      // each rock lets go at its own moment; the early ones erode first, the stragglers last
      const e = clamp01((L - r.delay * 0.42) / 0.42);
      const ee = easeInOut(e);
      fade.array[i] = ee;

      const o = Math.sin(t * 0.05 + r.phase) * (6 + r.scale * 3);
      // as it dissolves the rock keeps tumbling, drifts a little further along its way, and shrinks softly
      const away = 1 + ee * 5;
      dummy.position.copy(r.base).addScaledVector(r.drift, o + ee * (3 + r.scale * 2) * away * 0.35);
      dummy.quaternion.copy(q.setFromAxisAngle(r.axis, r.spin * t * (1 + ee * 1.6) + r.phase));
      const s = r.scale * (1 - 0.45 * ee * ee) * (e >= 1 ? 0 : 1);
      dummy.scale.set(s * r.stretch.x, s * r.stretch.y, s * r.stretch.z);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
      rockPos[i].copy(dummy.position);
    }
    m.instanceMatrix.needsUpdate = true;
    fade.needsUpdate = true;

    /* stardust: born on the eroding rock, then drawn in a gentle curl toward the third eye */
    if (pts && pts.visible) {
      const D = dust;
      for (let j = 0; j < D.n; j++) {
        const ri = (j / PER_ROCK) | 0;
        const r = rocks[ri];
        const e = clamp01((L - r.delay * 0.42) / 0.42);
        // the mote leaves a little after its rock starts to burn, and flies for the rest of the hand-over
        const tr = easeInOut(clamp01((L - r.delay * 0.42 - 0.07 - D.lag[j]) / 0.4));
        tmpA.copy(rockPos[ri]).addScaledVector(D.surface[j], r.scale * 0.9);
        tmpB.copy(D.dest[j]);
        // drift with the rock's own motion until it is released
        const x = tmpA.x + (tmpB.x - tmpA.x) * tr + D.bend[j].x * Math.sin(Math.PI * tr);
        const y = tmpA.y + (tmpB.y - tmpA.y) * tr + D.bend[j].y * Math.sin(Math.PI * tr);
        const z = tmpA.z + (tmpB.z - tmpA.z) * tr + D.bend[j].z * Math.sin(Math.PI * tr);
        D.pos[j * 3] = x;
        D.pos[j * 3 + 1] = y;
        D.pos[j * 3 + 2] = z;
        const tw = 0.7 + 0.3 * Math.sin(t * (1.2 + (j % 5) * 0.4) + j * 7.1);
        // glow up as it's shed, thin out as it settles into the stars of the constellation
        const born = sstep(e, 0.04, 0.35);
        const arrive = 1 - sstep(tr, 0.82, 1);
        D.alpha[j] = born * arrive * tw * 0.9;
        D.size[j] = D.sz[j] * (0.5 + 0.5 * born) * (1 - 0.55 * sstep(tr, 0.6, 1));
      }
      D.g.attributes.position.needsUpdate = true;
      D.g.attributes.aA.needsUpdate = true;
      D.g.attributes.aSize.needsUpdate = true;
    }
  });

  if (count <= 0) return null;
  return (
    <>
      <instancedMesh ref={mesh} args={[geo, mat, count]} frustumCulled={false} renderOrder={8} />
      <points ref={motes} geometry={dust.g} material={moteMat} frustumCulled={false} renderOrder={9} visible={false} />
    </>
  );
}
