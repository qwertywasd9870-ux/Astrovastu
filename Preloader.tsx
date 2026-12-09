import { useEffect } from "react";
import { boot } from "@/lib/boot";

const LABELS = ["Charting the sky", "Waking the nebula", "Aligning the planets", "Opening the heavens"];
/** the veil never flashes: it stays at least this long, and gives up waiting after MAX */
const MIN = 1900;
const MAX = 12000;

/**
 * Drives the loading veil that lives in index.html (so it is on screen from the very first byte, before any
 * JavaScript has run). The veil is the *only* thing shown while the 3D scene boots: no placeholder
 * picture of the galaxy ever appears. When the scene reports ready the bar completes and the veil dissolves
 * as if we were flying through it.
 */
export default function Preloader() {
  useEffect(() => {
    const el = document.getElementById("boot");
    if (!el) {
      boot.sceneReady();
      boot.reveal();
      return;
    }
    const bar = el.querySelector<HTMLElement>(".boot-bar i");
    const label = el.querySelector<HTMLElement>(".boot-label");
    const t0 = performance.now();
    let p = 0;
    let finishing = false;
    let shown = -1;
    let raf = 0;
    const timers: number[] = [];

    const tick = () => {
      const t = performance.now() - t0;
      const target = finishing ? 1 : Math.min(0.9, 1 - Math.exp(-t / 2600));
      p += (target - p) * 0.07;
      if (bar) bar.style.transform = `scaleX(${p.toFixed(4)})`;
      const idx = Math.min(LABELS.length - 1, Math.floor(p * LABELS.length * 1.05));
      if (idx !== shown && label) {
        shown = idx;
        label.textContent = LABELS[idx];
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const lift = () => {
      if (finishing) return;
      finishing = true;
      timers.push(
        window.setTimeout(() => {
          boot.reveal();
          el.classList.add("boot-out");
          timers.push(
            window.setTimeout(() => {
              cancelAnimationFrame(raf);
              el.remove();
            }, 1500),
          );
        }, 450),
      );
    };

    const fonts = Promise.race([
      document.fonts?.ready ?? Promise.resolve(),
      new Promise((r) => window.setTimeout(r, 3000)),
    ]);

    const off = boot.onScene(() => {
      const wait = Math.max(0, MIN - (performance.now() - t0));
      timers.push(window.setTimeout(() => fonts.then(lift), wait));
    });
    timers.push(
      window.setTimeout(() => {
        boot.sceneReady();
        lift();
      }, MAX),
    );

    return () => {
      off();
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
    };
  }, []);

  return null;
}
