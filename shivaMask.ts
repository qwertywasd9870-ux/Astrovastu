/**
 * The hidden figure of Mahadeva.
 *
 * Nothing here is ever shown. `paintShiva` draws a white-on-transparent silhouette that mahadevaShape *samples*
 * to place its star dust, and `ornaments` lists the bright jewellery (rudraksha mala, kundala, armbands, the coiled
 * Vasuki, the tripundra) that is laid on top as beads and hairlines.
 *
 * Design space is 1100 × 1150, y pointing down, figure centred on x = 512, trishula on x = 985.
 * The pose is unchanged; the head (face, ears, topknot and wind-tossed jata) was redrawn to read unmistakably as Shiva.
 * iconography: jata topknot, wind-tossed locks, gap-lit face, snake collar, mudra hands, dhoti folds, a full trishula.
 */

type P = [number, number];
type Ctx = CanvasRenderingContext2D;
type Bez = [P, P, P, P];
export type MaskCanvasFactory = (w: number, h: number) => HTMLCanvasElement;

export const MASK_W = 1100;
export const MASK_H = 1150;
const CX = 512;
const TAU = Math.PI * 2;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/* ------------------------------------------------------------------ */
/* Curve toolkit                                                        */
/* ------------------------------------------------------------------ */

const bez = ([a, b, c, d]: Bez, t: number): P => {
  const u = 1 - t;
  const k0 = u * u * u;
  const k1 = 3 * u * u * t;
  const k2 = 3 * u * t * t;
  const k3 = t * t * t;
  return [k0 * a[0] + k1 * b[0] + k2 * c[0] + k3 * d[0], k0 * a[1] + k1 * b[1] + k2 * c[1] + k3 * d[1]];
};

/** quadratic → cubic */
const q2c = (a: P, q: P, b: P): Bez => [
  a,
  [a[0] + ((q[0] - a[0]) * 2) / 3, a[1] + ((q[1] - a[1]) * 2) / 3],
  [b[0] + ((q[0] - b[0]) * 2) / 3, b[1] + ((q[1] - b[1]) * 2) / 3],
  b,
];

function pathPts(B: Bez, step = 2): { p: P; t: number }[] {
  let len = 0;
  let prev = B[0];
  for (let i = 1; i <= 24; i++) {
    const p = bez(B, i / 24);
    len += Math.hypot(p[0] - prev[0], p[1] - prev[1]);
    prev = p;
  }
  const n = Math.max(6, Math.ceil(len / step));
  return Array.from({ length: n + 1 }, (_, i) => ({ p: bez(B, i / n), t: i / n }));
}

const tangent = (B: Bez, t: number): P => {
  const a = bez(B, Math.max(0, t - 0.01));
  const b = bez(B, Math.min(1, t + 0.01));
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
};

const tap = (w0: number, w1: number, bulge = 0) => (t: number) => lerp(w0, w1, t) + bulge * Math.sin(Math.PI * t);

type SweepOpts = { pad?: number; t0?: number; t1?: number; erase?: boolean };

/** a brush stroke whose width follows `w(t)`: the workhorse for locks, limbs, prongs and cloth */
function sweep(g: Ctx, B: Bez, w: (t: number) => number, o: SweepOpts = {}) {
  const { pad = 0, t0 = 0, t1 = 1, erase = false } = o;
  g.save();
  g.globalCompositeOperation = erase ? "destination-out" : "source-over";
  for (const { p, t } of pathPts(B, 1.6)) {
    if (t < t0 || t > t1) continue;
    g.beginPath();
    g.arc(p[0], p[1], Math.max(0.5, w(t) / 2 + pad), 0, TAU);
    g.fill();
  }
  g.restore();
}

function ell(g: Ctx, x: number, y: number, rx: number, ry: number, rot = 0, erase = false) {
  g.save();
  g.globalCompositeOperation = erase ? "destination-out" : "source-over";
  g.beginPath();
  g.ellipse(x, y, rx, ry, rot, 0, TAU);
  g.fill();
  g.restore();
}

/** carve a thin gap (the "light" between forms, as in a cut-paper silhouette) */
function cut(g: Ctx, B: Bez, w: number) {
  sweep(g, B, () => w, { erase: true });
}

/* ------------------------------------------------------------------ */
/* Anatomy (shared by the mask and the ornaments so they always line up) */
/* ------------------------------------------------------------------ */

const upperArm = (m: number): Bez => q2c([CX + m * 164, 500], [CX + m * 252, 565], [CX + m * 250, 662]);
const foreArm = (m: number): Bez => [
  [CX + m * 250, 662],
  [CX + m * 262, 730],
  [CX + m * 292, 770],
  [CX + m * 288, 808],
];
const upperW = tap(72, 56, 16);
const foreW = (t: number) => lerp(60, 38, t) + 9 * Math.sin(Math.PI * Math.min(1, t * 1.35));

/* ---- head: jata, face and ears (shared by the mask and the ornaments so they always line up) ---- */

/** a tapering brush stroke that runs through a list of points on a smooth (Catmull-Rom) spline */
type Lock = { pts: P[]; w0: number; w1: number };
const lock = (w0: number, w1: number, ...pts: P[]): Lock => ({ pts, w0, w1 });
const lockW = (L: Lock) => (t: number) => L.w1 + (L.w0 - L.w1) * Math.pow(1 - t, 0.85) * (1 + 0.16 * Math.sin(Math.PI * Math.min(1, t * 1.6)));

