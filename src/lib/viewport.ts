/**
 * A viewport height that does not wobble. On phones `window.innerHeight` changes by ~50px every time the browser's address
 * bar slides in or out, which would nudge every scroll-driven value mid-fling. On touch devices we therefore use the
 * largest height seen at the current width (it resets on rotation / resize), so the journey maths stays put while the bars
 * animate. Laptops get the live value untouched.
 */
const coarse = typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches;
let width = 0;
let tallest = 0;

export function stableVh(): number {
  const h = window.innerHeight;
  if (!coarse) return h;
  const w = window.innerWidth;
  if (w !== width) {
    width = w;
    tallest = h;
  } else if (h > tallest) tallest = h;
  return tallest;
}

export const isCoarse = () => coarse;
