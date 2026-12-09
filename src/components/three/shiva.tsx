"use client";

import * as THREE from "three";
import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useGlowTexture } from "./particles";
import { anchor, sample } from "./path";
import { U, journey } from "@/lib/journey";
import type { TierName } from "@/lib/quality";

type MotionRef = React.RefObject<number>;

const smooth = THREE.MathUtils.smoothstep;
const clamp = THREE.MathUtils.clamp;

/* ------------------------------------------------------------------ */
/* Art: the silhouette is turned into a transparent mask, then lit      */
/* like neon: an outer aura, a dark body, and a two-tone rim light.     */
/* ------------------------------------------------------------------ */

type Art = {
  glow: THREE.CanvasTexture;
  body: THREE.CanvasTexture;
  rim: THREE.CanvasTexture;
  /** figure width / height */
  aspect: number;
  /** canvas size ÷ figure size (the padding for the glow) */
  padW: number;
  padH: number;
  eye: [number, number];
  moon: [number, number];
};

// where the third eye and the crescent moon sit, as fractions of the source image
const EYE: [number, number] = [0.5, 0.284];
const MOON: [number, number] = [0.644, 0.212];

const canvas = (w: number, h: number) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
};

function glowPass(ctx: CanvasRenderingContext2D, mask: HTMLCanvasElement, color: string, blur: number) {
  const far = mask.width * 2 + 200;
  ctx.save();
  ctx.shadowColor = color;
  ctx.shadowBlur = blur;
  ctx.shadowOffsetX = far;
  ctx.shadowOffsetY = 0;
  ctx.drawImage(mask, -far, 0);
  ctx.restore();
}

function edge(mask: HTMLCanvasElement, ox: number, oy: number, stops: [number, string][]) {
  const e = canvas(mask.width, mask.height);
  const g = e.getContext("2d")!;
  g.drawImage(mask, 0, 0);
  g.globalCompositeOperation = "destination-out";
  g.drawImage(mask, ox, oy);
  g.globalCompositeOperation = "source-in";
  const gr = g.createLinearGradient(0, 0, mask.width, mask.height);
  stops.forEach(([o, c]) => gr.addColorStop(o, c));
  g.fillStyle = gr;
  g.fillRect(0, 0, mask.width, mask.height);
  return e;
}

