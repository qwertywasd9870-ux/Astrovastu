"use client";

import { useEffect, useRef } from "react";
import { journey, zoneFor, ZONES } from "./three/journey";

/** Distance to the galactic core, falling on a log scale as you dive in. */
function lightYears(u: number) {
  const from = 26000;
  const to = 800;
  return Math.round(from * Math.pow(to / from, Math.min(1, Math.max(0, u))));
}

/**
 * A slim sci-fi altimeter on the right edge: tells you where you are in the
 * galaxy as you scroll. Updates through refs, so scrolling never re-renders React.
 */
export default function JourneyHUD() {
  const fill = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const zone = useRef<HTMLSpanElement>(null);
  const dist = useRef<HTMLSpanElement>(null);
  const ticks = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    let raf = 0;
    let lastZone = "";
    const tick = () => {
      const u = journey.u;
      if (fill.current) fill.current.style.transform = `scaleY(${u})`;
      if (dot.current) dot.current.style.top = `${u * 100}%`;
      const z = zoneFor(u);
      if (z.name !== lastZone) {
        lastZone = z.name;
        if (zone.current) zone.current.textContent = z.name;
        ticks.current.forEach((t, i) => {
          if (t) t.dataset.on = ZONES[i].name === z.name ? "1" : "0";
        });
      }
      if (dist.current) dist.current.textContent = `${lightYears(u).toLocaleString("en-IN")} ly`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed right-4 top-1/2 z-30 hidden -translate-y-1/2 select-none items-stretch gap-3 xl:flex"
    >
      <div className="flex flex-col items-end justify-between py-1 text-right">
        <div>
          <p className="text-[0.55rem] font-semibold uppercase tracking-[0.3em] text-cyan">Core distance</p>
          <span ref={dist} className="font-display text-lg tabular-nums text-white">
            26,000 ly
          </span>
        </div>
        <div>
          <p className="text-[0.55rem] font-semibold uppercase tracking-[0.3em] text-violet/90">Region</p>
          <span ref={zone} className="font-display text-sm text-lilac">
            Outer Halo
          </span>
        </div>
      </div>

      <div className="relative h-56 w-px bg-white/15">
        <div
          ref={fill}
          className="absolute inset-0 origin-top bg-gradient-to-b from-cyan via-sky to-violet shadow-[0_0_12px_rgba(34,211,238,.9)]"
          style={{ transform: "scaleY(0)" }}
        />
        {ZONES.map((z, i) => (
          <span
            key={z.name}
            ref={(el) => {
              ticks.current[i] = el;
            }}
            className="hud-tick absolute -left-1 h-px w-3 bg-white/40"
            style={{ top: `${Math.min(100, (i / (ZONES.length - 1)) * 100)}%` }}
          />
        ))}
        <div
          ref={dot}
          className="absolute -left-[3px] h-[7px] w-[7px] -translate-y-1/2 rounded-full bg-white shadow-[0_0_14px_3px_rgba(103,232,249,.95)]"
          style={{ top: "0%" }}
        />
      </div>
    </div>
  );
}
