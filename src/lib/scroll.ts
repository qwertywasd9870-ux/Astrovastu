import type Lenis from "lenis";

/** Shared smooth-scroll instance (set by <SmoothScroll />). */
export const scroller: { lenis: Lenis | null } = { lenis: null };

export function scrollToTop(immediate = true) {
  if (scroller.lenis) scroller.lenis.scrollTo(0, { immediate });
  else window.scrollTo({ top: 0, behavior: immediate ? "auto" : "smooth" });
}

export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (scroller.lenis) scroller.lenis.scrollTo(el, { offset: -90, duration: 1.6 });
  else el.scrollIntoView({ behavior: "smooth" });
}
