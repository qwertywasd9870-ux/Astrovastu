
import * as THREE from "three";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Glow } from "./particles";
import { pick, sample, U } from "./path";
import { journey } from "@/lib/journey";

type MotionRef = React.RefObject<number>;

/* ------------------------------------------------------------------ */
/* Comet ribbon shader: a camera-facing streak with a hot head fading   */
/* to a violet tail                                                     */
/* ------------------------------------------------------------------ */

export const tailVert = /* glsl */ `
uniform vec3 uHead;
uniform vec3 uTailDir;
uniform float uLen;
uniform float uWid;
varying vec2 vUv;
void main() {
  float u = position.x + 0.5;
  float v = position.y * 2.0;
  vec4 h = viewMatrix * vec4(uHead, 1.0);
  vec4 t = viewMatrix * vec4(uHead + uTailDir * uLen, 1.0);
  vec2 dv = t.xy - h.xy;
  vec2 d2 = dv / max(length(dv), 1e-4);
  vec2 perp = vec2(-d2.y, d2.x);
  vec3 p = mix(h.xyz, t.xyz, u);
  float w = uWid * (0.25 + 0.75 * smoothstep(0.0, 0.12, u)) * (1.0 - u * 0.8);
  p.xy += perp * v * w;
  gl_Position = projectionMatrix * vec4(p, 1.0);
  vUv = vec2(u, v);
}
`;

export const tailFrag = /* glsl */ `
uniform vec3 uColor;
uniform vec3 uTint;
uniform float uAlpha;
uniform float uTime;
uniform float uSeed;
uniform float uSpread;
varying vec2 vUv;
float hash(float n) { return fract(sin(n) * 43758.5453); }
void main() {
  float u = vUv.x;
  float v = vUv.y;
  float core = exp(-pow(abs(v) * 3.4, 2.0));
  float halo = exp(-pow(abs(v) * 1.25, 2.0));
  float fall = pow(1.0 - u, 2.1);
  float streak = 0.62 + 0.38 * sin(v * 17.0 * uSpread + u * 7.0 + uSeed * 2.7 - uTime * 1.2) * sin(v * 6.0 - u * 4.0 + uSeed);
  float a = (core * 1.0 + halo * 0.55 * streak) * fall;
  vec3 col = mix(vec3(1.0), uColor, smoothstep(0.0, 0.3, u));
  col = mix(col, uTint, smoothstep(0.35, 1.0, u));
  gl_FragColor = vec4(col * 1.25, a * uAlpha);
}
`;

