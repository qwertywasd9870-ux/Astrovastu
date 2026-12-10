
import * as THREE from "three";
import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { sample, U } from "./path";
import { journey } from "@/lib/journey";

type MotionRef = React.RefObject<number>;

const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const smooth = THREE.MathUtils.smoothstep;

/**
 * The belt does not vanish when the finale begins: from the moment we leave the nebula the rocks dissolve one by one
 * into stardust (staggered), and the last embers die while Mahadeva's stars are still igniting, so the one scene
 * hands over to the other. (Mahadeva's ignition runs U(6.55)→U(7.85).)
 */
const FADE_FROM = U(5.75);
const FADE_TO = U(7.3);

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
attribute float aOut;
uniform float uFade;
varying vec3 vN;
varying vec3 vV;
varying vec3 vLocal;
varying float vSeed;
varying float vP;
void main() {
  // each rock leaves at its own moment (aOut staggers them), shrinking as it turns to stardust
  float p = smoothstep(aOut * 0.55, aOut * 0.55 + 0.45, uFade);
  vP = p;
  vec3 shrunk = position * (1.0 - 0.5 * p * p);
  vec4 mv = modelViewMatrix * instanceMatrix * vec4(shrunk, 1.0);
  mat3 nm = mat3(modelViewMatrix) * mat3(instanceMatrix);
  vN = normalize(nm * normal);
  vV = mv.xyz;
  vLocal = position;
  vSeed = aSeed;
  gl_Position = projectionMatrix * mv;
}
`;

const frag = /* glsl */ `
varying vec3 vN;
varying vec3 vV;
varying vec3 vLocal;
varying float vSeed;
varying float vP;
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
  // dissolve: the rock burns away through its own noise, leaving a bright violet-cyan ember edge
  float nz = vn(vLocal * 2.6 + vSeed * 9.0);
  float burn = vP * 1.35 - 0.12 - nz * 0.45;
  if (burn > 0.0) discard;
  float ember = smoothstep(-0.16, 0.0, burn) * step(0.001, vP);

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

  col = mix(col, rimCol * 1.6 + 0.25, ember * 0.9);

  float a = smoothstep(1.2, 5.5, depth) * (1.0 - smoothstep(110.0, 170.0, depth));
  a *= 1.0 - smoothstep(0.82, 1.0, vP);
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
  /** 0..1: when (within the departure window) this rock dissolves; bigger rocks linger longer */
  out: number;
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
      out: Math.min(1, Math.random() * 0.8 + Math.min(0.2, scale * 0.07)),
    });
  }
  return rocks;
}

export function Asteroids({ count, motion }: { count: number; motion: MotionRef }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const rocks = useMemo(() => buildRocks(count), [count]);
  const geo = useMemo(() => {
    const g = rockGeometry();
    g.setAttribute("aSeed", new THREE.InstancedBufferAttribute(Float32Array.from({ length: count }, () => Math.random()), 1));
    return g;
  }, [count]);
  // (the dissolve order lives on the rocks themselves so the CPU drift and the GPU dissolve agree)
  useMemo(() => {
    geo.setAttribute("aOut", new THREE.InstancedBufferAttribute(Float32Array.from(rocks, (r) => r.out), 1));
  }, [geo, rocks]);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uFade: { value: 0 } },
        vertexShader: vert,
        fragmentShader: frag,
        transparent: true,
        depthWrite: true,
      }),
    [],
  );
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const q = useMemo(() => new THREE.Quaternion(), []);
  const clock = useRef(0);

  useEffect(
    () => () => {
      geo.dispose();
      mat.dispose();
    },
    [geo, mat],
  );

  useFrame((_, rawDt) => {
    const m = mesh.current;
    if (!m) return;
    const fade = smooth(journey.u, FADE_FROM, FADE_TO);
    // fully dissolved: nothing left to draw until the visitor scrolls back
    m.visible = fade < 0.999;
    if (!m.visible) return;
    mat.uniforms.uFade.value = fade;
    clock.current += Math.min(rawDt, 0.05) * (motion.current ?? 1);
    const t = clock.current;
    for (let i = 0; i < rocks.length; i++) {
      const r = rocks[i];
      const gone = smooth(fade, r.out * 0.55, r.out * 0.55 + 0.45);
      // a rock that is leaving also drifts a little way off, like dust released from the belt
      const o = Math.sin(t * 0.05 + r.phase) * (6 + r.scale * 3) + gone * (2.5 + r.scale * 2);
      dummy.position.copy(r.base).addScaledVector(r.drift, o);
      dummy.quaternion.copy(q.setFromAxisAngle(r.axis, r.spin * t + r.phase));
      dummy.scale.set(r.scale * r.stretch.x, r.scale * r.stretch.y, r.scale * r.stretch.z);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  });

  if (count <= 0) return null;
  return <instancedMesh ref={mesh} args={[geo, mat, count]} frustumCulled={false} renderOrder={8} />;
}
