import { useEffect, useRef } from "react";
import { POSES, journey, zoneFor } from "@/lib/journey";
import { usePathname } from "@/lib/nav";

/** Distance to the home star, falling on a log scale as you dive in. */
function lightYears(u: number) {
  const from = 90000;
  const to = 4;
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
  const idx = useRef<HTMLSpanElement>(null);
  const ticks = useRef<(HTMLSpanElement | null)[]>([]);
  const pathname = usePathname();

  useEffect(() => {
    let raf = 0;
    let last = "";
    const tick = () => {
      const u = journey.u;
      if (fill.current) fill.current.style.transform = `scaleY(${u})`;
      if (dot.current) dot.current.style.top = `${u * 100}%`;
      const z = zoneFor(u);
      if (z.id !== last) {
        last = z.id;
        if (zone.current) zone.current.textContent = z.zone;
        const n = POSES.findIndex((p) => p.id === z.id);
        if (idx.current) idx.current.textContent = `${String(n + 1).padStart(2, "0")} / ${String(POSES.length).padStart(2, "0")}`;
        ticks.current.forEach((t, i) => {
          if (t) t.dataset.on = i === n ? "1" : "0";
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
      className={`pointer-events-none fixed right-5 top-1/2 z-30 hidden -translate-y-1/2 select-none items-stretch gap-4 transition-opacity duration-700 min-[1440px]:flex ${
        pathname === "/" ? "opacity-100" : "opacity-60"
      }`}
    >
      <div className="hidden w-44 flex-col items-end justify-between py-1 text-right font-mono min-[1800px]:flex">
        <div>
          <p className="text-[0.56rem] uppercase tracking-[0.28em] text-mist/60">Waypoint</p>
          <span ref={idx} className="text-sm tabular-nums text-white">
            01 / 09
          </span>
        </div>
        <div>
          <p className="text-[0.56rem] uppercase tracking-[0.28em] text-mist/60">Region</p>
          <span ref={zone} className="text-[0.78rem] leading-tight text-cyan">
            Milky Way · Face-on
          </span>
        </div>
        <div>
          <p className="text-[0.56rem] uppercase tracking-[0.28em] text-mist/60">Distance to home star</p>
          <span ref={dist} className="text-sm tabular-nums text-white">
            90,000 ly
          </span>
        </div>
      </div>

      <div className="relative h-60 w-px bg-white/15">
        <div
          ref={fill}
          className="absolute inset-0 origin-top bg-gradient-to-b from-cyan via-sky to-violet shadow-[0_0_12px_rgba(34,211,238,.9)]"
          style={{ transform: "scaleY(0)" }}
        />
        {POSES.map((p, i) => (
          <span
            key={p.id}
            ref={(el) => {
              ticks.current[i] = el;
            }}
            className="hud-tick absolute -left-1 h-px w-3 bg-white/40"
            style={{ top: `${(i / (POSES.length - 1)) * 100}%` }}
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