function spline(pts: P[], per = 40): { p: P; t: number }[] {
  const n = pts.length - 1;
  const out: { p: P; t: number }[] = [];
  for (let i = 0; i < n; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(n, i + 2)];
    for (let k = 0; k < per; k++) {
      const u = k / per;
      const u2 = u * u;
      const u3 = u2 * u;
      const f = (a: number, b: number, c: number, d: number) =>
        0.5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u2 + (-a + 3 * b - 3 * c + d) * u3);
      out.push({ p: [f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])], t: (i + u) / n });
    }
  }
  out.push({ p: pts[n], t: 1 });
  return out;
}

/** a path running alongside a lock, `off` being a fraction of its local width (sign: which edge) */
function lockEdge(L: Lock, t0: number, t1: number, off: number, per = 16): P[] {
  const s = spline(L.pts, per);
  const w = lockW(L);
  const out: P[] = [];
  for (let i = 0; i < s.length; i++) {
    const { p, t } = s[i];
    if (t < t0 || t > t1) continue;
    const a = s[Math.max(0, i - 1)].p;
    const b = s[Math.min(s.length - 1, i + 1)].p;
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const k = off * w(t);
    out.push([p[0] - ((b[1] - a[1]) / l) * k, p[1] + ((b[0] - a[0]) / l) * k]);
  }
  return out;
}

/** the upper edge of a lock, whichever way it flows */
const topEdge = (L: Lock) => (L.pts[L.pts.length - 1][0] > L.pts[0][0] ? -0.3 : 0.3);

function ribbon(g: Ctx, L: Lock, erase = false) {
  const w = lockW(L);
  g.save();
  g.globalCompositeOperation = erase ? "destination-out" : "source-over";
  for (const { p, t } of spline(L.pts, 44)) {
    g.beginPath();
    g.arc(p[0], p[1], Math.max(0.6, w(t) / 2), 0, TAU);
    g.fill();
  }
  g.restore();
}

/** thin gap running down the middle of a lock: reads as two matted strands twisted together */
function strandGap(g: Ctx, L: Lock, t0: number, t1: number, off: number, width: number) {
  g.save();
  g.globalCompositeOperation = "destination-out";
  for (const [x, y] of lockEdge(L, t0, t1, off, 30)) {
    g.beginPath();
    g.arc(x, y, width / 2, 0, TAU);
    g.fill();
  }
  g.restore();
}

/** the long jata, tossed by a wind that blows towards the trishula */
const HAIR_R: Lock[] = [
  lock(40, 2, [540, 216], [604, 180], [668, 184], [726, 220], [784, 222], [838, 194], [878, 202]),
  lock(46, 2, [552, 250], [618, 234], [680, 258], [738, 298], [798, 298], [848, 270], [880, 276]),
  lock(46, 2, [570, 286], [630, 290], [688, 324], [736, 368], [794, 382], [838, 364], [860, 336]),
  lock(42, 2, [576, 322], [624, 340], [668, 382], [710, 432], [766, 454], [810, 436], [828, 406]),
  lock(38, 2, [566, 352], [606, 384], [642, 432], [680, 488], [732, 520], [776, 510], [792, 480]),
];
/** loose wisps that feather the ends of the heavy locks */
const WISPS: Lock[] = [
  lock(16, 1, [610, 204], [662, 150], [722, 134], [774, 148], [816, 136]),
  lock(14, 1, [640, 236], [700, 224], [752, 248], [802, 244], [842, 222]),
  lock(12, 1, [700, 308], [752, 332], [806, 334], [848, 318]),
  lock(12, 1, [664, 418], [706, 452], [754, 470], [798, 462]),
  lock(18, 1, [484, 200], [440, 168], [394, 160], [352, 176], [322, 206], [310, 246]),
];
/** towards the Ganga side: shorter, falling and swaying over the shoulder */
const HAIR_L: Lock[] = [
  lock(36, 2, [480, 222], [428, 206], [378, 224], [340, 262], [316, 306], [312, 352], [290, 390]),
  lock(40, 2, [466, 262], [416, 270], [376, 306], [352, 352], [350, 402], [330, 446]),
  lock(38, 2, [456, 300], [414, 326], [392, 372], [392, 420], [372, 462], [344, 488]),
];
const MAIN_LOCKS = [...HAIR_R, ...HAIR_L];

/** the jatamukuta: strands wound up into a topknot */
const BUN: Lock[] = [
  lock(34, 16, [462, 200], [452, 160], [470, 120], [500, 94]),
  lock(34, 16, [562, 200], [572, 160], [554, 120], [524, 94]),
  lock(30, 14, [490, 204], [480, 166], [494, 128], [510, 98]),
  lock(30, 14, [534, 204], [544, 166], [530, 128], [514, 98]),
];
/** (y, half-width) of each twist of the knot */
const BUN_BANDS: [number, number][] = [
  [114, 27],
  [139, 38],
  [164, 46],
  [189, 52],
];
const bunTwist = (y: number, hw: number): Bez => [
  [CX - hw, y + 11],
  [CX - hw / 3, y + 16],
  [CX + hw / 3, y + 3],
  [CX + hw, y - 12],
];

/**
 * the face: a full, serene oval (broad brow, soft cheeks, rounded chin), then every feature as a gentle line.
 * Proportions follow the classical Shiva portrait: long lotus-petal lids resting closed, thin sweeping brows,
 * a straight, delicate nose, a faint smile on full lips, and long-lobed ears with kundalas.
 */
