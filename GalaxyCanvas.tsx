"use client";

import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Component, type ReactNode, useEffect, useMemo, useRef } from "react";
import { usePathname } from "next/navigation";
import { Galaxy, Nebulae, Stars } from "./particles";
import { Kundli, Mandala, Orrery, Zodiac } from "./objects";

/**
 * Scroll-driven flight path. `u` (0..1) is the position along the cosmic journey:
 *   0.00  Hero            : Navagraha orrery with the galaxy behind
 *   0.15  Benefits        : passing the orrery
 *   0.45  Services        : flying through the spiral galaxy
 *   0.62  Vastu           : the Vastu Purusha Mandala
 *   0.82  Testimonials    : zodiac armillary
 *   1.00  Booking         : Kundli chart
 * Each route owns a segment of that journey, so navigating between pages
 * produces a smooth cinematic fly-through.
 */
const ROUTE_RANGE: Record<string, [number, number]> = {
  "/": [0, 1],
  "/about": [0.68, 0.9],
  "/services": [0.08, 0.36],
  "/vastu-tips": [0.5, 0.68],
  "/testimonials": [0.3, 0.5],
  "/faq": [0.84, 0.98],
  "/contact": [0.9, 1],
};

function rangeFor(path: string): [number, number] {
  if (ROUTE_RANGE[path]) return ROUTE_RANGE[path];
  const key = Object.keys(ROUTE_RANGE).find((k) => k !== "/" && path.startsWith(k));
  return key ? ROUTE_RANGE[key] : [0, 1];
}

function Rig({ range, motion }: { range: React.RefObject<[number, number]>; motion: React.RefObject<number> }) {
  const { camera, size } = useThree();
  const st = useRef({ u: 0, px: 0, py: 0, tx: 0, ty: 0 });
  const look = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      st.current.tx = (e.clientX / window.innerWidth) * 2 - 1;
      st.current.ty = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useFrame((_, dt) => {
    const s = st.current;
    const el = document.documentElement;
    const max = Math.max(1, el.scrollHeight - window.innerHeight);
    const p = THREE.MathUtils.clamp(window.scrollY / max, 0, 1);
    const [a, b] = range.current;
    const target = a + (b - a) * p;
    s.u = THREE.MathUtils.damp(s.u, target, 2.4, Math.min(dt, 0.05));
    s.px = THREE.MathUtils.damp(s.px, s.tx, 2, dt);
    s.py = THREE.MathUtils.damp(s.py, s.ty, 2, dt);

    const u = s.u;
    const narrow = Math.min(1, size.width / size.height);
    const z = 18 - 123 * u;
    const x = (-Math.sin(u * 7) * 2.5 + s.px * 0.9) * narrow;
    const y = 1.5 + Math.sin(u * 5 + 1) * 1.0 + s.py * 0.5;
    camera.position.set(x, y, z);
    look.set(x * 0.3 - s.px * 0.5, y * 0.55, z - 20);
    camera.lookAt(look);
    camera.rotateZ(Math.sin(u * 4) * 0.04 - s.px * 0.015 * (motion.current ?? 1));
  });
  return null;
}

function Range({ z, ahead = 26, behind = 30, children }: { z: number; ahead?: number; behind?: number; children: ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ camera }) => {
    if (!ref.current) return;
    const cz = camera.position.z;
    ref.current.visible = cz < z + ahead && cz > z - behind;
  });
  return <group ref={ref}>{children}</group>;
}

function Scene({ motion }: { motion: React.RefObject<number> }) {
  const range = useRef<[number, number]>([0, 1]);
  const pathname = usePathname();
  useEffect(() => {
    range.current = rangeFor(pathname);
  }, [pathname]);

  const { size } = useThree();
  const mobile = size.width < 768;
  const sx = mobile ? 0.42 : 1;

  return (
    <>
      <color attach="background" args={["#03020c"]} />
      <ambientLight intensity={0.45} />
      <Rig range={range} motion={motion} />
      <Stars count={mobile ? 2600 : 5200} motion={motion} />
      <Nebulae />
      <Galaxy count={mobile ? 26000 : 62000} position={[5 * sx, 0, -40]} radius={26} motion={motion} />
      <Range z={0} ahead={30} behind={34}>
        <Orrery position={[4.8 * sx, 0.4, 0]} motion={motion} />
      </Range>
      <Range z={-60}>
        <Mandala position={[-5.5 * sx, 0, -60]} motion={motion} />
      </Range>
      <Range z={-84}>
        <Zodiac position={[6.5 * sx, 0.5, -84]} motion={motion} />
      </Range>
      <Range z={-106} behind={60}>
        <Kundli position={[-6 * sx, 0, -106]} motion={motion} />
      </Range>
    </>
  );
}

class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed) {
      return (
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(60% 50% at 70% 30%, rgba(124,92,255,.35), transparent 70%), radial-gradient(50% 50% at 20% 70%, rgba(34,211,238,.18), transparent 70%), #03020c",
          }}
        />
      );
    }
    return this.props.children;
  }
}

export default function GalaxyCanvas() {
  const motion = useRef(1);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      motion.current = mq.matches ? 0.25 : 1;
    };
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  return (
    <Boundary>
      <Canvas
        dpr={[1, 1.6]}
        camera={{ fov: 55, near: 0.1, far: 420, position: [0, 1.5, 18] }}
        gl={{ antialias: true, powerPreference: "high-performance", alpha: false }}
        style={{ position: "absolute", inset: 0 }}
      >
        <Scene motion={motion} />
      </Canvas>
    </Boundary>
  );
}