function Tail({
  head,
  dir,
  len,
  wid,
  alpha,
  color,
  tint,
  seed,
  spread = 1,
  motion,
}: {
  head: THREE.Vector3;
  dir: THREE.Vector3;
  len: number;
  wid: number;
  alpha: React.RefObject<number>;
  color: string;
  tint: string;
  seed: number;
  spread?: number;
  motion: MotionRef;
}) {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({
      uHead: { value: head },
      uTailDir: { value: dir },
      uLen: { value: len },
      uWid: { value: wid },
      uColor: { value: new THREE.Color(color) },
      uTint: { value: new THREE.Color(tint) },
      uAlpha: { value: 0 },
      uTime: { value: 0 },
      uSeed: { value: seed },
      uSpread: { value: spread },
    }),
    [head, dir, len, wid, color, tint, seed, spread],
  );
  useFrame((s) => {
    if (!mat.current) return;
    mat.current.uniforms.uAlpha.value = alpha.current ?? 0;
    mat.current.uniforms.uTime.value = s.clock.elapsedTime * (motion.current ?? 1);
  });
  return (
    <mesh frustumCulled={false} renderOrder={3}>
      <planeGeometry args={[1, 1]} />
      <shaderMaterial
        ref={mat}
        uniforms={uniforms}
        vertexShader={tailVert}
        fragmentShader={tailFrag}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

/* ------------------------------------------------------------------ */
/* Comet                                                                */
/* ------------------------------------------------------------------ */

type CometSpec = {
  /** journey progress at which the comet crosses the middle of the frame */
  u: number;
  /** world point it crosses: camera-relative [forward, up, right] offsets at `u` */
  at: [number, number, number];
  /** travel direction in the camera frame at `u`: right, up, forward */
  dir: [number, number, number];
  travel: number;
  len: number;
  wid: number;
  /** how much scroll it takes to cross (in journey units) */
  window: number;
  color?: string;
  tint?: string;
  phase?: number;
};

const SPECS: CometSpec[] = [
  // the tilt: a vast comet sweeps over the disc
  { u: U(1.15), at: [55, 10, 16], dir: [-1, -0.3, 0], travel: 100, len: 40, wid: 1.5, window: 0.14 },
  // orbiting the arm
  { u: U(2.15), at: [40, 6, -10], dir: [1, -0.2, 0.1], travel: 80, len: 34, wid: 1.2, window: 0.13, color: "#7ff0ff" },
  // the dive: dust-lane flyby
  { u: U(3.1), at: [34, 3, 6], dir: [-1, 0.25, 0], travel: 60, len: 26, wid: 0.95, window: 0.12, tint: "#6d8bff" },
  { u: U(4.0), at: [28, 5, -4], dir: [1, -0.3, 0], travel: 54, len: 24, wid: 0.85, window: 0.11, color: "#c9a4ff", tint: "#6d8bff" },
  // inside the nebula
  { u: U(4.65), at: [22, 2, 6], dir: [-1, -0.15, 0.1], travel: 46, len: 20, wid: 0.7, window: 0.1, color: "#9fd6ff", tint: "#8f6bff" },
  { u: U(5.4), at: [24, 4, 0], dir: [-1, -0.35, 0], travel: 52, len: 26, wid: 0.85, window: 0.11, color: "#ffffff", tint: "#6d8bff" },
  // the approach to Mahadev
  { u: U(5.8), at: [18, 1.5, 6], dir: [1, 0.25, 0], travel: 38, len: 17, wid: 0.6, window: 0.09, color: "#c9a4ff", tint: "#6d8bff" },
  { u: U(5.95), at: [26, 5, -3], dir: [-1, -0.4, 0], travel: 50, len: 28, wid: 0.9, window: 0.1, color: "#7ff0ff", tint: "#9d6bff" },
  // the finale: one last long comet crosses the sky as the stars begin to align
  { u: U(7.3), at: [46, 16, 6], dir: [-1, -0.28, 0], travel: 110, len: 44, wid: 1.4, window: 0.1, color: "#ffffff", tint: "#7f5cff" },
];

function Comet({ spec, motion, index }: { spec: CometSpec; motion: MotionRef; index: number }) {
  const g = useRef<THREE.Group>(null);
  const core = useRef<THREE.Sprite>(null);
  const halo = useRef<THREE.Sprite>(null);
  const alpha = useRef(0);
  const phase = spec.phase ?? index * 1.7;

  const path = useMemo(() => {
    const f = sample(spec.u);
    // `at` = [forward, up, right] offsets from the camera at progress `u`
    const center = f.pos.clone().addScaledVector(f.fwd, spec.at[0]).addScaledVector(f.right, spec.at[2]).addScaledVector(f.up, spec.at[1]);
    // direction in camera frame (right, up, forward)
    const d = new THREE.Vector3()
      .addScaledVector(f.right, spec.dir[0])
      .addScaledVector(f.up, spec.dir[1])
      .addScaledVector(f.fwd, spec.dir[2])
      .normalize();
    return { center, d };
  }, [spec]);

  const head = useMemo(() => new THREE.Vector3(), []);
  const tailDir = useMemo(() => path.d.clone().multiplyScalar(-1), [path]);
  const dust = useMemo(() => tailDir.clone().add(new THREE.Vector3(0, 0.12, 0.06)).normalize(), [tailDir]);

  useFrame((s) => {
    const t = s.clock.elapsedTime * (motion.current ?? 1);
    // position is driven by scroll (so flybys happen when you scroll to them) plus a slow idle drift
    const sc = 0.5 + (journey.u - spec.u) / spec.window + Math.sin(t * 0.21 + phase) * 0.045;
    const p = THREE.MathUtils.clamp(sc, 0, 1);
    head.copy(path.center).addScaledVector(path.d, (p - 0.5) * spec.travel);
    const env = THREE.MathUtils.smoothstep(sc, 0, 0.14) * (1 - THREE.MathUtils.smoothstep(sc, 0.86, 1));
    alpha.current = env;
    if (g.current) g.current.visible = env > 0.002;
    core.current?.position.copy(head);
    halo.current?.position.copy(head);
    if (core.current) core.current.material.opacity = env;
    if (halo.current) halo.current.material.opacity = 0.6 * env;
  });

  const size = spec.wid * 6.5;
  return (
    <group ref={g} visible={false}>
      <Tail
        head={head}
        dir={tailDir}
        len={spec.len}
        wid={spec.wid}
        alpha={alpha}
        color={spec.color ?? "#6fe9ff"}
        tint={spec.tint ?? "#8f6bff"}
        seed={index * 3.1}
        motion={motion}
      />
      <Tail
        head={head}
        dir={dust}
        len={spec.len * 0.8}
        wid={spec.wid * 2.3}
        alpha={alpha}
        color="#9a86ff"
        tint="#4f6dff"
        seed={index * 7.7 + 2}
        spread={0.45}
        motion={motion}
      />
      <Glow ref={core} size={size * 0.55} color="#ffffff" opacity={0} />
      <Glow ref={halo} size={size * 1.6} color="#5fe3ff" opacity={0} />
    </group>
  );
}

export function Comets({ motion, count }: { motion: MotionRef; count: number }) {
  return (
    <>
      {pick(SPECS, count).map((s, i) => (
        <Comet key={i} spec={s} motion={motion} index={i} />
      ))}
    </>
  );
}