const CHIN = { x: 21, y: 399 };
const hairline = (m: number): Bez => [[CX, 214], [CX + m * 30, 205], [CX + m * 58, 222], [CX + m * 61, 258]];
const jaw = (m: number): Bez => [[CX + m * 61, 258], [CX + m * 75, 306], [CX + m * 66, 362], [CX + m * CHIN.x, CHIN.y]];
/** long, softly arched brows that sweep out towards the temples: an upper and a lower edge */
const brow = (m: number): Bez => [[CX + m * 8, 291], [CX + m * 24, 273], [CX + m * 47, 267], [CX + m * 63, 282]];
const browLow = (m: number): Bez => [[CX + m * 10, 293], [CX + m * 25, 279], [CX + m * 46, 274], [CX + m * 60, 285]];
/** closed, downcast lotus-petal eyes: lid, fold, and the kohl wing */
const eyelid = (m: number): Bez => q2c([CX + m * 12, 301], [CX + m * 34, 316], [CX + m * 58, 297]);
const eyeCrease = (m: number): Bez => [[CX + m * 16, 295], [CX + m * 30, 288], [CX + m * 46, 287], [CX + m * 59, 293]];
const kohl = (m: number): Bez => [[CX + m * 57, 297], [CX + m * 60, 296], [CX + m * 63, 293], [CX + m * 66, 289]];
const noseBridge = (m: number): Bez => [[CX + m * 8, 304], [CX + m * 9, 318], [CX + m * 11, 328], [CX + m * 14, 334]];
const noseWing = (m: number): Bez => [[CX + m * 12, 333], [CX + m * 20, 335], [CX + m * 23, 343], [CX + m * 17, 348]];
const noseBase = (m: number): Bez => [[CX + m * 16, 336], [CX + m * 17, 345], [CX + m * 7, 349], [CX, 345]];
const philtrum = (m: number): Bez => [[CX + m * 3, 353], [CX + m * 4, 357], [CX + m * 4, 360], [CX + m * 4, 362]];
const moustache = (m: number): Bez => [[CX + m * 3, 354], [CX + m * 14, 351], [CX + m * 26, 353], [CX + m * 33, 363]];
const smileLine = (m: number): Bez => [[CX + m * 25, 342], [CX + m * 32, 351], [CX + m * 34, 360], [CX + m * 29, 369]];
/** the cupid's bow of the upper lip */
const upperLip = (m: number): Bez => [[CX + m * 21, 366], [CX + m * 12, 360], [CX + m * 6, 358], [CX, 362]];
/** the mouth line, its corners lifted in a faint, serene smile */
const lips: Bez = [[CX - 21, 365], [CX - 10, 369], [CX + 10, 369], [CX + 21, 365]];
const lowerLip: Bez = [[CX - 15, 374], [CX - 7, 383], [CX + 7, 383], [CX + 15, 374]];
const chinCrease: Bez = [[CX - 9, 390], [CX - 4, 393], [CX + 4, 393], [CX + 9, 390]];
const earRim = (m: number): Bez => [[CX + m * 66, 290], [CX + m * 89, 286], [CX + m * 91, 332], [CX + m * 73, 354]];
const KUNDALA = { dx: 76, y: 369 };

/** the crescent moon cradled in the jata, left of the topknot: outer disc minus inner disc */
const MOON2 = { o: [440, 150] as P, R: 30, i: [451, 140] as P, r: 25 };
/** the rudraksha band that binds the root of the topknot */
const BAND: Bez = [[CX - 54, 203], [CX - 30, 184], [CX + 30, 184], [CX + 54, 203]];
/** the face as it is sampled for shading (design px) */
export const FACE_BOX = { x: 428, y: 196, w: 168, h: 216 };

function crescentEdges(): { outer: P[]; inner: P[] } {
  const { o, R, i, r } = MOON2;
  const d = Math.atan2(i[1] - o[1], i[0] - o[0]);
  const outer: P[] = [];
  const inner: P[] = [];
  for (let k = 0; k <= 90; k++) {
    const a = d + (k / 90) * TAU;
    const p: P = [o[0] + Math.cos(a) * R, o[1] + Math.sin(a) * R];
    if (Math.hypot(p[0] - i[0], p[1] - i[1]) > r) outer.push(p);
  }
  const b = Math.atan2(o[1] - i[1], o[0] - i[0]);
  for (let k = -60; k <= 60; k++) {
    const a = b + (k / 60) * Math.PI;
    const p: P = [i[0] + Math.cos(a) * r, i[1] + Math.sin(a) * r];
    if (Math.hypot(p[0] - o[0], p[1] - o[1]) < R) inner.push(p);
  }
  return { outer, inner };
}

/** the hem of the dhoti and tiger-skin, streaming out along the ground */
const HEM: [P, P, P, P, number, number][] = [
  [[300, 960], [420, 1040], [604, 990], [806, 1016], 40, 2],
  [[430, 996], [560, 1060], [724, 1024], [904, 1050], 28, 1],
  [[258, 984], [204, 1036], [144, 1020], [88, 1048], 30, 1],
  [[640, 996], [720, 1044], [820, 1032], [884, 1008], 22, 1],
];

/** gaps that read as folds of cloth across the lap, and the waistband */
const FOLDS: [P, P, P, P, number][] = [
  [[286, 902], [410, 944], [566, 934], [746, 884], 9],
  [[374, 962], [478, 992], [606, 978], [708, 950], 8],
  [[512, 772], [500, 822], [480, 852], [458, 904], 8],
  [[562, 776], [562, 822], [602, 852], [624, 888], 8],
  [[436, 790], [420, 830], [392, 860], [372, 898], 7],
  [[404, 742], [470, 776], [548, 776], [622, 742], 9], // waistband
];

