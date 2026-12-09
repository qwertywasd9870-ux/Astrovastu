import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Component, type ReactNode, useEffect, useMemo, useRef } from "react";
import { usePathname } from "@/lib/nav";
import { Backdrop, DiscHaze, Galaxy, Glow, PathDust } from "./particles";
import { PuffCloud, useArmPuffs, usePathNebulae } from "./nebula";
import { BrightStars, Comets } from "./comets";
import { Orrery } from "./objects";
import { anchor, sample } from "./path";
import { U, chapters, journey, rangeFor } from "@/lib/journey";

type MotionRef = React.RefObject<number>;

/**
 * ONE galaxy, one continuous flight.
 *
 *   faceOn  → the whole spiral turns slowly in front of you
 *   tilt    → the camera drops toward the plane...
 *   side    → ...into a razor-thin edge-on view
 *   approach→ then we commit: zoom toward a spiral arm
 *   nebula, comets, pillars → fly through the clouds, past the comets
 *   home    → arrive at a Navagraha system ringed by neon light
 *
 * The galaxy only ever spins; the camera does all the travelling, so scrolling reads as a true zoom.
 */

const smoothstep = THREE.MathUtils.smoothstep;
const clamp = THREE.MathUtils.clamp;

/** where the page is, as journey progress */
function targetProgress(path: string): number {
  const vh = window.innerHeight;
  if (path === "/" && chapters.size > 0) {
    const L = Math.min(window.scrollY, vh * 0.5);
    const list = [...chapters]
      .map((c) => ({ c, r: c.el.getBoundingClientRect() }))
      .sort((x, y) => x.r.top - y.r.top);
    const first = list[0];
    if (L < first.r.top) return first.c.a;
    for (let i = 0; i < list.length; i++) {
      const { c, r } = list[i];
      if (L >= r.top && L < r.bottom) return c.a + (c.b - c.a) * clamp((L - r.top) / Math.max(1, r.height), 0, 1);
      const next = list[i + 1];
      if (next && L >= r.bottom && L < next.r.top) {
        const k = (L - r.bottom) / Math.max(1, next.r.top - r.bottom);
        return c.b + (next.c.a - c.b) * k;
      }
    }
    return list[list.length - 1].c.b;
  }
  const el = document.documentElement;
  const max = Math.max(1, el.scrollHeight - vh);
  const p = clamp(window.scrollY / max, 0, 1);
  const [a, b] = rangeFor(path);
  return a + (b - a) * p;
}

function Rig({ motion }: { motion: MotionRef }) {
  const { camera, size } = useThree();
  const pathname = usePathname();
  const path = useRef(pathname);
  path.current = pathname;
  const s = useRef({ u: -1, px: 0, py: 0, tx: 0, ty: 0, fov: 46, shift: 0, t0: -1, view: "" });
  const f = useMemo(() => sample(0), []);
  const tmp = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      s.current.tx = (e.clientX / window.innerWidth) * 2 - 1;
      s.current.ty = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useFrame(({ clock }, rawDt) => {
    const st = s.current;
    const dt = Math.min(rawDt, 0.05);
    const m = motion.current ?? 1;
    if (st.t0 < 0) st.t0 = clock.elapsedTime;

    const target = targetProgress(path.current);
    if (st.u < 0) st.u = target;
    const prev = st.u;
    // critically-damped-style chase: soft start, soft stop, never rigid
    st.u = THREE.MathUtils.damp(st.u, target, 2.4, dt);
    st.px = THREE.MathUtils.damp(st.px, st.tx, 2, dt);
    st.py = THREE.MathUtils.damp(st.py, st.ty, 2, dt);
    journey.u = st.u;
    const vel = (st.u - prev) / Math.max(dt, 0.001);
    journey.vel = THREE.MathUtils.damp(journey.vel, vel, 5, dt);

    sample(st.u, f);

    // intro: the galaxy rises into frame from far away
    const e = 1 - Math.pow(1 - clamp((clock.elapsedTime - st.t0) / 3.6, 0, 1), 3);
    const dist = f.pos.distanceTo(f.look);
    const insideMix = smoothstep(st.u, 0.3, 0.55);
    const par = (1 - insideMix * 0.55) * m;

    camera.position.copy(f.pos).addScaledVector(f.fwd, -(1 - e) * 46);
    camera.position.addScaledVector(f.right, st.px * 0.012 * dist * par + Math.sin(clock.elapsedTime * 0.17) * 0.004 * dist * m);
    camera.position.addScaledVector(f.up, st.py * 0.008 * dist * par + Math.cos(clock.elapsedTime * 0.13) * 0.003 * dist * m);
    tmp.copy(f.look).addScaledVector(f.right, -st.px * 0.006 * dist * par);
    camera.up.set(0, 1, 0);
    camera.lookAt(tmp);
    camera.rotateZ(f.roll * m - st.px * 0.012 * par);

    // scroll speed adds a touch of lens stretch: you feel the warp
    const kick = clamp(Math.abs(journey.vel) * 38, 0, 11) * m;
    // portrait screens: widen the lens so the galaxy isn't cropped to its core
    const asp = size.width / size.height;
    const portrait = 1 + (clamp(1 / asp, 1, 1.9) - 1) * 0.6;
    const baseFov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(f.fov) / 2) * portrait));
    st.fov = THREE.MathUtils.damp(st.fov, baseFov + kick + (1 - e) * 10, 4, dt);
    const cam = camera as THREE.PerspectiveCamera;
    if (Math.abs(cam.fov - st.fov) > 0.01) {
      cam.fov = st.fov;
      cam.updateProjectionMatrix();
    }

    // frame offset keeps the galaxy to the right of the headline on wide screens
    const aspect = size.width / size.height;
    const wide = clamp((aspect - 0.95) / 0.65, 0, 1);
    st.shift = THREE.MathUtils.damp(st.shift, f.shift * wide, 6, dt);
    const key = `${size.width}x${size.height}:${st.shift.toFixed(4)}`;
    if (key !== st.view) {
      st.view = key;
      if (Math.abs(st.shift) < 0.0005) cam.clearViewOffset();
      else cam.setViewOffset(size.width, size.height, -st.shift * size.width, 0, size.width, size.height);
      cam.updateProjectionMatrix();
    }
  });
  return null;
}

