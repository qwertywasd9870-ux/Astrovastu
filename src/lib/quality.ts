/**
 * Hardware-aware rendering quality.
 *
 * We pick a starting tier from what the device tells us (cores, memory, GPU
 * string, pointer type, data-saver, reduced-motion...) and then a frame-time
 * governor inside the canvas can step the tier down at runtime if the device
 * still can't hold ~40fps. Append `?q=ultra|high|medium|low|static` to the URL
 * to force a tier (handy for QA).
 */

export type TierName = "ultra" | "high" | "medium" | "low" | "static";

export type Quality = {
  name: TierName;
  /** spiral-galaxy star particles */
  galaxy: number;
  /** distant background stars */
  backdrop: number;
  /** parallax dust around the flight path */
  pathDust: number;
  /** sparkling nebula dust clusters */
  nebulaDust: number;
  /** misty arm sprites on the galaxy disc */
  armPuffs: number;
  /** baked nebula texture width (height = width / 2) */
  skyRes: number;
  /** noise octaves used to bake the nebula */
  skyOctaves: number;
  /** device-pixel-ratio ceiling */
  dprMax: number;
  /** diffraction-spike stars */
  spikes: number;
  /** Mahadeva constellation (finale): dust particles that fill the figure */
  mahadeva: number;
  /** shooting-star pool size */
  meteors: number;
  /** scroll-choreographed comet flybys */
  comets: number;
  /** self-propelled far-field comets that cross the sky on their own */
  ambientComets: number;
  /** tumbling asteroids along the flight */
  asteroids: number;
  /** supernova flare + shockwave events */
  pulses: boolean;
  /** mouse / gyro-less pointer parallax */
  parallax: boolean;
  /** phone / tablet budget in force: paced to 60fps, resolution scaled live, lighter scene */
  mobile?: boolean;
};

export const TIERS: Record<TierName, Quality> = {
  ultra: {
    name: "ultra",
    galaxy: 90000,
    backdrop: 9000,
    pathDust: 3000,
    nebulaDust: 6000,
    armPuffs: 260,
    skyRes: 3072,
    skyOctaves: 6,
    dprMax: 2,
    spikes: 11,
    mahadeva: 15000,
    meteors: 8,
    comets: 9,
    ambientComets: 2,
    asteroids: 150,
    pulses: true,
    parallax: true,
  },
  high: {
    name: "high",
    galaxy: 70000,
    backdrop: 7000,
    pathDust: 2300,
    nebulaDust: 4200,
    armPuffs: 220,
    skyRes: 2048,
    skyOctaves: 5,
    dprMax: 1.75,
    spikes: 11,
    mahadeva: 11000,
    meteors: 7,
    comets: 9,
    ambientComets: 2,
    asteroids: 110,
    pulses: true,
    parallax: true,
  },
  medium: {
    name: "medium",
    galaxy: 38000,
    backdrop: 3500,
    pathDust: 1300,
    nebulaDust: 2400,
    armPuffs: 120,
    skyRes: 1536,
    skyOctaves: 5,
    dprMax: 1.5,
    spikes: 8,
    mahadeva: 7000,
    meteors: 5,
    comets: 6,
    ambientComets: 1,
    asteroids: 64,
    pulses: true,
    parallax: true,
  },
  low: {
    name: "low",
    galaxy: 17000,
    backdrop: 1800,
    pathDust: 600,
    nebulaDust: 1000,
    armPuffs: 50,
    skyRes: 1024,
    skyOctaves: 4,
    dprMax: 1.15,
    spikes: 4,
    mahadeva: 4000,
    meteors: 3,
    comets: 3,
    ambientComets: 1,
    asteroids: 0,
    pulses: false,
    parallax: false,
  },
  // no WebGL canvas at all: a hand-painted CSS nebula takes over
  static: {
    name: "static",
    galaxy: 0,
    backdrop: 0,
    pathDust: 0,
    nebulaDust: 0,
    armPuffs: 0,
    skyRes: 0,
    skyOctaves: 0,
    dprMax: 1,
    spikes: 0,
    mahadeva: 0,
    meteors: 0,
    comets: 0,
    ambientComets: 0,
    asteroids: 0,
    pulses: false,
    parallax: false,
  },
};

export const ORDER: TierName[] = ["ultra", "high", "medium", "low", "static"];

export type Detection = { tier: TierName; forced: boolean; reasons: string[] };

function forcedTier(): TierName | null {
  try {
    const raw = new URLSearchParams(window.location.search).get("q") ?? new URLSearchParams(window.location.hash.split("?")[1] ?? "").get("q");
    if (raw && (ORDER as string[]).includes(raw)) return raw as TierName;
  } catch {
    /* ignore */
  }
  return null;
}