/* ------------------------------------------------------------------ */
/* The mask                                                             */
/* ------------------------------------------------------------------ */

function hand(g: Ctx, m: number, pad: number, erase: boolean) {
  const px = CX + m * 288;
  const py = 828;
  ell(g, px, py, 30 + pad, 32 + pad, m * 0.15, erase);
  // four fingers curling down over the knee, then the thumb meeting the index in chin mudra
  const fingers: [dx: number, len: number, w: number, curl: number][] = [
    [-18, 62, 17, -8],
    [-4, 70, 16, 4],
    [10, 66, 15, 8],
    [22, 56, 13, 10],
  ];
  for (const [dx, len, w, curl] of fingers) {
    const bx = px + m * dx;
    const by = py + 20;
    const tx = bx + m * curl;
    sweep(
      g,
      [
        [bx, by],
        [bx + m * 2, by + len * 0.45],
        [tx - m * 4, by + len * 0.7],
        [tx, by + len],
      ],
      tap(w, 6),
      { pad, erase },
    );
  }
  sweep(
    g,
    [
      [px - m * 24, py + 4],
      [px - m * 38, py + 24],
      [px - m * 34, py + 48],
      [px - m * 22, py + 62],
    ],
    tap(17, 8),
    { pad, erase },
  );
}

function paintHair(g: Ctx) {
  ell(g, 512, 240, 74, 82); // the skull under the hair
  ell(g, 512, 192, 54, 30); // the gathered root of the knot
  for (const L of [...HAIR_L, ...HAIR_R, ...WISPS]) ribbon(g, L);
  ell(g, 512, 148, 44, 48);
  for (const L of BUN) ribbon(g, L);
  ell(g, 512, 106, 27, 28); // the crown of the knot
  ell(g, 512, 88, 14, 12);
  ell(g, 512, 80, 5, 7);
}

function facePath(g: Ctx) {
  g.beginPath();
  g.moveTo(CX, 214);
  for (const m of [1, -1]) {
    const h = hairline(m);
    const j = jaw(m);
    if (m === 1) {
      g.bezierCurveTo(h[1][0], h[1][1], h[2][0], h[2][1], h[3][0], h[3][1]);
      g.bezierCurveTo(j[1][0], j[1][1], j[2][0], j[2][1], j[3][0], j[3][1]);
      g.quadraticCurveTo(CX, CHIN.y + 6, CX - CHIN.x, CHIN.y);
    } else {
      g.bezierCurveTo(j[2][0], j[2][1], j[1][0], j[1][1], j[0][0], j[0][1]);
      g.bezierCurveTo(h[2][0], h[2][1], h[1][0], h[1][1], h[0][0], h[0][1]);
    }
  }
  g.closePath();
}

function paintFace(g: Ctx) {
  // long, heavy-lobed ears
  for (const m of [-1, 1]) ell(g, CX + m * 77, 326, 12, 35, m * -0.14);
  facePath(g);
  g.fill();
  g.fillRect(476, 360, 72, 92); // the neck
}

/** the light between forms: knot twists, hairline, brow, lids, nose, lips, ears and the strands of the locks */
function carveHead(g: Ctx) {
  for (const [y, hw] of BUN_BANDS) cut(g, bunTwist(y, hw), 5.5);
  for (const L of MAIN_LOCKS) strandGap(g, L, 0.16, 0.6, 0.24, 4);

  for (const m of [-1, 1]) {
    // fine hairlines only: the face is modelled by light and shade (see paintFaceTone), not by hollows
    cut(g, hairline(m), 4);
    cut(g, jaw(m), 3.5);
    cut(g, brow(m), 3.5);
    cut(g, eyelid(m), 4);
    cut(g, eyeCrease(m), 1.5);
    cut(g, kohl(m), 2.5);
    cut(g, noseBridge(m), 2);
    cut(g, noseWing(m), 2);
    cut(g, noseBase(m), 2.5);
    cut(g, moustache(m), 3);
    cut(g, smileLine(m), 2);
    cut(g, upperLip(m), 2.5);
    cut(g, earRim(m), 3.5);
    // kundala: a hoop hanging from the lobe, haloed by a gap
    const ex = CX + m * KUNDALA.dx;
    ell(g, ex, KUNDALA.y, 21, 23, 0, true);
    g.save();
    g.lineWidth = 7;
    g.beginPath();
    g.ellipse(ex, KUNDALA.y, 12, 14, 0, 0, TAU);
    g.stroke();
    g.restore();
  }
  cut(g, lips, 3);
  cut(g, lowerLip, 2.5);
  cut(g, chinCrease, 2);
}

