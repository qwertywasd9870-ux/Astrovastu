import * as THREE from "three";

/**
 * Mahadeva, drawn in stars.
 *
 * There is no image anywhere in this scene. The figure is authored as a hidden 2D mask that is only ever
 * *sampled* (never shown), then rebuilt out of the same ingredients as the rest of the universe:
 *
 *   dust     – tiny glittering particles that fill the body, brightest along its rim (like the galaxy's arms)
 *   skeleton – a classic constellation: bright diffraction-spike stars joined by hairlines, beaded with light
 *   zodiac   – a wheel of twelve rashi stars that rotates slowly behind him
 *   Ganga    – a river of light that falls from the crown and pours into the galactic disc
 *
 * Design space is 1100 × 1150 "px", y pointing down, figure centred on x = 512, seat at y ≈ 1005.
 * It maps to world units with SCALE; world (0, 0) is the seat, so the figure sits on the galaxy disc.
 */

export const SCALE = 0.056;
const CX = 512;
const BASE = 1005;
export const wx = (x: number) => (x - CX) * SCALE;
export const wy = (y: number) => (BASE - y) * SCALE;

const EYE: [number, number] = [512, 262];
/** distance (design px) at which the "awakening" has reached the farthest point */
const REACH = 900;

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** when (0..1 of the reveal) a design-space point ignites: the third eye first, then outward */
const igniteAt = (x: number, y: number) => 0.1 + 0.62 * Math.min(1, Math.hypot(x - EYE[0], y - EYE[1]) / REACH);

/* ------------------------------------------------------------------ */
/* Buffers                                                              */
/* ------------------------------------------------------------------ */

class PointSet {
  pos: number[] = [];
  col: number[] = [];
  size: number[] = [];
  aT: number[] = [];
  ph: number[] = [];
  add(x: number, y: number, z: number, c: THREE.Color, size: number, t: number, ph: number) {
    this.pos.push(x, y, z);
    this.col.push(c.r, c.g, c.b);
    this.size.push(size);
    this.aT.push(t);
    this.ph.push(ph);
  }
  geometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute("aColor", new THREE.Float32BufferAttribute(this.col, 3));
    g.setAttribute("aSize", new THREE.Float32BufferAttribute(this.size, 1));
    g.setAttribute("aT", new THREE.Float32BufferAttribute(this.aT, 1));
    g.setAttribute("aPh", new THREE.Float32BufferAttribute(this.ph, 1));
    return g;
  }
}

class LineSet {
  pos: number[] = [];
  col: number[] = [];
  aT: number[] = [];
  add(a: [number, number, number], b: [number, number, number], c: THREE.Color, ta: number, tb: number) {
    this.pos.push(...a, ...b);
    this.col.push(c.r, c.g, c.b, c.r, c.g, c.b);
    this.aT.push(ta, tb);
  }
  geometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute("aColor", new THREE.Float32BufferAttribute(this.col, 3));
    g.setAttribute("aT", new THREE.Float32BufferAttribute(this.aT, 1));
    return g;
  }
}

/* ------------------------------------------------------------------ */
/* The hidden mask                                                      */
/* ------------------------------------------------------------------ */

const MW = 1100;
const MH = 1150;
const MS = 0.5; // mask resolution factor

