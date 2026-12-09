"use client";

import { useEffect, useState } from "react";

/** round trig output so server and browser agree to the last digit */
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

/** Interactive Vastu compass: tap a direction to see what it governs. */
export default function VastuCompass({ directions }: { directions: readonly Dir[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => setI((x) => (x + 1) % directions.length), 4200);
    return () => clearInterval(id);
  }, [paused, directions.length]);

  const cur = directions[i];
  const bearing = BEARING[cur.dir] ?? 0;

  return (
    <div
      className="relative mx-auto aspect-square w-full max-w-[34rem]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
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
        <g className="animate-spin-slow" style={{ transformOrigin: "200px 200px" }}>
          <circle cx="200" cy="200" r="118" stroke="#5aa9ff" strokeOpacity=".4" />
          <rect x="116" y="116" width="168" height="168" stroke="#9d6bff" strokeOpacity=".5" />
          <rect x="116" y="116" width="168" height="168" stroke="#2ee6ff" strokeOpacity=".4" transform="rotate(45 200 200)" />
        </g>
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
        {/* needle */}
        <g
          style={{
            transformOrigin: "200px 200px",
            transform: `rotate(${bearing}deg)`,
            transition: "transform 1.1s cubic-bezier(.2,.8,.2,1)",
          }}
        >
          <path d="M200 52 L208 200 L200 190 L192 200 Z" fill="url(#vc-g)" opacity=".95" />
          <circle cx="200" cy="52" r="5" fill="#fff" />
        </g>
      </svg>

      {/* direction nodes */}
      {directions.map((d, k) => {
        const a = ((BEARING[d.dir] ?? 0) * Math.PI) / 180;
        const x = r2(50 + 41.5 * Math.sin(a));
        const y = r2(50 - 41.5 * Math.cos(a));
        const on = k === i;
        return (
          <button
            key={d.dir}
            type="button"
            onClick={() => setI(k)}
            aria-label={`${d.dir}: ${d.tip}`}
            aria-pressed={on}
            style={{ left: `${x}%`, top: `${y}%` }}
            className={`absolute flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border text-[0.7rem] font-bold tracking-wider transition-all duration-500 md:h-12 md:w-12 md:text-xs ${
              on
                ? "scale-110 border-cyan bg-gradient-to-br from-cyan to-violet text-[#05031a] shadow-[0_0_30px_4px_rgba(46,230,255,0.65)]"
                : "border-white/25 bg-[#080621]/90 text-white hover:border-cyan hover:text-cyan"
            }`}
          >
            {SHORT[d.dir]}
          </button>
        );
      })}

      {/* readout */}
      <div className="absolute inset-[24%] flex flex-col items-center justify-center rounded-full border border-white/10 bg-[#05041c]/75 p-4 text-center shadow-[0_0_70px_-10px_rgba(157,107,255,0.75)] backdrop-blur-xl">
        <p className="text-[0.6rem] font-bold uppercase tracking-[0.28em] text-cyan md:text-[0.66rem]">{cur.ruler}</p>
        <p key={cur.dir} className="mt-1 font-display text-xl font-semibold text-white md:text-3xl">
          {cur.dir}
        </p>
        <p className="mt-2 hidden max-w-[15rem] text-[0.78rem] leading-snug text-mist/90 sm:block md:text-[0.86rem]">
          {cur.tip}
        </p>
      </div>
    </div>
  );
}
