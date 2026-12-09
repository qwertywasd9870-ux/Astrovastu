import { useCallback, useEffect, useRef, useState } from "react";

/** round trig output so every render agrees to the last digit */
const r2 = (n: number) => Math.round(n * 100) / 100;

type Dir = { dir: string; ruler: string; tip: string };

// compass bearing (degrees clockwise from North) for each direction
const BEARING: Record<string, number> = {
  North: 0,
  "North-East": 45,
  East: 90,
  "South-East": 135,
  South: 180,
  "South-West": 225,
  West: 270,
  "North-West": 315,
};
const SHORT: Record<string, string> = {
  North: "N",
  "North-East": "NE",
  East: "E",
  "South-East": "SE",
  South: "S",
  "South-West": "SW",
  West: "W",
  "North-West": "NW",
};

const norm = (a: number) => ((a % 360) + 360) % 360;
/** signed shortest rotation (degrees) from a to b */
const shortest = (a: number, b: number) => {
  let d = (b - a) % 360;
  if (d > 180) d -= 360;
  if (d < -180) d += 360;
  return d;
};

/**
 * Interactive Vastu compass. Grab the dial and turn it: the direction that arrives under the marker at the top
 * is the one described in the centre. Let go and it settles (with a little momentum) onto the nearest direction.
 * Mouse, touch and keyboard (← →) all work; tapping a direction swings it to the top.
 *
 * The dial is animated by writing straight to the DOM from rAF (only while it is moving), so dragging never
 * re-renders React and stays smooth on modest phones and laptops.
 */
