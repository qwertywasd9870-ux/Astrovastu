/**
 * The journey: one continuous camera flight that follows the visitor down the page.
 *
 * The 3D rig writes the current progress (0 → 1) to `journey.u` every frame;
 * DOM overlays (HUD, veil, captions) read it from their own rAF loops so scrolling
 * never triggers a React re-render.
 *
 * Camera poses are authored as waypoints. Page chapters (see <Chapter />) are
 * pinned to fractional waypoint indices, so the camera is always exactly where
 * the copy on screen expects it to be, whatever the viewport height.
 *
 * World: the galaxy disc lies in the XZ plane, centre at the origin, radius 34.
 * The finale constellation (Mahadeva) stands on that disc, in the XY plane, facing +Z.
 */
export const journey = { u: 0, vel: 0 };

type V3 = [number, number, number];

export type Pose = {
  id: string;
  /** label shown in the HUD: the stage of the client's consultation journey */
  zone: string;
  pos: V3;
  look: V3;
  fov: number;
  roll: number;
  /** horizontal frame offset, as a fraction of viewport width (+ pushes the scene right) */
  shift: number;
};

export const POSES: Pose[] = [
  { id: "faceOn", zone: "Your birth chart", pos: [0, 62, 50], look: [0, 0, 0], fov: 46, roll: 0, shift: 0.2 },
  { id: "tilt", zone: "Why consult", pos: [5, 36, 82], look: [0, 0, 0], fov: 45, roll: 0.05, shift: 0.19 },
  { id: "orbit", zone: "Vedic astrology", pos: [34, 22, 64], look: [4, 0, 2], fov: 46, roll: 0.04, shift: 0.13 },
  { id: "dive", zone: "How it works", pos: [30, 9, 40], look: [10, 0, 8], fov: 52, roll: -0.03, shift: 0.06 },
  { id: "nebula", zone: "Consultations", pos: [24, 3, 24], look: [12, 0.5, 8], fov: 58, roll: 0.04, shift: 0 },
  { id: "deep", zone: "Vastu Shastra", pos: [18, 1.4, 12], look: [7, 0.3, 2], fov: 60, roll: -0.04, shift: 0 },
  { id: "home", zone: "Book your slot", pos: [11.5, 1.1, -2.5], look: [1, 0, -2], fov: 58, roll: -0.02, shift: 0 },
  // the ending: we leave the nebula, look back at the whole galaxy…
  { id: "rise", zone: "Leaving the nebula", pos: [30, 15, 38], look: [0, 7, 0], fov: 54, roll: 0.03, shift: 0.14 },
  // …and the stars arrange themselves into Mahadeva, seated on the galactic disc
  { id: "mahadeva", zone: "Design your destiny", pos: [0, 8, 94], look: [0, 22, 0], fov: 54, roll: 0, shift: 0.1 },
];

export const LAST = POSES.length - 1;
/** waypoint index (can be fractional) → journey progress 0..1 */
export const U = (i: number) => i / LAST;

/** the first seven waypoints were authored before the finale was added; this maps their old 0..1 values onto the new scale */
export const U6 = (old: number) => (old * 6) / LAST;

export function zoneFor(u: number) {
  return POSES[Math.max(0, Math.min(LAST, Math.round(u * LAST)))];
}

/* ---------------------------------------------------------------- */
/* Page chapters                                                     */
/* ---------------------------------------------------------------- */

export type ChapterReg = { el: HTMLElement; a: number; b: number };
export const chapters = new Set<ChapterReg>();

/**
 * Routes other than home each own a slice of the flight, so moving between
 * pages keeps travelling instead of resetting.
 */
export const ROUTE_RANGE: Record<string, [number, number]> = {
  "/about": [U(1.6), U(2.6)],
  "/services": [U(3.4), U(4.2)],
  "/testimonials": [U(4.4), U(5)],
  "/vastu-tips": [U(4.8), U(5.5)],
  "/faq": [U(5.3), U(5.8)],
  "/contact": [U(5.7), U(6)],
};

export function rangeFor(path: string): [number, number] {
  if (ROUTE_RANGE[path]) return ROUTE_RANGE[path];
  const key = Object.keys(ROUTE_RANGE).find((k) => path.startsWith(k));
  return key ? ROUTE_RANGE[key] : [U(4.8), U(5.5)];
}
