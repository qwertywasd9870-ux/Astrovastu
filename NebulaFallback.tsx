"use client";

import { useEffect, useMemo, useRef } from "react";

/**
 * A hand-painted neon-galaxy backdrop with zero WebGL: used on devices that can't
 * (or shouldn't) run the 3D scene, and as the first paint while the 3D scene boots.
 * One 2D-canvas galaxy (drawn once), three drifting gas blooms, a twinkling star field.
 */

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function drawGalaxy(c: HTMLCanvasElement, dots: number) {
  const S = c.width;
  const g = c.getContext("2d");
  if (!g) return;
  const r = rng(7);
  const cx = S / 2;
  const R = S * 0.46;
  g.clearRect(0, 0, S, S);
  g.globalCompositeOperation = "lighter";
  // soft body glow
  const body = g.createRadialGradient(cx, cx, 0, cx, cx, R);
  body.addColorStop(0, "rgba(150,230,255,0.55)");
  body.addColorStop(0.12, "rgba(110,150,255,0.30)");
  body.addColorStop(0.45, "rgba(110,70,255,0.14)");
  body.addColorStop(1, "rgba(40,70,255,0)");
  g.fillStyle = body;
  g.fillRect(0, 0, S, S);
  const cols = ["170,240,255", "120,200,255", "140,110,255", "190,150,255", "80,120,255", "255,255,255"];
  for (let i = 0; i < dots; i++) {
    const rr = Math.pow(r(), 1.45) * R;
    const arm = (i % 3) * ((Math.PI * 2) / 3);
    const th = arm + (rr / R) * 6.8;
    const spread = Math.pow(r(), 3) * (r() < 0.5 ? -1 : 1) * 0.36 * rr;
    const spread2 = Math.pow(r(), 3) * (r() < 0.5 ? -1 : 1) * 0.36 * rr;
    const x = cx + Math.cos(th) * rr + spread;
    const y = cx + Math.sin(th) * rr + spread2;
    const t = rr / R;
    const ci = t < 0.15 ? 0 : t < 0.45 ? 1 + Math.floor(r() * 2) : 2 + Math.floor(r() * 3);
    const white = r() < 0.06;
    const a = (white ? 0.9 : 0.25 + r() * 0.5) * (t < 0.2 ? 0.5 : 1);
    g.fillStyle = `rgba(${white ? cols[5] : cols[ci]},${a.toFixed(2)})`;
    const sz = r() < 0.05 ? 2 : 1;
    g.fillRect(x, y, sz, sz);
  }
  g.globalCompositeOperation = "source-over";
}

export default function NebulaFallback({ animate }: { animate: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const galaxy = useRef<HTMLCanvasElement>(null);
  const gas = useRef<HTMLDivElement>(null);

  const stars = useMemo(() => {
    const r = rng(42);
    const mk = (n: number, maxA: number) =>
      Array.from({ length: n }, () => {
        const col = ["255,255,255", "190,225,255", "175,160,255", "120,230,255"][Math.floor(r() * 4)];
        return `${(r() * 100).toFixed(2)}vw ${(r() * 160).toFixed(2)}vh 0 0 rgba(${col},${(0.35 + r() * maxA).toFixed(2)})`;
      }).join(",");
    return { a: mk(90, 0.6), b: mk(46, 0.5), c: mk(18, 0.5) };
  }, []);

  useEffect(() => {
    if (galaxy.current) drawGalaxy(galaxy.current, 9000);
  }, []);

  // depth: the galaxy recedes and the gas blooms as the page scrolls (cheap: transform/opacity only)
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const d = Math.min(1, window.scrollY / max);
      if (galaxy.current) {
        galaxy.current.style.opacity = String(Math.max(0.12, 1 - d * 4.2));
        galaxy.current.style.setProperty("--gs", String(1 - Math.min(0.35, d * 1.6)));
      }
      if (gas.current) gas.current.style.opacity = String(0.55 + Math.min(0.45, d * 1.6));
      if (root.current) root.current.style.setProperty("--shift", `${(-d * 18).toFixed(2)}vh`);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const play = animate ? "running" : "paused";

  return (
    <div ref={root} className="absolute inset-0 overflow-hidden bg-[#03020c]" style={{ ["--shift" as string]: "0vh" }}>
      <div
        ref={gas}
        className="absolute inset-[-20%] [transform:translate3d(0,var(--shift),0)]"
        style={{
          opacity: 0.45,
          background:
            "radial-gradient(38% 30% at 22% 28%, rgba(96,64,255,.85), transparent 70%)," +
            "radial-gradient(34% 28% at 78% 20%, rgba(30,120,255,.7), transparent 70%)," +
            "radial-gradient(40% 32% at 70% 72%, rgba(168,70,255,.68), transparent 72%)," +
            "radial-gradient(30% 24% at 28% 80%, rgba(20,200,255,.5), transparent 70%)," +
            "radial-gradient(60% 50% at 50% 50%, rgba(20,30,140,.5), transparent 75%)",
          animation: "nebula-drift 46s ease-in-out infinite alternate",
          animationPlayState: play,
          filter: "blur(18px)",
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(22% 18% at 88% 40%, rgba(90,40,255,.35), transparent 70%), radial-gradient(24% 20% at 8% 62%, rgba(0,170,255,.22), transparent 70%)",
          mixBlendMode: "screen",
        }}
      />
      {/* stars */}
      <div className="absolute inset-0 [transform:translate3d(0,var(--shift),0)]">
        <i className="absolute left-0 top-0 h-px w-px rounded-full" style={{ boxShadow: stars.a, animation: "twinkle 5s ease-in-out infinite", animationPlayState: play }} />
        <i className="absolute left-0 top-0 h-[2px] w-[2px] rounded-full" style={{ boxShadow: stars.b, animation: "twinkle 7s ease-in-out -2s infinite", animationPlayState: play }} />
        <i className="absolute left-0 top-0 h-[3px] w-[3px] rounded-full" style={{ boxShadow: stars.c, animation: "twinkle 9s ease-in-out -4s infinite", animationPlayState: play }} />
      </div>
      {/* galaxy: right of the headline on wide screens, behind it on phones */}
      <div className="absolute right-[-22vmin] top-[4vh] aspect-square w-[min(125vmin,980px)] max-md:right-1/2 max-md:top-[12vh] max-md:w-[135vmin] max-md:translate-x-1/2">
        <canvas
          ref={galaxy}
          width={820}
          height={820}
          className="h-full w-full [transform:rotate(0deg)_scale(var(--gs,1))]"
          style={{ animation: "galaxy-spin 240s linear infinite", animationPlayState: play, transition: "opacity .3s" }}
        />
      </div>
    </div>
  );
}
