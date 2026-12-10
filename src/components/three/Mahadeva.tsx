import * as THREE from "three";
import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { U, journey } from "@/lib/journey";
import type { Mahadeva as MahadevaData } from "./mahadevaShape";
import { useSpikeTexture } from "./brightStars";
import { useGlowTexture } from "./particles";

type MotionRef = React.RefObject<number>;
const smooth = THREE.MathUtils.smoothstep;

/**
 * The finale. As the camera leaves the nebula and looks back, the stars of the sky ignite outward from a single
 * point, the third eye, and settle into Mahadeva, seated on the galaxy itself, ringed by the twelve rashi.
 * He is built from the same particles, spikes and additive glow as everything else (see mahadevaShape),
 * lives in world space like any constellation, and keeps breathing for as long as you stay.
 */

/* ---------------- shaders ---------------- */

const pointVert = /* glsl */ `
attribute vec3 aColor;
attribute float aSize;
attribute float aT;
attribute float aPh;
uniform float uReveal;
uniform float uTime;
uniform float uPx;
uniform float uAlpha;
varying vec3 vColor;
varying float vA;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  float lit = smoothstep(aT, aT + 0.05, uReveal);
  // a bright flash as the ignition front passes through a star
  float flash = lit * (1.0 - smoothstep(0.0, 0.16, uReveal - aT));
  float tw = 0.72 + 0.28 * sin(uTime * (0.7 + aPh * 1.6) + aPh * 60.0);
  vA = lit * tw * uAlpha;
  vColor = aColor * (1.0 + flash * 2.2);
  float s = aSize * (0.6 + 0.4 * lit + flash * 1.4) * uPx / max(0.5, -mv.z);
  gl_PointSize = clamp(s, 0.0, 190.0);
}
`;

const dotFrag = /* glsl */ `
varying vec3 vColor;
varying float vA;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  float a = exp(-d * d * 3.6) * smoothstep(1.0, 0.8, d);
  gl_FragColor = vec4(vColor, a * vA);
}
`;

const starFrag = /* glsl */ `
uniform sampler2D uMap;
varying vec3 vColor;
varying float vA;
void main() {
  vec4 t = texture2D(uMap, gl_PointCoord);
  gl_FragColor = vec4(vColor, t.a * vA);
}
`;

const lineVert = /* glsl */ `
attribute vec3 aColor;
attribute float aT;
varying vec3 vColor;
varying float vT;
void main() {
  vColor = aColor;
  vT = aT;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const lineFrag = /* glsl */ `
