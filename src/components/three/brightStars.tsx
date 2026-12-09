
import * as THREE from "three";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { pick, sample, U } from "./path";

type MotionRef = React.RefObject<number>;

/* ------------------------------------------------------------------ */
/* Bright stars with diffraction spikes                                 */
/* ------------------------------------------------------------------ */

let cachedSpike: THREE.CanvasTexture | null = null;
export function useSpikeTexture() {
  return useMemo(() => {
    if (cachedSpike) return cachedSpike;
    const S = 256;
    const c = document.createElement("canvas");
    c.width = c.height = S;
    const g = c.getContext("2d")!;
    const h = S / 2;
    const rg = g.createRadialGradient(h, h, 0, h, h, h * 0.35);
    rg.addColorStop(0, "rgba(255,255,255,1)");
    rg.addColorStop(0.25, "rgba(255,255,255,0.55)");
    rg.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = rg;
    g.fillRect(0, 0, S, S);
    for (const [ang, len, w] of [
      [0, 1, 3],
      [Math.PI / 2, 1, 3],
      [Math.PI / 4, 0.45, 2],
      [-Math.PI / 4, 0.45, 2],
    ] as const) {
      g.save();
      g.translate(h, h);
      g.rotate(ang);
      const lg = g.createLinearGradient(-h * len, 0, h * len, 0);
      lg.addColorStop(0, "rgba(255,255,255,0)");
      lg.addColorStop(0.5, "rgba(255,255,255,0.95)");
      lg.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = lg;
      g.fillRect(-h * len, -w / 2, h * len * 2, w);
      g.restore();
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    cachedSpike = t;
    return t;
  }, []);
}

const STARS: { u: number; at: [number, number, number]; size: number; color: string }[] = [
  { u: U(1.2), at: [30, 6, 14], size: 6, color: "#bfe9ff" },
  { u: U(2.2), at: [30, 4, -12], size: 7, color: "#c9a4ff" },
  { u: U(3.0), at: [26, 5, 9], size: 6, color: "#9fd8ff" },
  { u: U(3.5), at: [36, -2, 14], size: 8, color: "#7ff0ff" },
  { u: U(4.1), at: [28, 6, -9], size: 6.5, color: "#bfe9ff" },
  { u: U(4.6), at: [40, 3, 18], size: 9, color: "#d6c4ff" },
  { u: U(5.1), at: [30, -5, -14], size: 7, color: "#a9b8ff" },
  { u: U(5.5), at: [34, 8, 6], size: 8, color: "#7ff0ff" },
  { u: U(5.9), at: [26, -3, -10], size: 6.5, color: "#c9a4ff" },
  { u: U(7.1), at: [36, 12, -18], size: 8, color: "#7ff0ff" },
  { u: U(7.7), at: [70, 16, 30], size: 9, color: "#d6c4ff" },
];

export function BrightStars({ motion, count }: { motion: MotionRef; count: number }) {
  const tex = useSpikeTexture();
  const refs = useRef<(THREE.Sprite | null)[]>([]);
  const list = useMemo(() => pick(STARS, count), [count]);
  const pts = useMemo(
    () =>
      list.map((s) => {
        const f = sample(s.u);
        return f.pos.clone().addScaledVector(f.fwd, s.at[0]).addScaledVector(f.right, s.at[2]).addScaledVector(f.up, s.at[1]);
      }),
    [list],
  );
  useFrame((st) => {
    const t = st.clock.elapsedTime * (motion.current ?? 1);
    refs.current.forEach((sp, i) => {
      if (!sp) return;
      const k = 1 + Math.sin(t * (0.8 + i * 0.13) + i * 2) * 0.1;
      sp.scale.setScalar(list[i].size * k);
    });
  });
  return (
    <>
      {list.map((s, i) => (
        <sprite
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          position={pts[i]}
          scale={[s.size, s.size, 1]}
          renderOrder={4}
        >
          <spriteMaterial
            map={tex}
            color={s.color}
            transparent
            opacity={0.78}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </sprite>
      ))}
    </>
  );
}

