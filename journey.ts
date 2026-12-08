/**
 * Shared "journey" state. The 3D rig writes the current depth (0 = outer halo,
 * 1 = galactic core) here every frame; DOM overlays (HUD, readability veil)
 * read it in their own rAF loops so nothing re-renders React.
 */
export const journey = { u: 0 };

/**
 * Each route owns a slice of the dive into the galaxy. Navigating between
 * pages continues the same journey instead of resetting it.
 */
export const ROUTE_RANGE: Record<string, [number, number]> = {
  "/": [0, 1],
  "/services": [0.1, 0.38],
  "/testimonials": [0.34, 0.56],
  "/vastu-tips": [0.46, 0.7],
  "/about": [0.6, 0.84],
  "/faq": [0.76, 0.95],
  "/contact": [0.86, 1],
};

export function rangeFor(path: string): [number, number] {
  if (ROUTE_RANGE[path]) return ROUTE_RANGE[path];
  const key = Object.keys(ROUTE_RANGE).find((k) => k !== "/" && path.startsWith(k));
  return key ? ROUTE_RANGE[key] : [0, 1];
}

export const ZONES = [
  { until: 0.18, name: "Outer Halo" },
  { until: 0.42, name: "Spiral Arm" },
  { until: 0.68, name: "Stellar Nursery" },
  { until: 0.88, name: "Inner Disc" },
  { until: 1.01, name: "Galactic Core" },
];

export function zoneFor(u: number) {
  return ZONES.find((z) => z.until > u) ?? ZONES[ZONES.length - 1];
}