uniform float uReveal;
uniform float uTime;
uniform float uAlpha;
varying vec3 vColor;
varying float vT;
void main() {
  if (vT > uReveal) discard;
  // the drawing head burns brighter than the line behind it
  float head = 1.0 - smoothstep(0.0, 0.14, uReveal - vT);
  float shimmer = 0.82 + 0.18 * sin(uTime * 1.3 - vT * 24.0);
  gl_FragColor = vec4(vColor * (1.0 + head * 1.6), uAlpha * (0.5 + 0.5 * head) * shimmer);
}
`;

/* ---------------- component ---------------- */

const GANGA = 460;

/** waypoint indices between which the constellation ignites (the asteroid motes are timed against this) */
export const REVEAL_FROM = 6.55;
export const REVEAL_TO = 7.85;

export function Mahadeva({ motion, shape }: { motion: MotionRef; shape: MahadevaData }) {
  const spike = useSpikeTexture();
  const glow = useGlowTexture();
  const m = shape;
  useEffect(
    () => () => {
      [m.dust, m.beads, m.lines, m.stars, m.ringBeads, m.ringTicks, m.ringStars].forEach((g) => g.dispose());
    },
    [m],
  );

  const uniforms = useMemo(() => {
    const shared = {
      uReveal: { value: 0 },
      uTime: { value: 0 },
      uAlpha: { value: 0 },
    };
    return {
      shared,
      points: { ...shared, uPx: { value: 800 } },
      stars: { ...shared, uPx: { value: 800 }, uMap: { value: spike } },
      lines: shared,
    };
  }, [spike]);

  const pointMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: uniforms.points,
        vertexShader: pointVert,
        fragmentShader: dotFrag,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [uniforms],
  );
  const starMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: uniforms.stars,
        vertexShader: pointVert,
        fragmentShader: starFrag,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [uniforms],
  );
  const lineMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: uniforms.lines,
        vertexShader: lineVert,
        fragmentShader: lineFrag,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [uniforms],
  );

  /* Ganga: a stream of light riding a spline */
  const ganga = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(GANGA * 3);
    const col = new Float32Array(GANGA * 3);
    const size = new Float32Array(GANGA);
    const aT = new Float32Array(GANGA).fill(0.78);
    const ph = new Float32Array(GANGA);
    const s = new Float32Array(GANGA);
    const off = new Float32Array(GANGA * 3);
    const speed = new Float32Array(GANGA);
    const a = new THREE.Color("#7ff0ff");
    const b = new THREE.Color("#ffffff");
    const c = new THREE.Color("#5aa9ff");
    const tmp = new THREE.Color();
    for (let i = 0; i < GANGA; i++) {
      s[i] = Math.random();
      speed[i] = 0.7 + Math.random() * 0.6;
      off.set([Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5], i * 3);
      tmp.copy(a).lerp(Math.random() < 0.25 ? b : c, Math.random() * 0.8);
      col.set([tmp.r, tmp.g, tmp.b], i * 3);
      size[i] = 0.14 + Math.random() * 0.24;
      ph[i] = Math.random();
    }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aColor", new THREE.BufferAttribute(col, 3));
    g.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
    g.setAttribute("aT", new THREE.BufferAttribute(aT, 1));
    g.setAttribute("aPh", new THREE.BufferAttribute(ph, 1));
    return { g, pos, s, off, speed, size };
  }, []);
  const gangaPt = useMemo(() => new THREE.Vector3(), []);

  const root = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Group>(null);
  const eyeGlow = useRef<THREE.Sprite>(null);
  const moonGlow = useRef<THREE.Sprite>(null);
  const haloGlow = useRef<THREE.Sprite>(null);
  const pulse = useRef<THREE.Sprite>(null);
  const pulseMat = useRef<THREE.SpriteMaterial>(null);
  const st = useRef({ frames: 0, pulseAt: -99, fired: false });

  const ringTex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d")!;
    const gr = g.createRadialGradient(128, 128, 96, 128, 128, 128);
    gr.addColorStop(0, "rgba(255,255,255,0)");
    gr.addColorStop(0.55, "rgba(255,255,255,0.9)");
    gr.addColorStop(0.68, "rgba(255,255,255,0.25)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 256, 256);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);

  useFrame((state, rawDt) => {
    const g = root.current;
    if (!g) return;
    const S = st.current;
    const dt = Math.min(rawDt, 0.05);
    const mo = motion.current ?? 1;
    const u = journey.u;
    const t = state.clock.elapsedTime;

    // keep every material compiled during boot (so nothing hitches at the finale), then rest until needed
    S.frames++;
    const want = u > U(6.35);
    g.visible = want || S.frames < 14;
    if (!want) {
      uniforms.shared.uAlpha.value = 0;
      S.fired = false;
      return;
    }

    const reveal = smooth(u, U(REVEAL_FROM), U(REVEAL_TO));
    const cam = state.camera as THREE.PerspectiveCamera;
    const px = (state.size.height * state.viewport.dpr) / (2 * Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2));
    uniforms.points.uPx.value = px;
    uniforms.stars.uPx.value = px;
    uniforms.shared.uReveal.value = reveal;
    uniforms.shared.uTime.value = t * mo;
    uniforms.shared.uAlpha.value = smooth(u, U(6.4), U(6.9));

    if (ring.current) ring.current.rotation.z += dt * 0.012 * mo;

    // third eye, crescent, halo
    const pulseK = 0.6 + 0.4 * Math.pow(Math.sin(t * 1.5) * 0.5 + 0.5, 2);
    const eyeOn = smooth(reveal, 0.0, 0.12);
    if (eyeGlow.current) {
      eyeGlow.current.material.opacity = eyeOn * (0.5 + 0.5 * pulseK);
      eyeGlow.current.scale.setScalar(7 + 4 * pulseK + 6 * (1 - smooth(reveal, 0.1, 0.4)) * eyeOn);
    }
    if (moonGlow.current) moonGlow.current.material.opacity = smooth(reveal, 0.35, 0.7) * (0.45 + 0.1 * Math.sin(t * 0.9));
    if (haloGlow.current) haloGlow.current.material.opacity = smooth(reveal, 0.2, 0.8) * 0.28;

    // a shockwave leaves the third eye when the figure completes, and again every so often
    if (reveal > 0.94 && !S.fired) {
      S.fired = true;
      S.pulseAt = t;
    }
    if (reveal > 0.94 && t - S.pulseAt > 11) S.pulseAt = t;
    if (reveal < 0.6) S.fired = false;
    const pk = (t - S.pulseAt) / 6;
    if (pulse.current && pulseMat.current) {
      const on = pk >= 0 && pk < 1;
      pulse.current.visible = on;
      if (on) {
        pulse.current.scale.setScalar(4 + pk * 150);
        pulseMat.current.opacity = 0.55 * Math.pow(1 - pk, 1.6) * smooth(pk, 0, 0.04);
      }
    }

    // Ganga flows
    const G = ganga;
    for (let i = 0; i < GANGA; i++) {
      G.s[i] = (G.s[i] + dt * 0.034 * G.speed[i] * mo) % 1;
      const s = G.s[i];
      m.ganga.getPoint(s, gangaPt);
      const spread = 0.25 + s * s * 2.6;
      G.pos[i * 3] = gangaPt.x + G.off[i * 3] * spread;
      G.pos[i * 3 + 1] = gangaPt.y + G.off[i * 3 + 1] * spread * 0.8;
      G.pos[i * 3 + 2] = gangaPt.z + G.off[i * 3 + 2] * spread * (1 + s * 3);
      // fade in at the crown, fade out as the river merges with the galaxy
      G.size[i] = (0.14 + (i % 7) * 0.035) * Math.min(1, s * 14) * Math.min(1, (1 - s) * 5);
    }
    G.g.attributes.position.needsUpdate = true;
    G.g.attributes.aSize.needsUpdate = true;
  });

  const additive = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending } as const;

  return (
    <group ref={root} visible={false}>
      <points geometry={m.dust} material={pointMat} frustumCulled={false} renderOrder={3} />
      <points geometry={m.beads} material={pointMat} frustumCulled={false} renderOrder={3} />
      <lineSegments geometry={m.lines} material={lineMat} frustumCulled={false} renderOrder={4} />
      <points geometry={m.stars} material={starMat} frustumCulled={false} renderOrder={5} />
      <points geometry={ganga.g} material={pointMat} frustumCulled={false} renderOrder={3} />

      <group ref={ring} position={m.ringCenter}>
        <points geometry={m.ringBeads} material={pointMat} frustumCulled={false} renderOrder={2} />
        <lineSegments geometry={m.ringTicks} material={lineMat} frustumCulled={false} renderOrder={2} />
        <points geometry={m.ringStars} material={starMat} frustumCulled={false} renderOrder={2} />
      </group>

      <sprite ref={haloGlow} position={[0, m.eye.y - 2.4, -1.2]} scale={[40, 40, 1]} renderOrder={1}>
        <spriteMaterial map={glow} color="#4f46ff" opacity={0} {...additive} />
      </sprite>
      <sprite ref={eyeGlow} position={m.eye} scale={[8, 8, 1]} renderOrder={6}>
        <spriteMaterial map={glow} color="#bff6ff" opacity={0} {...additive} />
      </sprite>
      <sprite ref={moonGlow} position={m.moon} scale={[7, 7, 1]} renderOrder={6}>
        <spriteMaterial map={glow} color="#d9ccff" opacity={0} {...additive} />
      </sprite>
      <sprite ref={pulse} position={m.eye} scale={[4, 4, 1]} renderOrder={6} visible={false}>
        <spriteMaterial ref={pulseMat} map={ringTex} color="#9be9ff" opacity={0} depthTest={false} {...additive} />
      </sprite>
    </group>
  );
}
