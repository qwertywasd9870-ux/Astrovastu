"use client";

import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Component, type ReactNode, useEffect, useMemo, useRef } from "react";
import { usePathname } from "next/navigation";
import { Dust, GALAXY_ROTATION, Galaxy, Nebulae, Stars } from "./particles";
import { Orrery } from "./objects";
import { journey, rangeFor } from "./journey";

/**
 * ONE galaxy, one continuous dive.
 *
 *   u = 0.00  hero: the whole spiral hangs in the distance, Navagraha orrery close by
 *   u = 0.15  we sweep past the orrery and head for the rim
 *   u = 0.35  crossing the outer halo, the spiral arms swell on screen
 *   u = 0.60  inside the disc: dust lanes and star clusters stream past
 *   u = 1.00  deep in the inner disc, the glowing core ahead
 *
 * The galaxy never moves; only the camera does, so scrolling reads as a true zoom.
 */

const GALAXY_RADIUS = 26;
const galaxyPos = (sx: number): [number, number, number] => [5 * sx, 0, -40];

function buildPath(sx: number) {
  const m = new THREE.Matrix4().compose(
    new THREE.Vector3(...galaxyPos(sx)),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(...GALAXY_ROTATION)),
    new THREE.Vector3(1, 1, 1),
  );
  const L = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z).applyMatrix4(m);

  const eye = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(0, 1.5, 18), // hero
      new THREE.Vector3(-3.8 * sx, 2.4, 6), // sweep past the orrery
      new THREE.Vector3(-1.5 * sx, 3.2, -8),
      new THREE.Vector3(5 * sx, 4.5, -20), // above the near rim of the disc
      L(14, 2.2, 6), // plunge into the outer arm
      L(10, 1.0, 2.5),
      L(7, 0.4, 3),
      L(5, 0.2, 2), // deep in the inner disc
    ],
    false,
    "centripetal",
  );

  const core = L(0, 0, 0);
  const look = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(0, 0.8, -2),
      new THREE.Vector3(-0.5, 0.6, -18),
      core.clone().add(new THREE.Vector3(-1, 3, 6)),
      core.clone().add(new THREE.Vector3(0, 0, 0)),
      L(-2, 0, -4),
      L(-3.5, 0.2, -2),
    ],
    false,
    "centripetal",
  );
  return { eye, look };
}

function Rig({ range, motion, sx }: { range: React.RefObject<[number, number]>; motion: React.RefObject<number>; sx: number }) {
  const { camera, size } = useThree();
  const st = useRef({ u: 0, px: 0, py: 0, tx: 0, ty: 0, fov: 55 });
  const path = useMemo(() => buildPath(sx), [sx]);
  const pos = useMemo(() => new THREE.Vector3(), []);
  const look = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      st.current.tx = (e.clientX / window.innerWidth) * 2 - 1;
      st.current.ty = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useFrame((_, rawDt) => {
    const s = st.current;
    const dt = Math.min(rawDt, 0.05);
    const el = document.documentElement;
    const max = Math.max(1, el.scrollHeight - window.innerHeight);
    const p = THREE.MathUtils.clamp(window.scrollY / max, 0, 1);
    const [a, b] = range.current;
    const target = a + (b - a) * p;

    const prev = s.u;
    s.u = THREE.MathUtils.damp(s.u, target, 2.6, dt);
    s.px = THREE.MathUtils.damp(s.px, s.tx, 2, dt);
    s.py = THREE.MathUtils.damp(s.py, s.ty, 2, dt);
    journey.u = s.u;

    const u = THREE.MathUtils.clamp(s.u, 0, 1);
    // ease so the opening feels slow & majestic, the dive accelerates, the arrival settles
    const t = u * u * (3 - 2 * u) * 0.35 + u * 0.65;

    path.eye.getPoint(t, pos);
    path.look.getPoint(t, look);

    const narrow = Math.min(1, size.width / size.height);
    const inside = THREE.MathUtils.smoothstep(u, 0.3, 0.8);
    const par = (1 - inside * 0.5) * (motion.current ?? 1);
    pos.x += s.px * 0.9 * narrow * par;
    pos.y += s.py * 0.5 * par;
    look.x -= s.px * 0.5 * par;

    camera.position.copy(pos);
    camera.lookAt(look);
    camera.rotateZ(Math.sin(u * 3.4) * 0.11 * (motion.current ?? 1) - s.px * 0.015 * par);

    // speed-driven FOV kick = the feeling of warp when you scroll quickly
    const vel = Math.abs(s.u - prev) / Math.max(dt, 0.001);
    const fovTarget = 55 + Math.min(vel * 90, 16) * (motion.current ?? 1) + inside * 6;
    s.fov = THREE.MathUtils.damp(s.fov, fovTarget, 4, dt);
    const cam = camera as THREE.PerspectiveCamera;
    if (Math.abs(cam.fov - s.fov) > 0.01) {
      cam.fov = s.fov;
      cam.updateProjectionMatrix();
    }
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
  const gp = galaxyPos(sx);

  return (
    <>
      <color attach="background" args={["#03020c"]} />
      <ambientLight intensity={0.45} />
      <Rig range={range} motion={motion} sx={sx} />
      <Stars count={mobile ? 3000 : 6500} motion={motion} />
      <Nebulae />
      <Galaxy count={mobile ? 26000 : 62000} position={gp} radius={GALAXY_RADIUS} motion={motion} />
      {/* denser inner population so the interior feels alive when we arrive */}
      <Galaxy count={mobile ? 9000 : 26000} position={gp} radius={15} motion={motion} glow={false} size={2.6} fadeIn />
      <Dust count={mobile ? 160 : 320} position={gp} radius={GALAXY_RADIUS - 3} motion={motion} />
      <Range z={0} ahead={30} behind={34}>
        <Orrery position={[4.8 * sx, 0.4, 0]} motion={motion} />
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