function drawMask(): ImageData {
  const c = document.createElement("canvas");
  c.width = MW * MS;
  c.height = MH * MS;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.scale(MS, MS);
  g.fillStyle = "#fff";
  g.strokeStyle = "#fff";
  g.lineCap = "round";
  g.lineJoin = "round";

  const ell = (x: number, y: number, rx: number, ry: number) => {
    g.beginPath();
    g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    g.fill();
  };
  const stroke = (w: number, draw: () => void) => {
    g.lineWidth = w;
    g.beginPath();
    draw();
    g.stroke();
  };

  // head, jata topknot and its tip
  ell(512, 302, 64, 80);
  ell(512, 205, 52, 64);
  ell(512, 148, 17, 28);
  // locks of hair falling over the shoulders
  for (const m of [-1, 1]) {
    stroke(30, () => {
      g.moveTo(CX + m * 52, 250);
      g.bezierCurveTo(CX + m * 92, 300, CX + m * 122, 380, CX + m * 140, 470);
    });
    stroke(18, () => {
      g.moveTo(CX + m * 40, 215);
      g.bezierCurveTo(CX + m * 100, 235, CX + m * 135, 330, CX + m * 160, 450);
    });
  }
  // neck
  g.fillRect(482, 350, 60, 96);
  // torso: broad shoulders tapering to the waist
  g.beginPath();
  g.moveTo(348, 478);
  g.quadraticCurveTo(512, 416, 676, 478);
  g.bezierCurveTo(694, 566, 646, 656, 626, 750);
  g.lineTo(398, 750);
  g.bezierCurveTo(378, 656, 330, 566, 348, 478);
  g.fill();
  // arms resting on the knees
  for (const m of [-1, 1]) {
    stroke(64, () => {
      g.moveTo(CX + m * 164, 500);
      g.quadraticCurveTo(CX + m * 252, 565, CX + m * 250, 662);
    });
    stroke(54, () => {
      g.moveTo(CX + m * 250, 662);
      g.bezierCurveTo(CX + m * 262, 730, CX + m * 292, 770, CX + m * 288, 808);
    });
    ell(CX + m * 288, 812, 40, 36);
  }
  // crossed legs: a broad lotus seat
  ell(512, 896, 392, 112);
  ell(160, 884, 88, 84);
  ell(864, 884, 88, 84);
  ell(512, 972, 252, 52);
  g.fillRect(398, 730, 228, 120);
  // trishula
  stroke(13, () => {
    g.moveTo(985, 300);
    g.lineTo(985, 1042);
  });
  stroke(12, () => {
    g.moveTo(985, 292);
    g.lineTo(985, 104);
  });
  for (const m of [-1, 1]) {
    stroke(11, () => {
      g.moveTo(985, 262);
      g.bezierCurveTo(985 + m * 58, 262, 985 + m * 66, 200, 985 + m * 52, 138);
    });
  }
  ell(985, 436, 16, 30); // damaru
  ell(985, 384, 22, 8);

  // crescent moon, cut on its own layer so it doesn't bite into the hair
  const mc = document.createElement("canvas");
  mc.width = 140;
  mc.height = 140;
  const mg = mc.getContext("2d")!;
  mg.fillStyle = "#fff";
  mg.beginPath();
  mg.arc(60, 70, 46, 0, Math.PI * 2);
  mg.fill();
  mg.globalCompositeOperation = "destination-out";
  mg.beginPath();
  mg.arc(78, 58, 40, 0, Math.PI * 2);
  mg.fill();
  g.drawImage(mc, 566, 118);

  return g.getImageData(0, 0, c.width, c.height);
}

/* ------------------------------------------------------------------ */
/* Skeleton                                                             */
/* ------------------------------------------------------------------ */

type StarDef = [id: string, x: number, y: number, size: number, color: string];

const STAR_DEFS: StarDef[] = [
  ["eye", 512, 262, 3.3, "#ffffff"],
  ["crown", 512, 136, 2.3, "#cdf7ff"],
  ["moonA", 596, 152, 1.7, "#e4daff"],
  ["moonB", 640, 212, 1.5, "#e4daff"],
  ["chin", 512, 376, 1.5, "#a8ecff"],
  ["neck", 512, 446, 1.4, "#a8ecff"],
  ["shL", 348, 482, 2.0, "#8fd8ff"],
  ["shR", 676, 482, 2.0, "#8fd8ff"],
  ["elL", 262, 662, 1.6, "#9db8ff"],
  ["elR", 762, 662, 1.6, "#9db8ff"],
  ["haL", 224, 812, 1.9, "#8fd8ff"],
  ["haR", 800, 812, 1.9, "#8fd8ff"],
  ["heart", 512, 566, 2.3, "#7ff0ff"],
  ["navel", 512, 704, 1.6, "#9db8ff"],
  ["kneeL", 150, 884, 2.2, "#b4a2ff"],
  ["kneeR", 874, 884, 2.2, "#b4a2ff"],
  ["footL", 272, 986, 1.5, "#b4a2ff"],
  ["footR", 752, 986, 1.5, "#b4a2ff"],
  ["seat", 512, 1006, 1.9, "#c9b8ff"],
  ["triBase", 985, 1042, 1.4, "#b4a2ff"],
  ["triMid", 985, 690, 1.2, "#9db8ff"],
  ["triDam", 985, 436, 1.3, "#8fd8ff"],
  ["triNeck", 985, 296, 1.6, "#a8ecff"],
  ["triL", 933, 138, 1.8, "#bff6ff"],
  ["triC", 985, 102, 2.4, "#ffffff"],
  ["triR", 1037, 138, 1.8, "#bff6ff"],
];

