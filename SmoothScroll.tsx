import { useEffect } from "react";
import Lenis from "lenis";
import { scroller, scrollToTop } from "@/lib/scroll";
import { usePathname } from "@/lib/nav";

/** Inertial smooth scrolling + scroll reset on route change. */
export default function SmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // touch devices keep native momentum scrolling (Lenis only smooths mouse wheels, so it would just burn CPU)
    const touch = window.matchMedia("(pointer: coarse)").matches;
    if (reduce || touch) return;
    const lenis = new Lenis({ lerp: 0.075, wheelMultiplier: 0.95, smoothWheel: true });
    scroller.lenis = lenis;
    let raf = 0;
    const loop = (t: number) => {
      lenis.raf(t);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
      scroller.lenis = null;
    };
  }, []);

  useEffect(() => {
    scrollToTop(true);
  }, [pathname]);

  return null;
}
