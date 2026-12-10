
import { useEffect, useRef } from "react";
import { POSES, journey, zoneFor } from "@/lib/journey";
import { usePathname } from "@/lib/nav";

/**
 * A slim progress rail on wide screens: tells you which part of the consultation
 * journey you are reading. Updates through refs, so scrolling never re-renders React.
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
    let lastPct = -1;
    // the rail only exists on very wide screens: on a phone there is nothing to update
    const wide = window.matchMedia("(min-width: 1440px)");
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!wide.matches || document.hidden) return;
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
      const pct = Math.round(u * 100);
      if (pct !== lastPct) {
        lastPct = pct;
        if (dist.current) dist.current.textContent = `${pct}%`;
      }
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
          <p className="text-[0.56rem] uppercase tracking-[0.28em] text-mist/60">Step</p>
          <span ref={idx} className="text-sm tabular-nums text-white">
            01 / 09
          </span>
        </div>
        <div>
          <p className="text-[0.56rem] uppercase tracking-[0.28em] text-mist/60">Section</p>
          <span ref={zone} className="text-[0.78rem] leading-tight text-cyan">
            Your birth chart
          </span>
        </div>
        <div>
          <p className="text-[0.56rem] uppercase tracking-[0.28em] text-mist/60">Explored</p>
          <span ref={dist} className="text-sm tabular-nums text-white">
            0%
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
