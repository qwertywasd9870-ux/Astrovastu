"use client";

import * as THREE from "three";
import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Glow, useGlowTexture } from "./particles";
import { tailFrag, tailVert } from "./comets";
import { useSpikeTexture } from "./brightStars";
import { U, journey } from "@/lib/journey";

type MotionRef = React.RefObject<number>;

const smooth = THREE.MathUtils.smoothstep;
const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
const Y = new THREE.Vector3(0, 1, 0);

/** a camera-facing ribbon (hot head, fading tail): shares the comet shader */
function makeStreak(color: string, tint: string, seed: number, spread = 1) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uHead: { value: new THREE.Vector3() },
      uTailDir: { value: new THREE.Vector3(1, 0, 0) },
      uLen: { value: 10 },
      uWid: { value: 0.2 },
      uColor: { value: new THREE.Color(color) },
      uTint: { value: new THREE.Color(tint) },
      uAlpha: { value: 0 },
      uTime: { value: 0 },
      uSeed: { value: seed },
      uSpread: { value: spread },
    },
    vertexShader: tailVert,
    fragmentShader: tailFrag,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
}

type Basis = {
  f: THREE.Vector3;
  r: THREE.Vector3;
  u: THREE.Vector3;
  camera: THREE.PerspectiveCamera;
  halfH: number;
  halfW: number;
};

/** camera basis, refreshed on demand */
function useBasis() {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const b = useMemo(
    () => ({ f: new THREE.Vector3(), r: new THREE.Vector3(), u: new THREE.Vector3(), camera, halfH: 0, halfW: 0 }) as Basis,
    [camera],
  );
  return (): Basis => {
    camera.getWorldDirection(b.f);
    b.r.crossVectors(b.f, Y).normalize();
    b.u.crossVectors(b.r, b.f).normalize();
    b.halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
    b.halfW = b.halfH * camera.aspect;
    return b;
  };
}

/** meteor showers: shooting stars come thicker at certain moments of the flight */
function shower(u: number) {
  const bump = (c: number, w: number) => 1 - smooth(Math.abs(u - c), 0, w);
  return Math.max(bump(U(2.9), U(0.8)), bump(U(5.1), U(0.7)), bump(U(0.25), U(0.3)) * 0.6);
}

/* ------------------------------------------------------------------ */
/* Shooting stars: quick bright streaks across the frame                */
/* ------------------------------------------------------------------ */

const METEOR_COLORS: [string, string][] = [
  ["#aef3ff", "#4f7dff"],
  ["#ffffff", "#7f5cff"],
  ["#7ff0ff", "#9d6bff"],
  ["#d9ccff", "#35d9ff"],
];