function tex(c: HTMLCanvasElement) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function buildArt(img: HTMLImageElement, targetH: number): Art {
  const W0 = img.naturalWidth;
  const H0 = img.naturalHeight;
  const c0 = canvas(W0, H0);
  const g0 = c0.getContext("2d", { willReadFrequently: true })!;
  g0.drawImage(img, 0, 0);
  const id = g0.getImageData(0, 0, W0, H0);
  const d = id.data;
  let x0 = W0,
    x1 = 0,
    y0 = H0,
    y1 = 0;
  for (let y = 0; y < H0; y++) {
    for (let x = 0; x < W0; x++) {
      const i = (y * W0 + x) * 4;
      const lum = (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11) / 255;
      const a = clamp((0.62 - lum) / 0.4, 0, 1);
      d[i] = d[i + 1] = d[i + 2] = 255;
      d[i + 3] = Math.round(a * 255);
      if (a > 0.5) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
  }
  g0.putImageData(id, 0, 0);

  const cw = x1 - x0 + 1;
  const ch = y1 - y0 + 1;
  const s = targetH / ch;
  const w = Math.round(cw * s);
  const h = Math.round(ch * s);
  const P = Math.round(h * 0.09);
  const CW = w + P * 2;
  const CH = h + P * 2;

  const mask = canvas(CW, CH);
  const gm = mask.getContext("2d")!;
  gm.imageSmoothingQuality = "high";
  gm.drawImage(c0, x0, y0, cw, ch, P, P, w, h);

  // aura (additive): violet haze → cyan → white-hot hairline
  const glow = canvas(CW, CH);
  const gg = glow.getContext("2d")!;
  gg.globalCompositeOperation = "lighter";
  glowPass(gg, mask, "rgba(124,80,255,0.95)", h * 0.07);
  glowPass(gg, mask, "rgba(124,80,255,0.7)", h * 0.035);
  glowPass(gg, mask, "rgba(60,205,255,0.95)", h * 0.018);
  glowPass(gg, mask, "rgba(220,250,255,0.9)", h * 0.006);

  // body (normal blend): near-black indigo so the silhouette reads against the nebula
  const body = canvas(CW, CH);
  const gb = body.getContext("2d")!;
  gb.drawImage(mask, 0, 0);
  gb.globalCompositeOperation = "source-in";
  const bg = gb.createLinearGradient(0, 0, 0, CH);
  bg.addColorStop(0, "#0a0832");
  bg.addColorStop(0.45, "#05041a");
  bg.addColorStop(1, "#0b0538");
  gb.fillStyle = bg;
  gb.fillRect(0, 0, CW, CH);

  // rim light (additive): cyan from the upper left, violet from the lower right
  const rim = canvas(CW, CH);
  const gr = rim.getContext("2d")!;
  const k = Math.max(2, Math.round(h * 0.0042));
  gr.globalCompositeOperation = "lighter";
  gr.drawImage(
    edge(mask, k, k, [
      [0, "rgba(235,252,255,1)"],
      [0.5, "rgba(90,225,255,0.95)"],
      [1, "rgba(90,160,255,0.5)"],
    ]),
    0,
    0,
  );
  gr.drawImage(
    edge(mask, -k, -k, [
      [0, "rgba(120,90,255,0.4)"],
      [1, "rgba(190,140,255,0.95)"],
    ]),
    0,
    0,
  );

  return {
    glow: tex(glow),
    body: tex(body),
    rim: tex(rim),
    aspect: w / h,
    padW: CW / w,
    padH: CH / h,
    eye: [(EYE[0] * W0 - x0) / cw, (EYE[1] * H0 - y0) / ch],
    moon: [(MOON[0] * W0 - x0) / cw, (MOON[1] * H0 - y0) / ch],
  };
}

/** a lotus/chakra mandala drawn in neon line-work */
function mandala(kind: "ring" | "lotus") {
  const S = 1024;
  const c = canvas(S, S);
  const g = c.getContext("2d")!;
  const h = S / 2;
  g.translate(h, h);
  g.lineCap = "round";
  g.shadowColor = "rgba(70,215,255,0.95)";
  g.shadowBlur = 14;
  const circle = (r: number, w: number, col: string, dash: number[] = []) => {
    g.setLineDash(dash);
    g.lineWidth = w;
    g.strokeStyle = col;
    g.beginPath();
    g.arc(0, 0, r, 0, Math.PI * 2);
    g.stroke();
    g.setLineDash([]);
  };
  if (kind === "ring") {
    circle(h * 0.96, 3.5, "rgba(190,245,255,0.95)");
    circle(h * 0.9, 1.5, "rgba(150,110,255,0.9)");
    circle(h * 0.84, 5, "rgba(80,215,255,0.85)", [3, 22]);
    circle(h * 0.74, 2, "rgba(170,140,255,0.75)", [60, 18]);
    for (let i = 0; i < 96; i++) {
      const a = (i / 96) * Math.PI * 2;
      const long = i % 8 === 0;
      const r0 = h * (long ? 0.915 : 0.935);
      const r1 = h * (long ? 0.99 : 0.965);
      g.lineWidth = long ? 3 : 1.4;
      g.strokeStyle = long ? "rgba(255,255,255,0.95)" : "rgba(120,220,255,0.7)";
      g.beginPath();
      g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
      g.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
      g.stroke();
    }
    // twelve small stars: the rashis
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const r = h * 0.79;
      g.save();
      g.translate(Math.cos(a) * r, Math.sin(a) * r);
      g.rotate(a + Math.PI / 4);
      g.fillStyle = "rgba(235,250,255,0.95)";
      g.fillRect(-5, -5, 10, 10);
      g.restore();
    }
  } else {
    // two layers of petals around the centre
    const petals = (n: number, r0: number, r1: number, w: number, col: string) => {
      g.lineWidth = 2.2;
      g.strokeStyle = col;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        g.save();
        g.rotate(a);
        g.beginPath();
        g.moveTo(0, -r0);
        g.bezierCurveTo(w, -r0 - (r1 - r0) * 0.35, w * 0.55, -r1 + (r1 - r0) * 0.18, 0, -r1);
        g.bezierCurveTo(-w * 0.55, -r1 + (r1 - r0) * 0.18, -w, -r0 - (r1 - r0) * 0.35, 0, -r0);
        g.stroke();
        g.restore();
      }
    };
    petals(16, h * 0.5, h * 0.96, h * 0.13, "rgba(150,110,255,0.85)");
    petals(8, h * 0.3, h * 0.78, h * 0.17, "rgba(110,235,255,0.95)");
    circle(h * 0.3, 2.5, "rgba(200,245,255,0.9)");
    circle(h * 0.5, 1.6, "rgba(150,110,255,0.7)");
    // an eight-point star at the heart
    g.strokeStyle = "rgba(255,255,255,0.9)";
    g.lineWidth = 2;
    g.beginPath();
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 - Math.PI / 2;
      const r = i % 2 ? h * 0.12 : h * 0.26;
      g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    g.closePath();
    g.stroke();
  }
  return tex(c);
}

