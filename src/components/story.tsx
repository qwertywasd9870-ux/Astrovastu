
import { useEffect, useRef, type ReactNode } from "react";
import { LAST, journey } from "@/lib/journey";

/** Mono "chapter" label with a hairline: the Aurelius-style wayfinding mark. */
export function ChapterLabel({ n, children }: { n: string; children: ReactNode }) {
  return (
    <p className="flex items-center gap-4 font-mono text-[0.72rem] font-medium uppercase tracking-[0.3em] text-cyan">
      <span className="text-white">{n}</span>
      <span className="h-px w-10 bg-gradient-to-r from-cyan to-transparent" />
      <span>{children}</span>
    </p>
  );
}

/**
 * A full-height scene that stays pinned while the camera flies.
 * `height` is how much scroll the flight gets (in viewport heights).
 */
export function Pinned({ height = 140, children, className = "" }: { height?: number; children: ReactNode; className?: string }) {
  return (
    <div style={{ height: `${height}svh` }} className="relative">
      <div className={`sticky top-0 flex h-[100svh] items-center ${className}`}>{children}</div>
    </div>
  );
}

export type Line = { from: number; to: number; node: ReactNode };

/**
 * Cross-fading captions driven by the camera's position along the flight.
 * Writes straight to the DOM from rAF, so scrolling never re-renders React.
 */
export function Captions({ lines, className = "" }: { lines: Line[]; className?: string }) {
  const els = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    let raf = 0;
    // animating a blur filter on live text is the costliest thing a caption can do on a phone: touch gets opacity + lift only
    const touch = window.matchMedia("(pointer: coarse)").matches;
    const last: { o: string; t: string; f: string; v: string }[] = lines.map(() => ({ o: "", t: "", f: "", v: "" }));
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (document.hidden) return;
      const idx = journey.u * LAST;
      lines.forEach((l, i) => {
        const el = els.current[i];
        if (!el) return;
        const fade = Math.min(0.14, (l.to - l.from) * 0.3);
        const a = Math.min(1, Math.max(0, (idx - l.from) / fade)) * Math.min(1, Math.max(0, (l.to - idx) / fade));
        const k = idx < (l.from + l.to) / 2 ? 1 - a : -(1 - a);
        const c = last[i];
        const o = a.toFixed(3);
        const t = `translate3d(0, ${(k * 34).toFixed(1)}px, 0)`;
        const f = !touch && a < 0.98 ? `blur(${((1 - a) * 8).toFixed(1)}px)` : "none";
        const v = a < 0.003 ? "hidden" : "visible";
        // a caption that is fully on or fully off costs nothing: only touch styles that changed
        if (v === "hidden" && c.v === "hidden") return;
        if (c.o !== o) el.style.opacity = c.o = o;
        if (c.t !== t) el.style.transform = c.t = t;
        if (c.f !== f) el.style.filter = c.f = f;
        if (c.v !== v) el.style.visibility = c.v = v;
      });
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [lines]);

  return (
    <div className={`relative ${className}`}>
      {lines.map((l, i) => (
        <div
          key={i}
          ref={(el) => {
            els.current[i] = el;
          }}
          className="absolute inset-0 will-change-transform"
          style={{ opacity: 0, visibility: "hidden" }}
        >
          {l.node}
        </div>
      ))}
    </div>
  );
}

/** Small live telemetry readout, e.g. "C/2026 · 41 km/s". */
export function Telemetry({ items }: { items: [string, string][] }) {
  return (
    <dl className="telemetry flex flex-wrap gap-x-8 gap-y-3 font-mono text-[0.68rem] uppercase tracking-[0.22em]">
      {items.map(([k, v]) => (
        <div key={k}>
          <dt className="text-mist/55">{k}</dt>
          <dd className="mt-1 text-white">{v}</dd>
        </div>
      ))}
    </dl>
  );
}