function Meteor({ index, motion }: { index: number; motion: MotionRef }) {
  const mat = useMemo(() => makeStreak("#aef3ff", "#4f7dff", index * 5.3), [index]);
  const mesh = useRef<THREE.Mesh>(null);
  const head = useRef<THREE.Sprite>(null);
  const basis = useBasis();
  const s = useRef({
    next: index < 3 ? 2.2 + index * 2.4 + Math.random() * 1.6 : rnd(7, 22),
    t0: 0,
    life: 1,
    on: false,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    lenK: 0.6,
  });
  const tmp = useMemo(() => ({ p: new THREE.Vector3(), d: new THREE.Vector3() }), []);

  useFrame((st) => {
    const t = st.clock.elapsedTime;
    const m = motion.current ?? 1;
    const S = s.current;
    if (!S.on) {
      if (t < S.next || m < 0.5) {
        if (mesh.current) mesh.current.visible = false;
        if (head.current) head.current.visible = false;
        return;
      }
      const dirSign = Math.random() < 0.5 ? -1 : 1;
      const ang = rnd(0.28, 0.85);
      const speed = rnd(1.5, 2.7);
      S.on = true;
      S.t0 = t;
      S.life = rnd(0.55, 1.0);
      S.x = rnd(-0.9, 0.9) + (dirSign < 0 ? 0.4 : -0.4);
      S.y = rnd(0.15, 1.0);
      S.vx = dirSign * Math.cos(ang) * speed;
      S.vy = -Math.sin(ang) * speed;
      S.lenK = rnd(0.5, 0.95);
      const [c, tint] = pick(METEOR_COLORS);
      mat.uniforms.uColor.value.set(c);
      mat.uniforms.uTint.value.set(tint);
    }
    const k = (t - S.t0) / S.life;
    if (k >= 1) {
      S.on = false;
      S.next = t + rnd(9, 24) / (1 + 4 * shower(journey.u));
      if (mesh.current) mesh.current.visible = false;
      if (head.current) head.current.visible = false;
      return;
    }
    const b = basis();
    const dist = 100;
    const hh = dist * b.halfH;
    const hw = dist * b.halfW;
    const el = t - S.t0;
    const x = S.x + S.vx * el;
    const y = S.y + S.vy * el;
    tmp.p
      .copy(b.camera.position)
      .addScaledVector(b.f, dist)
      .addScaledVector(b.r, x * hw)
      .addScaledVector(b.u, y * hh);
    tmp.d
      .set(0, 0, 0)
      .addScaledVector(b.r, -S.vx * hw)
      .addScaledVector(b.u, -S.vy * hh)
      .normalize();
    const env = smooth(k, 0, 0.12) * (1 - smooth(k, 0.65, 1));
    const un = mat.uniforms;
    un.uHead.value.copy(tmp.p);
    un.uTailDir.value.copy(tmp.d);
    un.uLen.value = hh * S.lenK;
    un.uWid.value = hh * 0.0065;
    un.uAlpha.value = env;
    un.uTime.value = t;
    if (mesh.current) mesh.current.visible = true;
    if (head.current) {
      head.current.visible = true;
      head.current.position.copy(tmp.p);
      head.current.scale.setScalar(hh * 0.06);
      head.current.material.opacity = 0.95 * env;
    }
  });

  return (
    <>
      <mesh ref={mesh} frustumCulled={false} renderOrder={9} visible={false}>
        <planeGeometry args={[1, 1]} />
        <primitive object={mat} attach="material" />
      </mesh>
      <Glow ref={head} size={1} color="#ffffff" opacity={0} />
    </>
  );
}

export function ShootingStars({ motion, count }: { motion: MotionRef; count: number }) {
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <Meteor key={i} index={i} motion={motion} />
      ))}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Ambient comets: big, slow, far-field. They cross the sky on their    */
/* own, so the heavens are alive even when nobody is scrolling.         */
/* ------------------------------------------------------------------ */

const COMET_PALETTES: [string, string, string][] = [
  ["#6fe9ff", "#8f6bff", "#9a86ff"],
  ["#ffffff", "#6d8bff", "#7f5cff"],
  ["#c9a4ff", "#4f7dff", "#35d9ff"],
];