export default function VastuCompass({ directions }: { directions: readonly Dir[] }) {
  const [i, setI] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const dial = useRef<SVGGElement>(null);
  const nodes = useRef<(HTMLButtonElement | null)[]>([]);

  const st = useRef({
    theta: -(BEARING[directions[0].dir] ?? 0), // dial rotation, degrees clockwise
    target: -(BEARING[directions[0].dir] ?? 0),
    raf: 0,
    dragging: false,
    moved: false,
    pid: -1,
    sx: 0,
    sy: 0,
    prevA: 0,
    prevT: 0,
    vel: 0,
    touched: 0,
    hover: false,
    visible: true,
    cur: 0,
  });

  const apply = useCallback(() => {
    const s = st.current;
    dial.current?.setAttribute("transform", `rotate(${r2(s.theta)} 200 200)`);
    directions.forEach((d, k) => {
      const el = nodes.current[k];
      if (!el) return;
      const a = (((BEARING[d.dir] ?? 0) + s.theta) * Math.PI) / 180;
      el.style.left = `${r2(50 + 41.5 * Math.sin(a))}%`;
      el.style.top = `${r2(50 - 41.5 * Math.cos(a))}%`;
    });
    // whichever direction is nearest the top marker is the selected one
    const bearing = norm(Math.round(norm(-s.theta) / 45) * 45);
    const idx = directions.findIndex((d) => (BEARING[d.dir] ?? 0) === bearing);
    if (idx >= 0 && idx !== s.cur) {
      s.cur = idx;
      setI(idx);
    }
  }, [directions]);

  const kick = useCallback(() => {
    const s = st.current;
    if (s.raf) return;
    const tick = () => {
      if (s.dragging) {
        s.raf = 0;
        return;
      }
      const d = s.target - s.theta;
      if (Math.abs(d) < 0.04) {
        s.theta = s.target;
        apply();
        s.raf = 0;
        return;
      }
      s.theta += d * 0.15;
      apply();
      s.raf = requestAnimationFrame(tick);
    };
    s.raf = requestAnimationFrame(tick);
  }, [apply]);

  /** swing the dial so that direction `k` sits at the top, the short way round */
  const goTo = useCallback(
    (k: number) => {
      const s = st.current;
      s.touched = Date.now();
      const want = -(BEARING[directions[k].dir] ?? 0);
      s.target = s.theta + shortest(s.theta, want);
      kick();
    },
    [directions, kick],
  );

  useEffect(() => {
    apply();
    const s = st.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(([e]) => (s.visible = e.isIntersecting), { threshold: 0.2 });
    if (root.current) io.observe(root.current);
    // until the visitor takes hold of it, the dial turns itself one direction at a time
    const id = reduced
      ? 0
      : window.setInterval(() => {
          if (s.dragging || s.hover || !s.visible || document.hidden || Date.now() - s.touched < 7000) return;
          s.target -= 45;
          kick();
        }, 4200);
    return () => {
      io.disconnect();
      clearInterval(id);
      cancelAnimationFrame(s.raf);
      s.raf = 0;
    };
  }, [apply, kick]);

  const angleOf = (e: React.PointerEvent) => {
    const r = root.current!.getBoundingClientRect();
    return (Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180) / Math.PI;
  };

  const onDown = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const s = st.current;
    s.dragging = true;
    s.moved = false;
    s.pid = e.pointerId;
    s.sx = e.clientX;
    s.sy = e.clientY;
    s.prevA = angleOf(e);
    s.prevT = performance.now();
    s.vel = 0;
    s.touched = Date.now();
    s.target = s.theta;
  };
  const onMove = (e: React.PointerEvent) => {
    const s = st.current;
    if (!s.dragging || e.pointerId !== s.pid) return;
    if (!s.moved) {
      if (Math.hypot(e.clientX - s.sx, e.clientY - s.sy) < 5) return;
      s.moved = true;
      try {
        root.current?.setPointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
      s.prevA = angleOf(e);
      s.prevT = performance.now();
    }
    const a = angleOf(e);
    const now = performance.now();
    const d = shortest(s.prevA, a);
    s.theta += d;
    s.vel = s.vel * 0.6 + (d / Math.max(1, now - s.prevT)) * 0.4;
    s.prevA = a;
    s.prevT = now;
    apply();
  };
  const onUp = (e: React.PointerEvent) => {
    const s = st.current;
    if (!s.dragging || e.pointerId !== s.pid) return;
    s.dragging = false;
    s.touched = Date.now();
    if (s.moved) {
      const fling = Math.max(-135, Math.min(135, s.vel * 160));
      s.target = Math.round((s.theta + fling) / 45) * 45;
      kick();
    }
  };
  const onKey = (e: React.KeyboardEvent) => {
    const s = st.current;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") s.target = Math.round(s.target / 45) * 45 - 45;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") s.target = Math.round(s.target / 45) * 45 + 45;
    else return;
    e.preventDefault();
    s.touched = Date.now();
    kick();
  };

  const cur = directions[i];

  return (
    <div className="mx-auto w-full max-w-[34rem]">
      <div
        ref={root}
        role="slider"
        tabIndex={0}
        aria-label="Vastu compass. Drag to turn, or use the arrow keys."
        aria-valuetext={`${cur.dir}: ${cur.tip}`}
        aria-valuemin={0}
        aria-valuemax={directions.length - 1}
        aria-valuenow={i}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onKeyDown={onKey}
        onMouseEnter={() => (st.current.hover = true)}
        onMouseLeave={() => (st.current.hover = false)}
        className="relative aspect-square w-full cursor-grab touch-none select-none rounded-full outline-none focus-visible:ring-2 focus-visible:ring-cyan/70 active:cursor-grabbing"
      >
        {/* neon dial */}
        <svg viewBox="0 0 400 400" className="absolute inset-0 h-full w-full" aria-hidden fill="none">
          <defs>
            <linearGradient id="vc-g" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#2ee6ff" />
              <stop offset="1" stopColor="#9d6bff" />
            </linearGradient>
            <radialGradient id="vc-fill" cx="50%" cy="50%" r="50%">
              <stop offset="0" stopColor="#1a1660" stopOpacity=".55" />
              <stop offset="1" stopColor="#05041c" stopOpacity=".65" />
            </radialGradient>
          </defs>
          <circle cx="200" cy="200" r="192" fill="url(#vc-fill)" stroke="url(#vc-g)" strokeWidth="1.2" opacity=".95" />
          <circle cx="200" cy="200" r="150" stroke="url(#vc-g)" strokeOpacity=".35" strokeDasharray="2 6" />
          {/* everything on this group turns with the drag */}
          <g ref={dial}>
            <circle cx="200" cy="200" r="118" stroke="#5aa9ff" strokeOpacity=".4" />
            <rect x="116" y="116" width="168" height="168" stroke="#9d6bff" strokeOpacity=".5" />
            <rect x="116" y="116" width="168" height="168" stroke="#2ee6ff" strokeOpacity=".4" transform="rotate(45 200 200)" />
            {Array.from({ length: 72 }).map((_, k) => {
              const a = (k / 72) * Math.PI * 2;
              const long = k % 9 === 0;
              const r1 = long ? 172 : 180;
              return (
                <line
                  key={k}
                  x1={r2(200 + Math.sin(a) * r1)}
                  y1={r2(200 - Math.cos(a) * r1)}
                  x2={r2(200 + Math.sin(a) * 190)}
                  y2={r2(200 - Math.cos(a) * 190)}
                  stroke={long ? "#2ee6ff" : "#8fa0ff"}
                  strokeOpacity={long ? 0.9 : 0.35}
                  strokeWidth={long ? 1.6 : 1}
                />
              );
            })}
          </g>
          {/* the fixed marker the dial turns beneath */}
          <path d="M200 40 L211 18 L189 18 Z" fill="url(#vc-g)" />
          <path d="M200 44 L200 98" stroke="url(#vc-g)" strokeWidth="1.4" strokeDasharray="2 4" opacity=".8" />
          <circle cx="200" cy="200" r="3.5" fill="#fff" opacity=".85" />
        </svg>

        {/* direction nodes: they ride the dial, but stay upright */}
        {directions.map((d, k) => {
          const on = k === i;
          return (
            <button
              key={d.dir}
              ref={(el) => {
                nodes.current[k] = el;
              }}
              type="button"
              onClick={() => {
                if (!st.current.moved) goTo(k);
              }}
              aria-label={`${d.dir}: ${d.tip}`}
              aria-pressed={on}
              tabIndex={-1}
              className={`absolute flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border text-[0.7rem] font-bold tracking-wider transition-[transform,background-color,border-color,box-shadow,color] duration-300 md:h-12 md:w-12 md:text-xs ${
                on
                  ? "scale-125 border-cyan bg-gradient-to-br from-cyan to-violet text-[#05031a] shadow-[0_0_30px_4px_rgba(46,230,255,0.65)]"
                  : "border-white/25 bg-[#080621]/90 text-white hover:border-cyan hover:text-cyan"
              }`}
            >
              {SHORT[d.dir]}
            </button>
          );
        })}

        {/* readout */}
        <div className="pointer-events-none absolute inset-[24%] flex flex-col items-center justify-center rounded-full border border-white/10 bg-[#05041c]/80 p-4 text-center shadow-[0_0_70px_-10px_rgba(157,107,255,0.75)]">
          <p className="text-[0.6rem] font-bold uppercase tracking-[0.28em] text-cyan md:text-[0.66rem]">{cur.ruler}</p>
          <p key={cur.dir} className="mt-1 font-display text-xl font-semibold text-white md:text-3xl">
            {cur.dir}
          </p>
          <p className="mt-2 hidden max-w-[15rem] text-[0.78rem] leading-snug text-mist/90 sm:block md:text-[0.86rem]">{cur.tip}</p>
        </div>
      </div>

      <p className="mt-5 flex items-center justify-center gap-2 text-center font-mono text-[0.66rem] uppercase tracking-[0.26em] text-mist/70">
        <span aria-hidden className="text-cyan">↻</span> Drag the dial to turn it
      </p>
      <p className="mt-3 text-center text-sm leading-snug text-mist/90 sm:hidden">{cur.tip}</p>
    </div>
  );
}
