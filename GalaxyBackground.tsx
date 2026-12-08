"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";
import { journey } from "./journey";

const GalaxyCanvas = dynamic(() => import("./GalaxyCanvas"), {
  ssr: false,
  loading: () => null,
});

/**
 * Fixed, full-viewport cosmic backdrop. All pages scroll over it.
 * A readability veil fades in as we dive inside the disc, where the stars
 * are densest, so copy always stays crisp.
 */
export default function GalaxyBackground() {
  const veil = useRef<HTMLDivElement>(null);
  const flash = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const u = journey.u;
      if (veil.current) veil.current.style.opacity = String(Math.min(1, u * 1.6));
      if (flash.current) flash.current.style.opacity = String(Math.max(0, (u - 0.8) * 2.2));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 bg-[#03020c]">
      <GalaxyCanvas />
      {/* colour grade + vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,rgba(3,2,12,0.6)_100%)]" />
      <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[#03020c]/80 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#03020c]/70 to-transparent" />
      {/* depth veil: calms the galaxy as we get closer */}
      <div
        ref={veil}
        className="absolute inset-0 opacity-0"
        style={{ background: "linear-gradient(180deg, rgba(3,2,14,.30), rgba(5,3,22,.46) 55%, rgba(3,2,14,.34))" }}
      />
      {/* faint core bloom near the end of the journey */}
      <div
        ref={flash}
        className="absolute inset-0 opacity-0"
        style={{
          background:
            "radial-gradient(60% 55% at 30% 45%, rgba(103,232,249,.10), rgba(124,92,255,.08) 45%, transparent 75%)",
          mixBlendMode: "screen",
        }}
      />
    </div>
  );
}