function AmbientComet({ index, motion }: { index: number; motion: MotionRef }) {
  const ion = useMemo(() => makeStreak("#6fe9ff", "#8f6bff", index * 2.1 + 1), [index]);
  const dust = useMemo(() => makeStreak("#9a86ff", "#4f6dff", index * 4.7 + 3, 0.45), [index]);
  const group = useRef<THREE.Group>(null);
  const core = useRef<THREE.Sprite>(null);
  const halo = useRef<THREE.Sprite>(null);
  const basis = useBasis();
  const w = useMemo(
    () => ({
      next: 4.2 + index * 8 + Math.random() * 3,
      t0: 0,
      life: 14,
      on: false,
      d0: new THREE.Vector3(),
      d1: new THREE.Vector3(),
      tail: new THREE.Vector3(),
      dust: new THREE.Vector3(),
      cur: new THREE.Vector3(),
      pos: new THREE.Vector3(),
      lenK: 0.7,
    }),
    [index],
  );

  const ndc = (b: Basis, x: number, y: number, out: THREE.Vector3) =>
    out.copy(b.f).addScaledVector(b.r, x * b.halfW).addScaledVector(b.u, y * b.halfH).normalize();

  useFrame((st) => {
    const t = st.clock.elapsedTime;
    const m = motion.current ?? 1;
    if (!w.on) {
      if (group.current) group.current.visible = false;
      if (t < w.next || m < 0.5) return;
      const b = basis();
      const side = Math.random() < 0.5 ? -1 : 1;
      const y0 = rnd(0.05, 0.9);
      ndc(b, -side * 1.35, y0, w.d0);
      ndc(b, side * 1.35, y0 - rnd(0.25, 0.8), w.d1);
      w.tail.copy(w.d1).sub(w.d0).normalize().multiplyScalar(-1);
      w.dust.copy(w.tail).addScaledVector(b.u, 0.16).normalize();
      w.on = true;
      w.t0 = t;
      w.life = rnd(12, 17);
      w.lenK = rnd(0.55, 0.85);
      const [c, tint, dc] = pick(COMET_PALETTES);
      ion.uniforms.uColor.value.set(c);
      ion.uniforms.uTint.value.set(tint);
      dust.uniforms.uColor.value.set(dc);
    }
    const k = (t - w.t0) / w.life;
    if (k >= 1) {
      w.on = false;
      w.next = t + rnd(16, 30);
      if (group.current) group.current.visible = false;
      return;
    }
    const b = basis();
    const dist = 420;
    const hh = dist * b.halfH;
    w.cur.copy(w.d0).lerp(w.d1, k).normalize();
    w.pos.copy(b.camera.position).addScaledVector(w.cur, dist);
    const env = smooth(k, 0, 0.1) * (1 - smooth(k, 0.9, 1));

    ion.uniforms.uHead.value.copy(w.pos);
    ion.uniforms.uTailDir.value.copy(w.tail);
    ion.uniforms.uLen.value = hh * w.lenK;
    ion.uniforms.uWid.value = hh * 0.011;
    ion.uniforms.uAlpha.value = env * 0.95;
    ion.uniforms.uTime.value = t;
    dust.uniforms.uHead.value.copy(w.pos);
    dust.uniforms.uTailDir.value.copy(w.dust);
    dust.uniforms.uLen.value = hh * w.lenK * 0.78;
    dust.uniforms.uWid.value = hh * 0.03;
    dust.uniforms.uAlpha.value = env * 0.7;
    dust.uniforms.uTime.value = t;
    if (group.current) group.current.visible = true;
    core.current?.position.copy(w.pos);
    halo.current?.position.copy(w.pos);
    if (core.current) {
      core.current.scale.setScalar(hh * 0.07);
      core.current.material.opacity = env;
    }
    if (halo.current) {
      halo.current.scale.setScalar(hh * 0.22);
      halo.current.material.opacity = 0.55 * env;
    }
  });

  return (
    <group ref={group} visible={false}>
      <mesh frustumCulled={false} renderOrder={3}>
        <planeGeometry args={[1, 1]} />
        <primitive object={dust} attach="material" />
      </mesh>
      <mesh frustumCulled={false} renderOrder={3}>
        <planeGeometry args={[1, 1]} />
        <primitive object={ion} attach="material" />
      </mesh>
      <Glow ref={core} size={1} color="#ffffff" opacity={0} />
      <Glow ref={halo} size={1} color="#5fe3ff" opacity={0} />
    </group>
  );
}

export function AmbientComets({ motion, count }: { motion: MotionRef; count: number }) {
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <AmbientComet key={i} index={i} motion={motion} />
      ))}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Cosmic pulse: a distant star goes supernova: a flare with spikes,    */
/* then two shockwave rings that roll outward and fade                  */
/* ------------------------------------------------------------------ */

