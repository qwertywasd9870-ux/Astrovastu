
import { useCallback, useEffect, useRef, useState } from "react";
import { U, journey } from "@/lib/journey";
import { usePathname } from "@/lib/nav";
import { targetProgress } from "@/lib/progress";
import { boot } from "@/lib/boot";
import { detectTier, type TierName } from "@/lib/quality";
import NebulaFallback from "./NebulaFallback";
import GalaxyCanvas from "./three/GalaxyCanvas";

/**
 * Fixed, full-viewport cosmic backdrop. Every page scrolls over it.
 *
 * - Picks a render tier from the device (see lib/quality) and can step it down at runtime.
 * - The 3D scene is mounted from the very first frame, under the loading veil (see Preloader), and the veil only
 *   lifts once it is running. There is deliberately NO placeholder image that later swaps to 3D.
 * - The painted CSS/2D nebula is used only on devices that genuinely cannot run WebGL.
 * - A soft veil deepens as we dive in so copy always stays crisp, then clears for the finale.
 */
export default function GalaxyBackground() {
  const veil = useRef<HTMLDivElement>(null);
  const warp = useRef<HTMLDivElement>(null);
  const [det] = useState(detectTier);
  const [tier, setTier] = useState<TierName>(det.tier);
  const pathname = usePathname();
  const path = useRef(pathname);
  path.current = pathname;

  const onReady = useCallback(() => boot.sceneReady(), []);
  const onTier = useCallback((t: TierName) => {
    setTier(t);
    // a device that cannot hold the 3D scene falls back to the painted sky: that is a scene change, not a flash
    if (t === "static") boot.sceneReady();
  }, []);

  useEffect(() => {
    document.documentElement.dataset.tier = tier;
  }, [tier]);

  // no WebGL at all: nothing to wait for
  useEffect(() => {
    if (det.tier === "static") boot.sceneReady();
  }, [det.tier]);

  // static tier has no camera rig: drive the journey (captions, HUD, veil) from scroll instead
  useEffect(() => {
    if (tier !== "static") return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const target = targetProgress(path.current);
      const prev = journey.u;
      journey.u += (target - journey.u) * (1 - Math.exp(-3 * dt));
      journey.vel = (journey.u - prev) / Math.max(dt, 0.001);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [tier]);

  useEffect(() => {
    let raf = 0;
    let vo = -1;
    let wo = -1;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (document.hidden) return;
      const u = journey.u;
      // deepest while we are inside the nebula reading, lifting for the finale so the stars can shine
      const inside = Math.min(1, u / U(5));
      const finale = Math.min(1, Math.max(0, (u - U(6.2)) / (U(7.6) - U(6.2))));
      const v = (0.5 + 0.5 * inside) * (1 - 0.7 * finale);
      const w = Math.min(0.55, Math.abs(journey.vel) * 2.4);
      // only touch the DOM when a value really moved: a full-screen layer that restyles every frame costs the compositor
      if (veil.current && Math.abs(v - vo) > 0.004) {
        vo = v;
        veil.current.style.opacity = v.toFixed(3);
      }
      if (warp.current && Math.abs(w - wo) > 0.01) {
        wo = w;
        warp.current.style.opacity = w.toFixed(2);
        warp.current.style.visibility = w < 0.02 ? "hidden" : "visible";
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  return (
    <div aria-hidden className="bg-stage pointer-events-none fixed inset-0 z-0 bg-[#03020c]">
      {tier === "static" ? (
        <NebulaFallback animate={!reduced} />
      ) : (
        <div className="absolute inset-0">
          <GalaxyCanvas tier={tier} forced={det.forced} onTier={onTier} onReady={onReady} />
        </div>
      )}
      {/* colour grade + vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(3,2,12,0.6)_100%)]" />
      <div className="absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-[#03020c]/80 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#03020c]/70 to-transparent" />
      {/* depth veil: calms the cosmos a little more the deeper we go, so type stays crisp */}
      <div
        ref={veil}
        className="absolute inset-0"
        style={{ background: "linear-gradient(180deg, rgba(3,2,14,.16), rgba(4,3,20,.30) 55%, rgba(3,2,14,.2))" }}
      />
      {/* warp tint while scrolling fast */}
      <div
        ref={warp}
        className="absolute inset-0 opacity-0"
        style={{ visibility: "hidden", background: "radial-gradient(ellipse at center, transparent 35%, rgba(70,90,255,.16) 100%)" }}
      />
    </div>
  );
}
