/**
 * The journey: one continuous camera flight through a single galaxy.
 *
 * The 3D rig writes the current progress (0 → 1) to `journey.u` every frame;
 * DOM overlays (HUD, veil) read it from their own rAF loops so scrolling never
 * triggers a React re-render.
 *
 * Camera poses are authored as waypoints. Page chapters (see <Chapter />) are
 * pinned to fractional waypoint indices, so the camera is always exactly where
 * the copy on screen expects it to be, whatever the viewport height.
 *
 * World: the galaxy disc lies in the XZ plane, centre at the origin, radius 34.
 */
export const journey = { u: 0, vel: 0 };

type V3 = [number, number, number];

export type Pose = {
  id: string;
  /** label shown in the HUD */
  zone: string;
  pos: V3;
  look: V3;
  fov: number;
  roll: number;
  /** horizontal frame offset, as a fraction of viewport width (+ pushes the scene right) */
  shift: number;
};

export const POSES: Pose[] = [
  { id: "faceOn", zone: "Milky Way · Face-on", pos: [0, 62, 50], look: [0, 0, 0], fov: 46, roll: 0, shift: 0.2 },
  { id: "tilt", zone: "Tilting the plane", pos: [5, 36, 82], look: [0, 0, 0], fov: 45, roll: 0.05, shift: 0.19 },
  { id: "side", zone: "Galactic plane · Edge-on", pos: [10, 5.2, 116], look: [0, 0.4, 0], fov: 42, roll: -0.025, shift: 0.16 },
  { id: "approach", zone: "Outer halo", pos: [26, 4.5, 80], look: [8, 0, 20], fov: 50, roll: 0.03, shift: 0 },
  { id: "rim", zone: "Spiral arm", pos: [27, 3, 46], look: [15, 0, 13], fov: 55, roll: -0.04, shift: 0 },
  { id: "nebula", zone: "Nakshatra Nebula", pos: [22, 1.6, 23], look: [12, 0.2, 9], fov: 60, roll: 0.05, shift: 0 },
  { id: "comets", zone: "Comet field", pos: [18, 0.9, 11], look: [8, 0.4, 0], fov: 62, roll: -0.05, shift: 0 },
  { id: "pillars", zone: "Ishanya Pillars", pos: [14, 0.6, 3.5], look: [3, 0.5, -4], fov: 62, roll: 0.045, shift: 0 },
  { id: "home", zone: "Navagraha system", pos: [11.5, 1.1, -2.5], look: [1, 0, -2], fov: 58, roll: -0.02, shift: 0 },
];

export const LAST = POSES.length - 1;
/** waypoint index (can be fractional) → journey progress 0..1 */
export const U = (i: number) => i / LAST;

export function zoneFor(u: number) {
  return POSES[Math.max(0, Math.min(LAST, Math.round(u * LAST)))];
}

/* ---------------------------------------------------------------- */
/* Page chapters                                                     */
/* ---------------------------------------------------------------- */

export type ChapterReg = { el: HTMLElement; a: number; b: number };
export const chapters = new Set<ChapterReg>();

/**
 * Routes other than home each own a slice of the later flight (inside the galaxy),
 * so moving between pages keeps flying instead of resetting.
 */
export const ROUTE_RANGE: Record<string, [number, number]> = {
  "/services": [U(4.9), U(5.7)],
  "/testimonials": [U(5.9), U(6.5)],
  "/vastu-tips": [U(6.5), U(7.2)],
  "/about": [U(3.4), U(4.4)],
  "/faq": [U(7.1), U(7.6)],
  "/contact": [U(7.6), U(8)],
};

export function rangeFor(path: string): [number, number] {
  if (ROUTE_RANGE[path]) return ROUTE_RANGE[path];
  const key = Object.keys(ROUTE_RANGE).find((k) => path.startsWith(k));
  return key ? ROUTE_RANGE[key] : [U(6.5), U(7.2)];
}