const EDGE_DEFS: [string, string][] = [
  ["crown", "eye"],
  ["crown", "moonA"],
  ["moonA", "moonB"],
  ["eye", "chin"],
  ["chin", "neck"],
  ["neck", "shL"],
  ["neck", "shR"],
  ["shL", "elL"],
  ["elL", "haL"],
  ["shR", "elR"],
  ["elR", "haR"],
  ["neck", "heart"],
  ["heart", "navel"],
  ["navel", "seat"],
  ["haL", "kneeL"],
  ["haR", "kneeR"],
  ["kneeL", "footL"],
  ["kneeR", "footR"],
  ["footL", "seat"],
  ["footR", "seat"],
  ["kneeL", "navel"],
  ["kneeR", "navel"],
  ["triBase", "triMid"],
  ["triMid", "triDam"],
  ["triDam", "triNeck"],
  ["triNeck", "triL"],
  ["triNeck", "triC"],
  ["triNeck", "triR"],
];

/* ------------------------------------------------------------------ */
/* Build                                                                */
/* ------------------------------------------------------------------ */

export type Mahadeva = {
  dust: THREE.BufferGeometry;
  beads: THREE.BufferGeometry;
  lines: THREE.BufferGeometry;
  stars: THREE.BufferGeometry;
  ringBeads: THREE.BufferGeometry;
  ringTicks: THREE.BufferGeometry;
  ringStars: THREE.BufferGeometry;
  ganga: THREE.CatmullRomCurve3;
  eye: THREE.Vector3;
  moon: THREE.Vector3;
  ringCenter: THREE.Vector3;
  ringRadius: number;
};

const C = (h: string) => new THREE.Color(h);