/** spins the galaxy (stars + arm haze); slows to a near-halt once we're inside so the clouds stay put */
function Spinner({ motion, children }: { motion: MotionRef; children: ReactNode }) {
  const g = useRef<THREE.Group>(null);
  const angle = useRef(0.6);
  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const k = 1 - 0.96 * smoothstep(journey.u, U(2.4), U(3.6));
    angle.current += dt * 0.05 * (motion.current ?? 1) * k;
    if (g.current) g.current.rotation.y = angle.current;
  });
  return <group ref={g}>{children}</group>;
}

function CoreGlow() {
  const a = useRef<THREE.Sprite>(null);
  const b = useRef<THREE.Sprite>(null);
  const c = useRef<THREE.Sprite>(null);
  useFrame(() => {
    // soften the bloom as we get close so it never whites-out the nebulae
    const k = 1 - 0.9 * smoothstep(journey.u, 0.3, 0.7);
    if (a.current) a.current.material.opacity = 0.24 * k;
    if (b.current) b.current.material.opacity = 0.26 * k;
    if (c.current) c.current.material.opacity = 0.34 * k;
  });
  return (
    <>
      <Glow ref={a} size={30} color="#7c5cff" opacity={0.24} />
      <Glow ref={b} size={12} color="#67e8f9" opacity={0.34} />
      <Glow ref={c} size={4.2} color="#d8f7ff" opacity={0.34} />
    </>
  );
}

function Arrival({ motion, scale }: { motion: MotionRef; scale: number }) {
  const g = useRef<THREE.Group>(null);
  const pos = useMemo(() => anchor(U(8), 14, 3.2, -0.2).toArray() as [number, number, number], []);
  useFrame(() => {
    if (g.current) g.current.visible = journey.u > U(6.2);
  });
  return (
    <group ref={g} visible={false}>
      <Orrery position={pos} motion={motion} scale={scale} />
    </group>
  );
}

function Scene({ motion }: { motion: MotionRef }) {
  const { size } = useThree();
  const mobile = size.width < 768;
  const armPuffs = useArmPuffs(mobile ? 120 : 240);
  const nebulae = usePathNebulae(mobile ? 0.6 : 1);

  return (
    <>
      <color attach="background" args={["#03020c"]} />
      <ambientLight intensity={0.45} />
      <Rig motion={motion} />
      <Backdrop count={mobile ? 3500 : 8000} motion={motion} />
      <Spinner motion={motion}>
        <Galaxy count={mobile ? 38000 : 80000} />
        <DiscHaze opacity={0.5} />
        <PuffCloud puffs={armPuffs} motion={motion} fadeOut={[0.26, 0.48]} />
        <CoreGlow />
      </Spinner>
      <PathDust count={mobile ? 1400 : 3200} motion={motion} />
      <PuffCloud puffs={nebulae} motion={motion} />
      <BrightStars motion={motion} />
      <Comets motion={motion} count={mobile ? 7 : 9} />
      <Arrival motion={motion} scale={mobile ? 0.7 : 1.05} />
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
        dpr={[1, 1.75]}
        camera={{ fov: 46, near: 0.1, far: 1400, position: [0, 62, 50] }}
        gl={{ antialias: false, powerPreference: "high-performance", alpha: false }}
        style={{ position: "absolute", inset: 0 }}
      >
        <Scene motion={motion} />
      </Canvas>
    </Boundary>
  );
}
