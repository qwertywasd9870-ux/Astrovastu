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
  /** stardust motes that carry the asteroid belt into the Mahadeva constellation */
  motes: number;
  /** supernova flare + shockwave events */
  pulses: boolean;
  /** mouse / gyro-less pointer parallax */
  parallax: boolean;
  /** phone / tablet budget in force: paced to 60fps, resolution scaled live, lighter scene */
  mobile?: boolean;
  /** phones: the resolution (dpr) the canvas starts at, picked from the GPU class and the screen size */
  dprStart?: number;
  /** phones: the lowest resolution the live scaler may drop to before the scene itself is lightened */
  dprMin?: number;
  /** phones: GPU class 0 (weak) … 3 (flagship) */
  gpuClass?: GpuClass;
};

export type GpuClass = 0 | 1 | 2 | 3;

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
    motes: 3600,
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
    motes: 2800,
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
    motes: 1800,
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
    motes: 1000,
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
    motes: 0,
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

let gpuCache: string | null = null;
function gpuString(): string {
  if (gpuCache !== null) return gpuCache;
  try {
    const c = document.createElement("canvas");
    const gl = (c.getContext("webgl2") || c.getContext("webgl")) as WebGLRenderingContext | null;
    if (!gl) return (gpuCache = "none");
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const str = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : "unknown";
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return (gpuCache = str.toLowerCase());
  } catch {
    return (gpuCache = "none");
  }
}

/**
 * How much GPU a phone really has: 3 flagship (Adreno 650+, Apple, Mali-G78+, Immortalis, Xclipse), 2 upper-mid,
 * 1 mid, 0 weak. Read from the GPU string, then clamped by the memory / core count the browser reports.
 */
export function gpuClass(): GpuClass {
  const g = gpuString();
  const nav = navigator as Navigator & { deviceMemory?: number };
  const cores = nav.hardwareConcurrency || 4;
  const mem = nav.deviceMemory || (cores >= 8 ? 6 : 3);
  let c: number;
  const adreno = g.match(/adreno[^\d]*(\d{3})/);
  const mali = g.match(/mali[- ]?g?(\d{2,3})/);
  if (adreno) {
    const n = +adreno[1];
    c = n >= 650 ? 3 : n >= 618 ? 2 : n >= 600 ? 1 : 0;
  } else if (/apple/.test(g)) c = 3;
  else if (/immortalis|xclipse/.test(g)) c = 3;
  else if (mali) {
    const n = +mali[1];
    c = n >= 700 ? 3 : n >= 600 ? 2 : n >= 78 ? 3 : n >= 76 ? 2 : n >= 71 ? 1 : 0;
  } else if (/powervr/.test(g)) c = 0;
  else c = mem >= 6 && cores >= 8 ? 2 : 1;
  if (mem <= 3) c = Math.min(c, 1);
  if (cores <= 4) c = Math.min(c, 1);
  return Math.max(0, Math.min(3, c)) as GpuClass;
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
    const cls = gpuClass();
    score = cls === 3 ? 2 : cls === 2 ? 1 : cls === 1 ? 1 : 0;
    reasons.push(`mobile · GPU class ${cls}`);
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
 * Phone budgets, one per GPU class. A phone has a fraction of a laptop GPU's fill-rate and shares it with the browser's
 * compositor, so the scene is trimmed to what that class can hold at a steady 60fps. The star counts are only half the
 * story: most of the visible quality is *resolution*, so each class also gets a starting render scale picked from a pixel
 * budget (see startDpr), and the live governor in GalaxyCanvas then nudges it up or down to fit the real device.
 */
const MOBILE_CAPS: Record<GpuClass, Omit<Partial<Quality>, "name">> = {
  3: { galaxy: 56000, backdrop: 5200, pathDust: 1900, nebulaDust: 3400, armPuffs: 150, skyRes: 2048, skyOctaves: 5, dprMax: 2.25, spikes: 10, mahadeva: 11000, meteors: 5, comets: 7, ambientComets: 2, asteroids: 80, motes: 2600 },
  2: { galaxy: 38000, backdrop: 3400, pathDust: 1300, nebulaDust: 2300, armPuffs: 100, skyRes: 1536, skyOctaves: 5, dprMax: 1.75, spikes: 8, mahadeva: 8000, meteors: 4, comets: 5, ambientComets: 1, asteroids: 56, motes: 1900 },
  1: { galaxy: 22000, backdrop: 2000, pathDust: 800, nebulaDust: 1300, armPuffs: 60, skyRes: 1280, skyOctaves: 4, dprMax: 1.4, spikes: 6, mahadeva: 5500, meteors: 3, comets: 4, ambientComets: 1, asteroids: 30, motes: 1300 },
  0: { galaxy: 12000, backdrop: 1400, pathDust: 500, nebulaDust: 800, armPuffs: 36, skyRes: 1024, skyOctaves: 4, dprMax: 1.1, spikes: 4, mahadeva: 3600, meteors: 2, comets: 3, ambientComets: 1, asteroids: 0, motes: 900 },
};

/** pixel budget (megapixels of canvas) a phone of each class starts with */
const START_MP: Record<GpuClass, number> = { 3: 1.5, 2: 1.2, 1: 0.9, 0: 0.55 };

/** the render scale a phone starts at: native when it fits the class's pixel budget, otherwise the largest scale that does */
export function startDpr(cls: GpuClass, dprMax: number): number {
  const w = window.innerWidth;
  const h = Math.max(window.innerHeight, window.screen.height / (window.devicePixelRatio || 1));
  const fit = Math.sqrt((START_MP[cls] * 1e6) / Math.max(1, w * h));
  const native = window.devicePixelRatio || 1;
  return Math.round(Math.max(0.8, Math.min(native, dprMax, fit)) * 8) / 8;
}

export function qualityFor(name: TierName, forced = false): Quality {
  const base = TIERS[name];
  if (name === "static" || forced || !isMobileDevice()) return base;
  const cls = gpuClass();
  const caps = MOBILE_CAPS[cls];
  const out: Quality = { ...base, mobile: true, pulses: false, gpuClass: cls };
  (Object.keys(caps) as (keyof typeof caps)[]).forEach((k) => {
    const cap = caps[k] as number;
    (out as Record<string, unknown>)[k] = Math.min(base[k as keyof Quality] as number, cap);
  });
  out.dprStart = startDpr(cls, out.dprMax);
  out.dprMin = cls >= 2 ? 0.8 : 0.7;
  return out;
}
