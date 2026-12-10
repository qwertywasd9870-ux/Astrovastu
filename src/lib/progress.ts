import * as THREE from "three";
import { chapters, rangeFor, type ChapterReg } from "@/lib/journey";

const clamp = THREE.MathUtils.clamp;

type Metric = { c: ChapterReg; top: number; bottom: number };

/*
 * Chapter geometry is cached in document coordinates. Reading getBoundingClientRect() on every chapter every frame forces
 * a synchronous layout whenever anything changed, which on a phone is exactly when the scroll is busiest. The cache is
 * refreshed when the page's size changes (ResizeObserver / resize / orientation) or the chapter list changes.
 */
let metrics: Metric[] = [];
let dirty = true;
let stamp = 0;
let count = -1;
let watching = false;

function watch() {
  if (watching || typeof window === "undefined") return;
  watching = true;
  const mark = () => {
    dirty = true;
  };
  window.addEventListener("resize", mark, { passive: true });
  window.addEventListener("orientationchange", mark, { passive: true });
  window.addEventListener("load", mark);
  document.fonts?.ready.then(mark).catch(() => {});
  if (typeof ResizeObserver !== "undefined") new ResizeObserver(mark).observe(document.body);
}

function measure() {
  const y = window.scrollY;
  metrics = [...chapters]
    .map((c) => {
      const r = c.el.getBoundingClientRect();
      return { c, top: r.top + y, bottom: r.bottom + y };
    })
    .sort((a, b) => a.top - b.top);
  dirty = false;
  stamp = performance.now();
  count = chapters.size;
}

/** where the page is, as journey progress */
export function targetProgress(path: string): number {
  const vh = window.innerHeight;
  if (path === "/" && chapters.size > 0) {
    watch();
    // (a slow safety refresh also catches late layout shifts such as images or fonts settling)
    if (dirty || count !== chapters.size || performance.now() - stamp > 2500) measure();
    const y = window.scrollY;
    const L = Math.min(y, vh * 0.5);
    const list = metrics;
    const first = list[0];
    if (L < first.top - y) return first.c.a;
    for (let i = 0; i < list.length; i++) {
      const { c, top: t, bottom: b } = list[i];
      const top = t - y;
      const bottom = b - y;
      if (L >= top && L < bottom) return c.a + (c.b - c.a) * clamp((L - top) / Math.max(1, bottom - top), 0, 1);
      const next = list[i + 1];
      if (next && L >= bottom && L < next.top - y) {
        const k = (L - bottom) / Math.max(1, next.top - y - bottom);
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