export function paintShiva(g: Ctx, mk: MaskCanvasFactory) {
  g.fillStyle = "#fff";
  g.strokeStyle = "#fff";
  g.lineCap = "round";
  g.lineJoin = "round";

  /* ---- torso: broad shoulders, deep chest, tapering to the waist ---- */
  g.beginPath();
  g.moveTo(348, 478);
  g.quadraticCurveTo(512, 414, 676, 478);
  g.bezierCurveTo(694, 566, 646, 656, 626, 750);
  g.lineTo(398, 750);
  g.bezierCurveTo(378, 656, 330, 566, 348, 478);
  g.fill();
  for (const m of [-1, 1]) ell(g, CX + m * 162, 506, 50, 48, 0); // deltoids
  ell(g, 512, 452, 118, 30); // trapezius sloping into the neck
  g.fillRect(480, 350, 64, 100); // neck

  /* ---- the lotus seat ---- */
  ell(g, 512, 896, 392, 112);
  ell(g, 160, 884, 88, 84);
  ell(g, 864, 884, 88, 84);
  ell(g, 512, 972, 252, 52);
  g.fillRect(398, 730, 228, 120);
  for (const [a, b, c, d, w0, w1] of HEM) sweep(g, [a, b, c, d], tap(w0, w1));
  for (const [a, b, c, d, w] of FOLDS) cut(g, [a, b, c, d], w);

  /* ---- arms: biceps, forearms, bracelets, then the hands in mudra ---- */
  for (const m of [-1, 1]) {
    const U = upperArm(m);
    const F = foreArm(m);
    sweep(g, U, upperW, { erase: true, pad: 6, t0: 0.34 });
    sweep(g, U, upperW);
    sweep(g, F, foreW, { erase: true, pad: 6, t0: 0.08 });
    sweep(g, F, foreW);
    // flame-like flares of the armband (bajuband)
    const t = 0.46;
    const c = bez(U, t);
    const T = tangent(U, t);
    const w = upperW(t);
    const perp: P = [-T[1], T[0]];
    const sgn = perp[0] * m >= 0 ? 1 : -1;
    for (const k of [-0.5, 0, 0.5]) {
      const ang = Math.atan2(perp[1] * sgn, perp[0] * sgn) + k;
      const sx = c[0] + Math.cos(ang) * (w / 2 - 6);
      const sy = c[1] + Math.sin(ang) * (w / 2 - 6);
      sweep(
        g,
        [
          [sx, sy],
          [sx + Math.cos(ang) * 10, sy + Math.sin(ang) * 10],
          [sx + Math.cos(ang + 0.3) * 20, sy + Math.sin(ang + 0.3) * 20],
          [sx + Math.cos(ang + 0.2) * 30, sy + Math.sin(ang + 0.2) * 30],
        ],
        tap(11, 1),
      );
    }
    // thick bracelets
    for (const bt of [0.82, 0.9, 0.98]) {
      const bp = bez(F, bt);
      ell(g, bp[0], bp[1], foreW(bt) / 2 + 5, 6.5, 0.12 * m);
    }
  }
  for (const m of [-1, 1]) {
    hand(g, m, 7, true);
    hand(g, m, 0, false);
  }

  /* ---- head: jata and topknot first, then the face laid over them ---- */
  paintHair(g);
  paintFace(g);

  /* ---- Vasuki: two coils round the neck and a hooded head ---- */
  g.lineWidth = 15;
  for (const [y, rx, ry, w] of [
    [424, 62, 17, 15],
    [446, 58, 15, 14],
  ] as const) {
    g.save();
    g.globalCompositeOperation = "destination-out";
    g.lineWidth = w + 10;
    g.beginPath();
    g.ellipse(512, y, rx, ry, 0, 0, TAU);
    g.stroke();
    g.restore();
    g.lineWidth = w;
    g.beginPath();
    g.ellipse(512, y, rx, ry, 0, 0, TAU);
    g.stroke();
  }
  // the hood, raised at the left shoulder
  ell(g, 428, 408, 25, 36, 0.28, true);
  sweep(g, [[470, 436], [446, 440], [430, 426], [430, 394]], tap(16, 22));
  ell(g, 430, 388, 19, 27, 0.2);
  ell(g, 436, 365, 9, 11, 0.2);

  carveHead(g);

  /* ---- crescent moon on the jata, with a thin halo of light cut around it so it stays legible against the hair ---- */
  const crescent = (grow: number, erase: boolean) => {
    const mc = mk(140, 140);
    const mg = mc.getContext("2d")!;
    mg.fillStyle = "#fff";
    mg.beginPath();
    mg.arc(60, 70, 46 + grow, 0, TAU);
    mg.fill();
    mg.globalCompositeOperation = "destination-out";
    mg.beginPath();
    mg.arc(78 + grow * 0.4, 58 - grow * 0.3, 40 - grow, 0, TAU);
    mg.fill();
    g.save();
    g.globalCompositeOperation = erase ? "destination-out" : "source-over";
    g.drawImage(mc, 566, 118);
    g.restore();
  };
  crescent(6, true);
  crescent(0, false);

  // a second, smaller crescent nestled in the jata, to the left of the topknot
  const moon2 = (grow: number, erase: boolean) => {
    const { o, R, i, r } = MOON2;
    const mc = mk(120, 120);
    const mg = mc.getContext("2d")!;
    mg.fillStyle = "#fff";
    mg.beginPath();
    mg.arc(60, 60, R + grow, 0, TAU);
    mg.fill();
    mg.globalCompositeOperation = "destination-out";
    mg.beginPath();
    mg.arc(60 + (i[0] - o[0]), 60 + (i[1] - o[1]), r - grow, 0, TAU);
    mg.fill();
    g.save();
    g.globalCompositeOperation = erase ? "destination-out" : "source-over";
    g.drawImage(mc, o[0] - 60, o[1] - 60);
    g.restore();
  };
  moon2(6, true);
  moon2(0, false);

  /* ---- trishula, damaru and the flowing cloth tied below the blades ---- */
  const X = 985;
  sweep(g, [[X, 296], [X, 540], [X, 800], [X, 1042]], () => 13);
  ell(g, X, 1016, 10, 16);
  // central blade
  g.beginPath();
  g.moveTo(X, 88);
  g.quadraticCurveTo(X + 20, 138, X + 12, 200);
  g.lineTo(X + 6, 284);
  g.lineTo(X - 6, 284);
  g.lineTo(X - 12, 200);
  g.quadraticCurveTo(X - 20, 138, X, 88);
  g.fill();
  // curved side prongs
  for (const s of [-1, 1]) {
    sweep(g, [[X, 284], [X + s * 74, 286], [X + s * 76, 206], [X + s * 52, 128]], tap(16, 3, 3));
  }
  ell(g, X, 288, 25, 11);
  ell(g, X, 308, 14, 13);
  // ribbons
  sweep(g, [[X, 312], [X - 46, 360], [X + 52, 392], [X + 22, 470]], tap(16, 2, 3));
  sweep(g, [[X, 312], [X + 54, 346], [X - 44, 404], [X - 40, 486]], tap(15, 2, 3));
  // damaru
  g.beginPath();
  g.moveTo(X - 34, 404);
  g.lineTo(X + 34, 404);
  g.lineTo(X + 11, 440);
  g.lineTo(X + 34, 476);
  g.lineTo(X - 34, 476);
  g.lineTo(X - 11, 440);
  g.closePath();
  g.fill();
  ell(g, X, 403, 35, 6);
  ell(g, X, 477, 35, 6);
  sweep(g, [[X + 18, 440], [X + 56, 450], [X + 72, 480], [X + 64, 506]], tap(5, 4));
  ell(g, X + 64, 512, 10, 10);
}

