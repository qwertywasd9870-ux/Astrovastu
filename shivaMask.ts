/**
 * The hidden figure of Mahadeva.
 *
 * Nothing here is ever shown. `paintShiva` draws a white-on-transparent silhouette that mahadevaShape *samples*
 * to place its star dust, and `ornaments` lists the bright jewellery (rudraksha mala, kundala, armbands, the coiled
 * Vasuki, the tripundra) that is laid on top as beads and hairlines.
 *
 * Design space is 1100 × 1150, y pointing down, figure centred on x = 512, trishula on x = 985.
 * The pose and every skeleton star (see STAR_DEFS in mahadevaShape) are unchanged; this only adds anatomy and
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

function cutArc(g: Ctx, x: number, y: number, rx: number, ry: number, w: number, a0 = 0, a1 = Math.PI) {
  g.save();
  g.globalCompositeOperation = "destination-out";
  g.lineWidth = w;
  g.lineCap = "round";
  g.beginPath();
  g.ellipse(x, y, rx, ry, 0, a0, a1);
  g.stroke();
  g.restore();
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

/** wind-tossed jata: [start, c1, c2, end, width at the root, width at the tip] */
const LOCKS: [P, P, P, P, number, number][] = [
  // towards the Ganga side, the left
  [[490, 236], [400, 214], [330, 284], [226, 290], 54, 3],
  [[486, 264], [390, 272], [318, 352], [200, 376], 56, 3],
  [[484, 298], [400, 332], [350, 422], [262, 472], 50, 3],
  [[490, 222], [430, 160], [340, 170], [246, 196], 34, 2],
  [[480, 332], [420, 392], [430, 452], [350, 542], 40, 3],
  // and the right
  [[534, 236], [624, 214], [694, 284], [798, 290], 52, 3],
  [[538, 264], [634, 274], [706, 354], [824, 378], 54, 3],
  [[540, 298], [624, 332], [674, 422], [762, 480], 48, 3],
  [[540, 300], [664, 322], [760, 306], [880, 352], 26, 2],
  [[544, 332], [606, 392], [596, 452], [672, 542], 38, 3],
];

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

  /* ---- head: jata mass, face, the great topknot ---- */
  ell(g, 512, 296, 86, 100); // hair behind the face
  ell(g, 512, 392, 112, 66); // jata draping behind the neck, into the shoulders
  ell(g, 512, 350, 98, 70);
  ell(g, 512, 300, 62, 70);
  sweep(g, [[512, 306], [512, 330], [512, 350], [512, 374]], tap(122, 40)); // jaw
  ell(g, 512, 208, 56, 62); // jatamukuta, stacked
  ell(g, 512, 160, 40, 42);
  ell(g, 512, 122, 19, 23);
  ell(g, 512, 100, 7, 9);
  for (const [a, b, c, d, w0, w1] of LOCKS) sweep(g, [a, b, c, d], tap(w0, w1, 14));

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

  /* ---- gaps that carve the face and crown out of the hair ---- */
  for (const [y, rx] of [
    [130, 22],
    [154, 36],
    [178, 48],
    [202, 55],
    [224, 57],
  ] as const) {
    cutArc(g, 512, y, rx, 9, 5.5);
  }
  for (const m of [-1, 1]) {
    cut(g, [[CX + m * 58, 236], [CX + m * 70, 288], [CX + m * 62, 340], [CX + m * 28, 372]], 6);
    // kundala: a hoop, haloed by a gap
    const ex = CX + m * 68;
    ell(g, ex, 356, 22, 24, 0, true);
    g.save();
    g.lineWidth = 7;
    g.beginPath();
    g.ellipse(ex, 356, 13, 15, 0, 0, TAU);
    g.stroke();
    g.restore();
  }

  /* ---- crescent moon on the jata, cut on its own layer so it doesn't bite into the hair ---- */
  const mc = mk(140, 140);
  const mg = mc.getContext("2d")!;
  mg.fillStyle = "#fff";
  mg.beginPath();
  mg.arc(60, 70, 46, 0, TAU);
  mg.fill();
  mg.globalCompositeOperation = "destination-out";
  mg.beginPath();
  mg.arc(78, 58, 40, 0, TAU);
  mg.fill();
  g.drawImage(mc, 566, 118);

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

  // tripundra: three ash lines across the brow
  for (const [y, hw] of [
    [236, 34],
    [247, 31],
    [258, 28],
  ] as const) {
    lines.push({ pts: [[CX - hw, y], [CX - hw / 2, y - 1.2], [CX, y - 1.8], [CX + hw / 2, y - 1.2], [CX + hw, y]], color: "#e8fbff" });
  }
  // closed, meditating eyes
  for (const m of [-1, 1]) {
    poly(q2c([CX + m * 14, 300], [CX + m * 30, 311], [CX + m * 46, 299]), 6, "#bff6ff");
  }

  // kundala
  for (const m of [-1, 1]) ringOf(CX + m * 68, 356, 13, 15, 14, 0.34, "#e8fbff");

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