let ringTex: THREE.CanvasTexture | null = null;
function useRingTexture() {
  return useMemo(() => {
    if (ringTex) return ringTex;
    const S = 512;
    const c = document.createElement("canvas");
    c.width = c.height = S;
    const g = c.getContext("2d")!;
    const h = S / 2;
    const gr = g.createRadialGradient(h, h, h * 0.78, h, h, h);
    gr.addColorStop(0, "rgba(255,255,255,0)");
    gr.addColorStop(0.55, "rgba(255,255,255,0.9)");
    gr.addColorStop(0.7, "rgba(255,255,255,0.25)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, S, S);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    ringTex = t;
    return t;
  }, []);
}

const PULSE_COLORS = ["#7ff0ff", "#b79bff", "#9fd6ff"];

export function CosmicPulse({ motion }: { motion: MotionRef }) {
  const basis = useBasis();
  const spike = useSpikeTexture();
  const ring = useRingTexture();
  const glowTex = useGlowTexture();
  const group = useRef<THREE.Group>(null);
  const flare = useRef<THREE.Sprite>(null);
  const bloom = useRef<THREE.Sprite>(null);
  const r1 = useRef<THREE.Sprite>(null);
  const r2 = useRef<THREE.Sprite>(null);
  const w = useMemo(
    () => ({ next: 13 + Math.random() * 6, t0: 0, dur: 7, on: false, dir: new THREE.Vector3(), col: new THREE.Color("#7ff0ff") }),
    [],
  );
  const white = useMemo(() => new THREE.Color("#ffffff"), []);

  useFrame((st) => {
    const t = st.clock.elapsedTime;
    const g = group.current;
    if (!g) return;
    if (!w.on) {
      g.visible = false;
      if (t < w.next || (motion.current ?? 1) < 0.5) return;
      const b = basis();
      w.on = true;
      w.t0 = t;
      w.dur = rnd(6.5, 8.5);
      w.col.set(pick(PULSE_COLORS));
      const x = rnd(-0.75, 0.75);
      const y = rnd(-0.1, 0.75);
      w.dir.copy(b.f).addScaledVector(b.r, x * b.halfW).addScaledVector(b.u, y * b.halfH).normalize();
    }
    const k = (t - w.t0) / w.dur;
    if (k >= 1) {
      w.on = false;
      w.next = t + rnd(24, 40);
      g.visible = false;
      return;
    }
    const b = basis();
    const dist = 520;
    const hh = dist * b.halfH;
    g.visible = true;
    g.position.copy(b.camera.position).addScaledVector(w.dir, dist);
    const a = smooth(k, 0, 0.018) * (1 - smooth(k, 0.02, 0.5));
    const set = (sp: THREE.Sprite | null, size: number, op: number, color: THREE.Color) => {
      if (!sp) return;
      sp.scale.setScalar(size);
      sp.material.opacity = Math.max(0, op);
      sp.material.color.copy(color);
    };
    set(flare.current, hh * (0.35 + 0.9 * a), a, w.col);
    set(bloom.current, hh * (0.5 + 1.4 * a), 0.7 * a, w.col);
    const e1 = 1 - Math.pow(1 - k, 2.6);
    const k2 = Math.max(0, (k - 0.1) / 0.9);
    const e2 = 1 - Math.pow(1 - k2, 2.6);
    set(r1.current, hh * 2.9 * e1 + 1, 0.8 * Math.pow(1 - k, 1.6) * smooth(k, 0, 0.03), w.col);
    set(r2.current, hh * 2.9 * e2 + 1, 0.45 * Math.pow(1 - k2, 1.6) * smooth(k, 0.1, 0.14), white);
  });

  return (
    <group ref={group} visible={false}>
      <sprite ref={bloom} renderOrder={3}>
        <spriteMaterial map={glowTex} transparent depthWrite={false} blending={THREE.AdditiveBlending} opacity={0} />
      </sprite>
      <sprite ref={r1} renderOrder={3}>
        <spriteMaterial map={ring} transparent depthWrite={false} blending={THREE.AdditiveBlending} opacity={0} />
      </sprite>
      <sprite ref={r2} renderOrder={3}>
        <spriteMaterial map={ring} transparent depthWrite={false} blending={THREE.AdditiveBlending} opacity={0} />
      </sprite>
      <sprite ref={flare} renderOrder={4}>
        <spriteMaterial map={spike} transparent depthWrite={false} blending={THREE.AdditiveBlending} opacity={0} />
      </sprite>
    </group>
  );
}
