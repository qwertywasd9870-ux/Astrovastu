import * as THREE from "three";
import { chapters, rangeFor } from "@/lib/journey";

const clamp = THREE.MathUtils.clamp;

/** where the page is, as journey progress */
export function targetProgress(path: string): number {
  const vh = window.innerHeight;
  if (path === "/" && chapters.size > 0) {
    const L = Math.min(window.scrollY, vh * 0.5);
    const list = [...chapters]
      .map((c) => ({ c, r: c.el.getBoundingClientRect() }))
      .sort((x, y) => x.r.top - y.r.top);
    const first = list[0];
    if (L < first.r.top) return first.c.a;
    for (let i = 0; i < list.length; i++) {
      const { c, r } = list[i];
      if (L >= r.top && L < r.bottom) return c.a + (c.b - c.a) * clamp((L - r.top) / Math.max(1, r.height), 0, 1);
      const next = list[i + 1];
      if (next && L >= r.bottom && L < next.r.top) {
        const k = (L - r.bottom) / Math.max(1, next.r.top - r.bottom);
        return c.b + (next.c.a - c.b) * k;
      }
    }
    return list[list.length - 1].c.b;
  }
  const el = document.documentElement;
  const max = Math.max(1, el.scrollHeight - vh);
  const p = clamp(window.scrollY / max, 0, 1);
  const [a, b] = rangeFor(path);
  return a + (b - a) * p;
}
