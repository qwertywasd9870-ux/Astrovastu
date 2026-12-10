import * as THREE from "three";
import { chapters, rangeFor, type ChapterReg } from "@/lib/journey";
import { isCoarse, stableVh } from "@/lib/viewport";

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
let lastW = 0;

/**
 * The closing copy of the finale. `cover` rises from 0 to 1 as that copy slides up the screen, and the camera uses it to
 * lift Mahadeva out of its way: he stays dead-centre until the copy actually arrives.
 */
export const finale = { cover: 0, top: Infinity, el: null as HTMLElement | null };

function watch() {
  if (watching || typeof window === "undefined") return;
  watching = true;
  const mark = () => {
    dirty = true;
  };
  lastW = window.innerWidth;
  // on a phone the address bar sliding in and out fires `resize` mid-scroll. Nothing in the page's layout depends on that
  // (everything is sized in svh / lvh), so a height-only resize must not force a re-measure of every chapter
  const onResize = () => {
    if (isCoarse() && window.innerWidth === lastW) return;
    lastW = window.innerWidth;
    dirty = true;
  };
  window.addEventListener("resize", onResize, { passive: true });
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
  const f = document.querySelector<HTMLElement>("[data-finale-copy]");
  finale.el = f;
  finale.top = f ? f.getBoundingClientRect().top + y : Infinity;
  dirty = false;
  stamp = performance.now();
  count = chapters.size;
}

/** where the page is, as journey progress */
export function targetProgress(path: string): number {
  const vh = stableVh();
  if (path === "/" && chapters.size > 0) {
    watch();
    // (a slow safety refresh also catches late layout shifts such as images or fonts settling)
    if (dirty || count !== chapters.size || performance.now() - stamp > 2500) measure();
    const y = window.scrollY;
    // 0 while the closing copy is still below the fold, 1 once it has climbed to the middle of the screen
    const top = finale.top - y;
    finale.cover = clamp((vh * 0.92 - top) / (vh * 0.42), 0, 1);
    finale.cover = finale.cover * finale.cover * (3 - 2 * finale.cover);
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
  finale.cover = 0;
  const el = document.documentElement;
  const max = Math.max(1, el.scrollHeight - vh);
  const p = clamp(window.scrollY / max, 0, 1);
  const [a, b] = rangeFor(path);
  return a + (b - a) * p;
}
