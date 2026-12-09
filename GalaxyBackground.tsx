import { Suspense, lazy, useEffect, useRef } from "react";
import { journey } from "@/lib/journey";

const GalaxyCanvas = lazy(() => import("./three/GalaxyCanvas"));

/**
 * Fixed, full-viewport cosmic backdrop. Every page scrolls over it.
 * A soft veil deepens as we dive inside the disc so copy always stays crisp,
 * and a quick fade-in covers the first-frame shader compile.
 */
export default function GalaxyBackground() {
  const veil = useRef<HTMLDivElement>(null);
  const warp = useRef<HTMLDivElement>(null);
  const intro = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    const t0 = performance.now();
    const tick = () => {
      const u = journey.u;
      if (veil.current) veil.current.style.opacity = String(0.4 + Math.min(0.6, u * 0.9));
      if (warp.current) warp.current.style.opacity = String(Math.min(0.9, Math.abs(journey.vel) * 3.2));
      if (intro.current) {
        const k = Math.max(0, 1 - (performance.now() - t0 - 400) / 1800);
        intro.current.style.opacity = String(k);
        if (k === 0) intro.current.style.display = "none";
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 bg-[#03020c]">
      <Suspense fallback={null}>
        <GalaxyCanvas />
      </Suspense>
      {/* colour grade + vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(3,2,12,0.65)_100%)]" />
      <div className="absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-[#03020c]/85 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#03020c]/75 to-transparent" />
      {/* depth veil: calms the cosmos a little more the deeper we go */}
      <div
        ref={veil}
        className="absolute inset-0"
        style={{ background: "linear-gradient(180deg, rgba(3,2,14,.10), rgba(5,3,22,.2) 55%, rgba(3,2,14,.14))" }}
      />
      {/* warp tint while scrolling fast */}
      <div
        ref={warp}
        className="absolute inset-0 opacity-0"
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 35%, rgba(46,230,255,.10) 70%, rgba(157,107,255,.22) 100%)",
          mixBlendMode: "screen",
        }}
      />
      <div ref={intro} className="absolute inset-0 bg-[#03020c]" />
    </div>
  );
}