function gpuString(): string {
  try {
    const c = document.createElement("canvas");
    const gl = (c.getContext("webgl2") || c.getContext("webgl")) as WebGLRenderingContext | null;
    if (!gl) return "none";
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const s = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : "unknown";
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return s.toLowerCase();
  } catch {
    return "none";
  }
}

export function detectTier(): Detection {
  const reasons: string[] = [];
  const f = forcedTier();
  if (f) return { tier: f, forced: true, reasons: ["forced via ?q="] };

  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean; effectiveType?: string } };
  const cores = nav.hardwareConcurrency || 4;
  const mem = nav.deviceMemory || (cores >= 8 ? 8 : 4);
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const small = Math.min(window.screen.width, window.screen.height) < 768 || window.innerWidth < 768;
  const mobile = coarse || small;
  const dpr = window.devicePixelRatio || 1;
  const pixels = window.innerWidth * window.innerHeight * dpr * dpr;
  const saveData = !!nav.connection?.saveData || /(^|-)2g$/.test(nav.connection?.effectiveType ?? "");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const gpu = gpuString();

  if (gpu === "none") return { tier: "static", forced: false, reasons: ["no WebGL"] };

  // start optimistic, then subtract
  let score = 3; // 3 ultra · 2 high · 1 medium · 0 low
  if (mobile) {
    score = 1;
    reasons.push("mobile");
    if (mem <= 3 || cores <= 4) {
      score -= 1;
      reasons.push("limited phone");
    }
    if (mem >= 6 && cores >= 8) score += 1; // flagship phone
  } else {
    if (cores <= 4) score -= 1;
    if (cores <= 2 || mem <= 2) score -= 1;
    if (cores < 8 || mem < 8) score = Math.min(score, 2);
    if (pixels > 5_500_000) score -= 1; // huge hi-dpi canvases are fill-rate bound
  }
  if (/swiftshader|llvmpipe|software|basic render/.test(gpu)) {
    score = 0;
    reasons.push("software GPU");
  } else if (!mobile && /intel/.test(gpu) && !/arc|iris xe/.test(gpu)) {
    score = Math.min(score, 1);
    reasons.push("integrated GPU");
  }
  // laptops without a discrete GPU (AMD/Intel integrated, unknown) get the lighter medium tier from the start
  if (!mobile && !/nvidia|geforce|rtx|gtx|quadro|radeon rx|radeon pro|apple|arc/.test(gpu)) {
    score = Math.min(score, 1);
    reasons.push("no discrete GPU detected");
  }
  if (saveData) {
    score = Math.min(score, 0);
    reasons.push("data saver");
  }
  if (reduced) score = Math.min(score, 1);

  const tier = (["low", "medium", "high", "ultra"] as TierName[])[Math.max(0, Math.min(3, score))];
  return { tier, forced: false, reasons };
}

export function stepDown(t: TierName): TierName {
  const i = ORDER.indexOf(t);
  return ORDER[Math.min(ORDER.length - 1, i + 1)];
}

/**
 * Phones and tablets: touch-first or a small physical screen. (A narrow desktop window is NOT mobile: laptops keep
 * their own tiers untouched.)
 */
export function isMobileDevice(): boolean {
  try {
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const small = Math.min(window.screen.width, window.screen.height) < 768;
    return coarse || small;
  } catch {
    return false;
  }
}

/**
 * The phone budget. Even a flagship phone has a fraction of a laptop GPU's fill-rate and shares it with the browser's
 * compositor, so a "high" tier meant for a desktop makes scrolling stutter. Every tier is capped here to a scene that a
 * phone can hold at a steady 60fps; the look is the same, the star counts and render resolution are leaner.
 */
const MOBILE_CAP = {
  galaxy: 30000,
  backdrop: 2600,
  pathDust: 900,
  nebulaDust: 1500,
  armPuffs: 70,
  skyRes: 1280,
  skyOctaves: 5,
  dprMax: 1.25,
  spikes: 7,
  mahadeva: 8000,
  meteors: 3,
  comets: 4,
  ambientComets: 1,
  asteroids: 44,
} as const;

export function qualityFor(name: TierName, forced = false): Quality {
  const base = TIERS[name];
  if (name === "static" || forced || !isMobileDevice()) return base;
  const out: Quality = { ...base, mobile: true, pulses: false };
  (Object.keys(MOBILE_CAP) as (keyof typeof MOBILE_CAP)[]).forEach((k) => {
    out[k] = Math.min(base[k], MOBILE_CAP[k]) as never;
  });
  return out;
}