let artPromise: Promise<Art> | null = null;
let artH = 0;
function loadArt(targetH: number): Promise<Art> {
  if (artPromise && artH === targetH) return artPromise;
  artH = targetH;
  artPromise = new Promise<Art>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(buildArt(img, targetH));
    img.onerror = reject;
    img.src = "/shiva-silhouette.png";
  });
  return artPromise;
}

function useArt(targetH: number) {
  const [art, setArt] = useState<Art | null>(null);
  useEffect(() => {
    let live = true;
    loadArt(targetH)
      .then((a) => live && setArt(a))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [targetH]);
  return art;
}

/* ------------------------------------------------------------------ */
/* The figure                                                           */
/* ------------------------------------------------------------------ */

type Place = (g: THREE.Group, size: { width: number; height: number }, t: number) => number;

function Figure({ art, H, motion, place }: { art: Art; H: number; motion: MotionRef; place: Place }) {
  const size = useThree((s) => s.size);
  const glowTex = useGlowTexture();
  const ringA = useMemo(() => mandala("ring"), []);
  const lotus = useMemo(() => mandala("lotus"), []);
  const group = useRef<THREE.Group>(null);
  const mats = useRef<(THREE.SpriteMaterial | null)[]>([]);
  const eye = useRef<THREE.Sprite>(null);
  const moon = useRef<THREE.Sprite>(null);
  const aura = useRef<THREE.Sprite>(null);
  const spA = useRef<THREE.SpriteMaterial>(null);
  const spB = useRef<THREE.SpriteMaterial>(null);

  const figW = H * art.aspect;
  const sw = figW * art.padW;
  const sh = H * art.padH;
  const eyePos: [number, number, number] = [(art.eye[0] - 0.5) * figW, (0.5 - art.eye[1]) * H, 0];
  const moonPos: [number, number, number] = [(art.moon[0] - 0.5) * figW, (0.5 - art.moon[1]) * H, 0];

  // base opacities for the layers that fade together
  const base = [0.55, 0.22, 0.6, 0.55, 1, 1, 1];

  useFrame((st) => {
    const g = group.current;
    if (!g) return;
    const m = motion.current ?? 1;
    const e = place(g, size, st.clock.elapsedTime);
    if (e < 0.003) {
      g.visible = false;
      return;
    }
    g.visible = true;
    const t = st.clock.elapsedTime;
    g.scale.setScalar(1 + 0.012 * Math.sin(t * 0.5) * m);
    mats.current.forEach((mt, i) => {
      if (mt) mt.opacity = base[i] * e;
    });
    if (spA.current) spA.current.rotation = t * 0.035 * m;
    if (spB.current) spB.current.rotation = -t * 0.022 * m;
    const pulse = 0.55 + 0.45 * Math.pow(Math.sin(t * 1.6) * 0.5 + 0.5, 2);
    if (eye.current) {
      eye.current.material.opacity = e * pulse;
      eye.current.scale.setScalar(H * (0.045 + 0.02 * pulse));
    }
    if (moon.current) moon.current.material.opacity = e * (0.6 + 0.15 * Math.sin(t * 0.9));
    if (aura.current) aura.current.scale.setScalar(H * (2.7 + 0.1 * Math.sin(t * 0.6) * m));
  });

  const reg = (i: number) => (m: THREE.SpriteMaterial | null) => {
    mats.current[i] = m;
  };
  const additive = { transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending } as const;

  return (
    <group ref={group} visible={false}>
      {/* aura + cool halo */}
      <sprite ref={aura} position={[0, H * 0.05, 0]} scale={[H * 2.7, H * 2.7, 1]} renderOrder={3}>
        <spriteMaterial ref={reg(0)} map={glowTex} color="#5a3cff" opacity={0} {...additive} />
      </sprite>
      <sprite position={[0, H * 0.12, 0]} scale={[H * 1.5, H * 1.5, 1]} renderOrder={3}>
        <spriteMaterial ref={reg(1)} map={glowTex} color="#2ee6ff" opacity={0} {...additive} />
      </sprite>
      {/* chakra rings: behind the head and shoulders */}
      <sprite position={[0, H * 0.14, 0]} scale={[H * 1.34, H * 1.34, 1]} renderOrder={4}>
        <spriteMaterial ref={(m) => { spA.current = m; reg(2)(m); }} map={ringA} color="#ffffff" opacity={0} {...additive} />
      </sprite>
      <sprite position={[0, H * 0.14, 0]} scale={[H * 0.92, H * 0.92, 1]} renderOrder={4}>
        <spriteMaterial ref={(m) => { spB.current = m; reg(3)(m); }} map={lotus} color="#ffffff" opacity={0} {...additive} />
      </sprite>
      {/* the figure */}
      <sprite scale={[sw, sh, 1]} renderOrder={5}>
        <spriteMaterial ref={reg(4)} map={art.glow} opacity={0} {...additive} />
      </sprite>
      <sprite scale={[sw, sh, 1]} renderOrder={6}>
        <spriteMaterial ref={reg(5)} map={art.body} opacity={0} transparent depthWrite={false} depthTest={false} />
      </sprite>
      <sprite scale={[sw, sh, 1]} renderOrder={7}>
        <spriteMaterial ref={reg(6)} map={art.rim} opacity={0} {...additive} />
      </sprite>
      {/* third eye + moon */}
      <sprite ref={eye} position={eyePos} scale={[H * 0.05, H * 0.05, 1]} renderOrder={8}>
        <spriteMaterial map={glowTex} color="#bff6ff" opacity={0} {...additive} />
      </sprite>
      <sprite ref={moon} position={moonPos} scale={[H * 0.16, H * 0.16, 1]} renderOrder={8}>
        <spriteMaterial map={glowTex} color="#8fe9ff" opacity={0} {...additive} />
      </sprite>
    </group>
  );
}

/**
 * Mahadev, twice:
 *  1. at the galaxy's heart in the hero: the still point the whole spiral turns around
 *  2. at the end of the flight: the nebula opens and he waits there, where you book your slot
 */
export function Shiva({ motion, tier }: { motion: MotionRef; tier: TierName }) {
  const art = useArt(tier === "ultra" ? 1500 : tier === "high" ? 1200 : tier === "medium" ? 900 : 680);
  const finale = useMemo(() => {
    const f = sample(1);
    return { base: anchor(1, 52, 0, -1.5), right: f.right.clone() };
  }, []);

  const hero = useMemo<Place>(
    () => (g, size, t) => {
      const asp = size.width / size.height;
      // on tall phones the galaxy sits behind the headline, so keep him calm
      const mul = 0.55 + 0.45 * clamp((asp - 0.6) / 0.5, 0, 1);
      g.position.set(0, 0.8, 0);
      const intro = smooth(t, 1.4, 4.6);
      return intro * (1 - smooth(journey.u, 0.02, 0.13)) * mul;
    },
    [],
  );

  const end = useMemo<Place>(
    () => (g, size) => {
      const asp = size.width / size.height;
      const wide = clamp((asp - 0.95) / 0.65, 0, 1);
      g.position.copy(finale.base).addScaledVector(finale.right, 10 * wide);
      return smooth(journey.u, U(4.75), U(5.7)) * (0.5 + 0.5 * wide);
    },
    [finale],
  );

  if (!art) return null;
  return (
    <>
      <Figure art={art} H={26} motion={motion} place={hero} />
      <Figure art={art} H={25} motion={motion} place={end} />
    </>
  );
}