export function buildMahadeva(dustCount: number): Mahadeva {
  const r = rng(108);
  const cWhite = C("#ffffff");
  const cCyan = C("#7ff0ff");
  const cBlue = C("#5aa9ff");
  const cViolet = C("#9d6bff");
  const cLilac = C("#c9b8ff");
  const tmp = new THREE.Color();

  /** body colour by height: cool white at the crown → blue at the heart → violet at the seat */
  const bodyColor = (y: number, out: THREE.Color) => {
    const t = THREE.MathUtils.clamp((y - 140) / 880, 0, 1);
    if (t < 0.4) out.copy(cWhite).lerp(cCyan, t / 0.4 * 0.7);
    else out.copy(cCyan).lerp(cBlue, (t - 0.4) / 0.3).lerp(cViolet, THREE.MathUtils.smoothstep(t, 0.62, 1) * 0.85);
    return out;
  };

  /* ---- dust: sampled from the hidden mask ---- */
  const img = drawMask();
  const W = img.width;
  const H = img.height;
  const inside: number[] = [];
  const rim: number[] = [];
  const solid = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H && img.data[(y * W + x) * 4 + 3] > 120;
  const k = 4;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (!solid(x, y)) continue;
      inside.push(x, y);
      if (!solid(x - k, y) || !solid(x + k, y) || !solid(x, y - k) || !solid(x, y + k)) rim.push(x, y);
    }
  }

  const dust = new PointSet();
  const nRim = Math.floor(dustCount * 0.4);
  const nIn = dustCount - nRim;
  const place = (px: number, py: number, kind: "rim" | "in") => {
    const x = px / MS + (r() - 0.5) * 3;
    const y = py / MS + (r() - 0.5) * 3;
    bodyColor(y, tmp);
    const spark = r() < 0.07;
    if (spark) tmp.lerp(cWhite, 0.8);
    const thick = kind === "in" ? 1.9 : 0.5;
    const z = (r() - 0.5) * thick;
    const size = kind === "rim" ? 0.3 + r() * 0.26 : 0.22 + r() * 0.2;
    dust.add(wx(x), wy(y), z, tmp, spark ? size * 1.9 : size, igniteAt(x, y) + r() * 0.04, r());
  };
  for (let i = 0; i < nIn; i++) {
    const j = Math.floor(r() * (inside.length / 2)) * 2;
    place(inside[j], inside[j + 1], "in");
  }
  for (let i = 0; i < nRim; i++) {
    const j = Math.floor(r() * (rim.length / 2)) * 2;
    place(rim[j], rim[j + 1], "rim");
  }

  /* ---- skeleton: stars, hairlines and the beads of light along them ---- */
  const byId = new Map(STAR_DEFS.map((s) => [s[0], s]));
  const stars = new PointSet();
  for (const [, x, y, size, color] of STAR_DEFS) {
    stars.add(wx(x), wy(y), 0.3, C(color), size * 1.9, igniteAt(x, y), r());
  }
  const lines = new LineSet();
  const beads = new PointSet();
  for (const [ia, ib] of EDGE_DEFS) {
    let a = byId.get(ia)!;
    let b = byId.get(ib)!;
    if (igniteAt(a[1], a[2]) > igniteAt(b[1], b[2])) [a, b] = [b, a];
    const ta = igniteAt(a[1], a[2]);
    const tb = igniteAt(b[1], b[2]);
    const col = C(a[4]).lerp(C(b[4]), 0.5).lerp(cWhite, 0.25);
    lines.add([wx(a[1]), wy(a[2]), 0.3], [wx(b[1]), wy(b[2]), 0.3], col, ta, tb);
    const len = Math.hypot(b[1] - a[1], b[2] - a[2]);
    const n = Math.max(2, Math.round(len / 13));
    for (let i = 1; i < n; i++) {
      const f = i / n;
      const x = a[1] + (b[1] - a[1]) * f;
      const y = a[2] + (b[2] - a[2]) * f;
      beads.add(wx(x), wy(y), 0.3, col, 0.2 + r() * 0.08, ta + (tb - ta) * f, r());
    }
  }

  /* ---- chakra halo around the head ---- */
  const haloC: [number, number] = [512, 300];
  for (const [R, n, size, dim] of [
    [152, 150, 0.22, 1],
    [196, 110, 0.15, 0.7],
  ] as const) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const x = haloC[0] + Math.cos(a) * R;
      const y = haloC[1] + Math.sin(a) * R;
      tmp.copy(cCyan).lerp(cViolet, 0.5 + 0.5 * Math.sin(a * 2)).multiplyScalar(dim);
      beads.add(wx(x), wy(y), -0.9, tmp, size, igniteAt(x, y) * 0.8, r());
    }
  }

  /* ---- zodiac wheel ---- */
  const ringCenter = new THREE.Vector3(0, wy(590), -2.4);
  const ringR = 575 * SCALE;
  const ringBeads = new PointSet();
  const ringTicks = new LineSet();
  const ringStars = new PointSet();
  const swept = (a: number) => 0.02 + 0.44 * (Math.abs(((a + Math.PI * 2.5) % (Math.PI * 2)) - Math.PI) / Math.PI);
  for (let i = 0; i < 760; i++) {
    const a = (i / 760) * Math.PI * 2;
    tmp.copy(cCyan).lerp(cViolet, 0.5 + 0.5 * Math.sin(a * 3 + 1));
    ringBeads.add(Math.cos(a) * ringR, Math.sin(a) * ringR, 0, tmp, 0.17 + (i % 10 === 0 ? 0.08 : 0), swept(a), r());
  }
  for (let i = 0; i < 300; i++) {
    const a = (i / 300) * Math.PI * 2;
    const rr = ringR - 1.5;
    tmp.copy(cBlue).lerp(cLilac, 0.4).multiplyScalar(0.7);
    ringBeads.add(Math.cos(a) * rr, Math.sin(a) * rr, 0, tmp, 0.12, swept(a) + 0.02, r());
  }
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    const long = i % 6 === 0;
    const r0 = ringR + (long ? -2.4 : -1.1);
    const r1 = ringR + (long ? 2.4 : 1.1);
    tmp.copy(long ? cWhite : cCyan).lerp(cViolet, long ? 0 : 0.35);
    ringTicks.add([Math.cos(a) * r0, Math.sin(a) * r0, 0], [Math.cos(a) * r1, Math.sin(a) * r1, 0], tmp.clone(), swept(a), swept(a));
  }
  for (let i = 0; i < 12; i++) {
    const a = Math.PI / 2 + (i / 12) * Math.PI * 2 + Math.PI / 12;
    tmp.copy(i % 2 ? cCyan : cLilac).lerp(cWhite, 0.45);
    ringStars.add(Math.cos(a) * ringR, Math.sin(a) * ringR, 0, tmp, 3.0, swept(a) + 0.03, r());
  }

  /* ---- Ganga: falls from the crown, runs down the left side, pours into the galactic disc ---- */
  const gp: [number, number, number][] = [
    [490, 150, 0.2],
    [400, 100, 0.6],
    [282, 140, 0.4],
    [196, 290, 0.2],
    [136, 520, 0.0],
    [100, 760, -0.4],
    [92, 940, -1.2],
    [20, 1030, -2.6],
    [-150, 1050, -5],
    [-360, 1044, -9],
  ];
  const ganga = new THREE.CatmullRomCurve3(gp.map(([x, y, z]) => new THREE.Vector3(wx(x), wy(y), z)), false, "centripetal", 0.5);

  return {
    dust: dust.geometry(),
    beads: beads.geometry(),
    lines: lines.geometry(),
    stars: stars.geometry(),
    ringBeads: ringBeads.geometry(),
    ringTicks: ringTicks.geometry(),
    ringStars: ringStars.geometry(),
    ganga,
    eye: new THREE.Vector3(wx(EYE[0]), wy(EYE[1]), 0.4),
    moon: new THREE.Vector3(wx(612), wy(190), 0.3),
    ringCenter,
    ringRadius: ringR,
  };
}