/* ------------------------------------------------------------------ */
/* Ornaments: bright jewellery laid over the dark body                  */
/* ------------------------------------------------------------------ */

export type Ornaments = {
  beads: { x: number; y: number; size: number; color: string }[];
  lines: { pts: P[]; color: string }[];
};

export function ornaments(): Ornaments {
  const beads: Ornaments["beads"] = [];
  const lines: Ornaments["lines"] = [];

  const along = (B: Bez, gap: number, size: number, color: string, t0 = 0, t1 = 1) => {
    let acc = gap * 0.5;
    let prev: P | null = null;
    for (const { p, t } of pathPts(B, 1)) {
      if (t < t0 || t > t1) {
        prev = null;
        continue;
      }
      if (prev) acc += Math.hypot(p[0] - prev[0], p[1] - prev[1]);
      prev = p;
      if (acc >= gap) {
        acc = 0;
        beads.push({ x: p[0], y: p[1], size, color });
      }
    }
  };
  const poly = (B: Bez, n: number, color: string, t0 = 0, t1 = 1) => {
    const pts: P[] = [];
    for (let i = 0; i <= n; i++) pts.push(bez(B, lerp(t0, t1, i / n)));
    lines.push({ pts, color });
  };
  const ringOf = (cx: number, cy: number, rx: number, ry: number, n: number, size: number, color: string) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU;
      beads.push({ x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry, size, color });
    }
  };

  // the third eye: a tall, upright almond of fire with a glowing pupil and a crown of flame-like rays
  poly(q2c([CX, 231], [CX + 12, 252], [CX, 275]), 12, "#ffcf8a");
  poly(q2c([CX, 231], [CX - 12, 252], [CX, 275]), 12, "#ffcf8a");
  poly(q2c([CX, 238], [CX + 6, 253], [CX, 268]), 10, "#ffefd2");
  poly(q2c([CX, 238], [CX - 6, 253], [CX, 268]), 10, "#ffefd2");
  beads.push({ x: CX, y: 253, size: 0.5, color: "#ff9d55" }, { x: CX, y: 253, size: 0.26, color: "#fff4dc" });
  for (const y of [240, 247, 259, 266]) beads.push({ x: CX, y, size: 0.18, color: "#ffcf8a" });
  for (const [dx, dy, len] of [[0, -1, 11], [-0.6, -0.8, 8], [0.6, -0.8, 8], [-0.95, -0.3, 5], [0.95, -0.3, 5]] as const) {
    lines.push({ pts: [[CX + dx * 5, 229 + dy * 2], [CX + dx * (5 + len), 229 + dy * (2 + len)]], color: "#ffd9a0" });
  }
  // tripundra: three ash lines, drawn as long, tapering arcs that follow the curve of the brow
  for (const [y, hw] of [
    [237, 50],
    [248, 52],
    [259, 50],
  ] as const) {
    for (const m of [-1, 1]) {
      const B: Bez = [[CX + m * 21, y + 3], [CX + m * 32, y + 6], [CX + m * 44, y + 4], [CX + m * hw, y - 6]];
      poly(B, 12, "#e2f6ff");
      along(B, 6, 0.15, "#ffffff", 0.08, 0.92);
    }
  }

  // the face, drawn in light: calm brows, closed meditating eyes, a straight nose, a faint smile
  for (const m of [-1, 1]) {
    poly(brow(m), 14, "#cfeeff");
    poly(browLow(m), 14, "#7fb8dc");
    along(brow(m), 7, 0.15, "#eefaff", 0.1, 0.9);
    // lids resting closed: one soft, lit line with a few long lashes, and a faint fold above
    poly(eyelid(m), 14, "#f0fbff");
    along(eyelid(m), 5, 0.17, "#ffffff", 0.06, 0.94);
    poly(eyeCrease(m), 12, "#5f9fc9");
    poly(kohl(m), 6, "#ffffff");
    for (let k = 1; k <= 7; k++) {
      const t = k / 8;
      const c = bez(eyelid(m), t);
      lines.push({ pts: [c, [c[0] + m * 0.6, c[1] + 4.2]], color: "#cfeeff" });
    }
    poly(noseBridge(m), 8, "#6aa6cf");
    poly(noseWing(m), 10, "#a8dcf2");
    poly(noseBase(m), 8, "#8fcfe8");
    beads.push({ x: CX + m * 10, y: 346, size: 0.12, color: "#3b6f99" });
    poly(philtrum(m), 5, "#6fb0d6");
    poly(moustache(m), 8, "#6fb0d6");
    poly(smileLine(m), 10, "#2f5f88");
    poly(upperLip(m), 8, "#ffd9d4");
    poly(jaw(m), 14, "#4f86b0");
    poly(hairline(m), 10, "#4f86b0");
    poly(earRim(m), 8, "#7fc4e6");
  }
  // lips: rose-gold, so the mouth reads as a mouth and not as a pair of white bars
  poly(lips, 12, "#ffc9c4");
  along(lips, 4, 0.24, "#ffe0da", 0.06, 0.94);
  poly(lowerLip, 10, "#ffb9b6");
  along(lowerLip, 4, 0.22, "#ffc6c0", 0.12, 0.88);
  for (const m of [-1, 1]) along(upperLip(m), 4, 0.2, "#ffd0ca", 0.1, 0.9);
  // a soft line of light down the bridge of the nose, and a bright tip
  along([[CX, 308], [CX, 322], [CX, 334], [CX, 342]], 6, 0.17, "#d4f2ff");
  beads.push({ x: CX, y: 343, size: 0.3, color: "#ffffff" });
  poly(chinCrease, 5, "#6fb0d6");

  // the crescent moon in the jata: both of its edges lit, and a trail of tiny stars in its hollow
  const cr = crescentEdges();
  lines.push({ pts: cr.outer, color: "#efe8ff" }, { pts: cr.inner, color: "#d9ccff" });
  for (let i = 0; i < cr.outer.length; i += 3) beads.push({ x: cr.outer[i][0], y: cr.outer[i][1], size: 0.24, color: "#ffffff" });
  beads.push({ x: 466, y: 126, size: 0.32, color: "#ffffff" }, { x: 458, y: 154, size: 0.2, color: "#d9ccff" });

  // rudraksha beads strung round the root of the topknot, with a central bead
  along(BAND, 9, 0.46, "#ffe9c2");
  beads.push({ x: CX, y: 188, size: 0.7, color: "#fff4dc" });

  // the coiled topknot, and rim-light running along the upper edge of the locks
  for (const [y, hw] of BUN_BANDS) poly(bunTwist(y, hw), 10, "#9fe6ff");
  for (const L of [...MAIN_LOCKS, ...WISPS]) {
    const e = lockEdge(L, 0.12, 0.96, topEdge(L), 6);
    if (e.length > 3) lines.push({ pts: e, color: L.w0 > 20 ? "#9fe6ff" : "#c9f3ff" });
  }

  // kundala
  for (const m of [-1, 1]) ringOf(CX + m * KUNDALA.dx, KUNDALA.y, 12, 14, 14, 0.34, "#e8fbff");

  // Vasuki: the bright belly of each coil, and his eyes
  for (const [y, rx, ry, color] of [
    [424, 62, 17, "#ffffff"],
    [446, 58, 15, "#a8ecff"],
  ] as const) {
    const pts: P[] = [];
    for (let i = 0; i <= 18; i++) {
      const a = lerp(0.06, 0.94, i / 18) * Math.PI;
      pts.push([CX + Math.cos(a) * rx, y + Math.sin(a) * ry]);
    }
    lines.push({ pts, color });
  }
  beads.push({ x: 424, y: 384, size: 0.3, color: "#ffffff" }, { x: 438, y: 384, size: 0.3, color: "#ffffff" });

  // rudraksha mala: four nested strands with a great bead at the heart
  for (const [depth, hw, y0, size] of [
    [506, 52, 452, 0.4],
    [550, 62, 456, 0.42],
    [596, 72, 460, 0.44],
    [642, 84, 464, 0.46],
  ] as const) {
    along(q2c([CX - hw, y0], [CX, 2 * depth - y0], [CX + hw, y0]), 14, size, "#ffffff");
  }
  beads.push({ x: CX, y: 651, size: 0.95, color: "#ffffff" }, { x: CX, y: 651, size: 0.5, color: "#7ff0ff" });

  // armbands and bracelets
  for (const m of [-1, 1]) {
    const U = upperArm(m);
    const F = foreArm(m);
    const T = tangent(U, 0.46);
    const c = bez(U, 0.46);
    const w = upperW(0.46);
    for (let i = -3; i <= 3; i++) {
      const f = (i / 3) * (w / 2 - 6);
      beads.push({ x: c[0] - T[1] * f, y: c[1] + T[0] * f, size: 0.32, color: "#e8fbff" });
    }
    for (const bt of [0.82, 0.9, 0.98]) {
      const bp = bez(F, bt);
      const hw = foreW(bt) / 2 + 3;
      for (let i = -2; i <= 2; i++) beads.push({ x: bp[0] + (i / 2) * hw, y: bp[1] + Math.abs(i) * 0.6, size: 0.26, color: "#c9b8ff" });
    }
  }

  // the trishula: a bright rim on the blades, a bead on the shaft, the damaru's heads
  const X = 985;
  poly([[X, 94], [X + 6, 140], [X + 8, 200], [X + 4, 280]], 8, "#ffffff");
  for (const s of [-1, 1]) poly([[X, 284], [X + s * 74, 286], [X + s * 76, 206], [X + s * 52, 128]], 12, "#bff6ff");
  for (const y of [330, 372]) beads.push({ x: X, y, size: 0.34, color: "#e8fbff" });
  ringOf(X, 440, 0, 0, 1, 0.5, "#e8fbff");
  beads.push({ x: X, y: 404, size: 0.32, color: "#ffffff" }, { x: X, y: 477, size: 0.32, color: "#ffffff" });

  return { beads, lines };
}


/* ------------------------------------------------------------------ */
/* Face tone map                                                        */
/* ------------------------------------------------------------------ */

/**
 * A grey-scale relief of the face (bright where light would catch: brow, nose bridge, cheekbones, lips, chin;
 * dark in the hollows: lids, nostrils, under the nose, under the lip). Nothing here is shown either: the star dust
 * of the face is sampled *in proportion to* this map, so the face is sculpted out of light and shade.
 *
 * Caller sets the transform to design space. Pixels outside the face are exactly 0; inside they never drop below ~12.
 */
export function paintFaceTone(g: Ctx) {
  const x0 = FACE_BOX.x - 20;
  const y0 = FACE_BOX.y - 20;
  g.save();
  g.fillStyle = "#000";
  g.fillRect(x0, y0, FACE_BOX.w + 40, FACE_BOX.h + 40);
  facePath(g);
  g.clip();
  g.fillStyle = "#686868"; // a luminous mid-tone: the face is lit from within, never hollow
  g.fillRect(x0, y0, FACE_BOX.w + 40, FACE_BOX.h + 40);

  const blob = (x: number, y: number, rx: number, ry: number, a: number, white: boolean, rot = 0) => {
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    g.scale(rx, ry);
    const gr = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    const c = white ? "255,255,255" : "0,0,0";
    gr.addColorStop(0, `rgba(${c},${a})`);
    gr.addColorStop(0.55, `rgba(${c},${a * 0.45})`);
    gr.addColorStop(1, `rgba(${c},0)`);
    g.fillStyle = gr;
    g.beginPath();
    g.arc(0, 0, 1, 0, TAU);
    g.fill();
    g.restore();
  };
  const stroke = (B: Bez, w: number, color: string, alpha = 1) => {
    g.save();
    g.globalAlpha = alpha;
    g.strokeStyle = color;
    g.lineWidth = w;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(B[0][0], B[0][1]);
    g.bezierCurveTo(B[1][0], B[1][1], B[2][0], B[2][1], B[3][0], B[3][1]);
    g.stroke();
    g.restore();
  };

  // volumes: a soft, even glow, brightest on the brow, nose, full cheeks, lips and chin
  blob(CX, 236, 56, 30, 0.1, true);
  blob(CX, 352, 52, 42, 0.2, true); // lifts the whole lower face out of shadow
  blob(CX, 321, 8, 22, 0.55, true);
  blob(CX, 342, 13, 8, 0.8, true);
  blob(CX, 389, 24, 11, 0.42, true);
  for (const m of [-1, 1]) {
    blob(CX + m * 38, 336, 26, 19, 0.5, true, m * 0.3); // full, rounded cheeks
    blob(CX + m * 27, 372, 13, 11, 0.2, true);
    blob(CX + m * 34, 286, 22, 7, 0.18, true); // the brow-bone above the lids
    // only the faintest shading: temples, lids, the root of the nose, the jaw's edge (to round the face off)
    blob(CX + m * 60, 258, 10, 30, 0.2, false);
    blob(CX + m * 35, 306, 22, 6, 0.2, false);
    blob(CX + m * 17, 316, 5, 12, 0.14, false);
    blob(CX + m * 11, 347, 3.4, 2.4, 0.5, false); // nostrils
    blob(CX + m * 68, 340, 9, 50, 0.3, false);
  }
  blob(CX, 358, 17, 4, 0.3, false);
  blob(CX, 387, 10, 3, 0.25, false);
  blob(CX, 221, 50, 9, 0.3, false);

  // brows, lids and lashes are fine hair-light; closed eyes rest in a soft half-light, never a hollow
  for (const m of [-1, 1]) {
    stroke(brow(m), 3.4, "#fff", 0.8);
    stroke(browLow(m), 2, "#000", 0.25);
    stroke(eyelid(m), 2.6, "#fff", 0.9);
    stroke(eyeCrease(m), 2, "#000", 0.2);
    stroke(kohl(m), 2.6, "#fff", 0.85);
    stroke(noseWing(m), 2.6, "#fff", 0.6);
    stroke(noseBridge(m), 2, "#fff", 0.4);
    stroke(smileLine(m), 2.6, "#000", 0.18);
    stroke(upperLip(m), 3.2, "#fff", 0.75);
    blob(CX + m * 22, 366, 3, 3, 0.35, false); // the soft dimple at each corner of the smile
  }
  // lips: a fine mouth line, a full and softly lit lower lip
  stroke(lips, 2.2, "#000", 0.6);
  blob(CX, 377, 15, 6, 0.8, true); // full lower lip
  blob(CX, 362, 13, 3.4, 0.5, true); // upper lip
  stroke(chinCrease, 2, "#000", 0.25);

  // the ash lines (thin, tapering) and the third eye (a narrow, upright flame)
  for (const [y, hw] of [
    [237, 50],
    [248, 52],
    [259, 50],
  ] as const) {
    for (const m of [-1, 1]) stroke([[CX + m * 21, y + 3], [CX + m * 32, y + 6], [CX + m * 44, y + 4], [CX + m * hw, y - 6]], 2.2, "#fff", 0.8);
  }
  blob(CX, 253, 3.4, 9.5, 0.7, true);
  g.restore();
}
