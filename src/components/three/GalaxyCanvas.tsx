
import * as THREE from "three";
import { Canvas, advance, useFrame, useThree } from "@react-three/fiber";
import { Component, type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "@/lib/nav";
import { Backdrop, DiscHaze, Galaxy, Glow, PathDust } from "./particles";
import { PuffCloud, useArmPuffs } from "./nebula";
import { NebulaDust, NebulaSky } from "./sky";
import { BrightStars } from "./brightStars";
import { Comets } from "./comets";
import { AmbientComets, CosmicPulse, ShootingStars } from "./streaks";
import { Asteroids, buildRocks } from "./asteroids";
import { Mahadeva } from "./Mahadeva";
import { buildMahadeva } from "./mahadevaShape";
import { Transmute } from "./transmute";
import { sample } from "./path";
import { U, U6, journey } from "@/lib/journey";
import { boot } from "@/lib/boot";
import { finale, targetProgress } from "@/lib/progress";
import { qualityFor, stepDown, type Quality, type TierName } from "@/lib/quality";

type MotionRef = React.RefObject<number>;

/**
 * ONE galaxy, one continuous flight.
 *
 *   faceOn  → the whole spiral turns slowly beside the headline (the hero)
 *   tilt    → the camera drops toward the disc
 *   orbit   → we swing round the arm
 *   dive    → …then commit: glittering dust streams past
 *   nebula / deep → a deep neon nebula blooms around us
 *   home    → settle in the nebula's heart, where you book your slot
 *   rise    → we leave the nebula and look back at the whole galaxy
 *   mahadeva→ the stars ignite from a single point and arrange themselves into Mahadeva, seated on the galaxy
 *
 * Along the way: shooting stars, far comets that cross the sky on their own, scroll-choreographed
 * comet flybys, a tumbling asteroid belt and supernova pulses. Mahadeva is not an overlay: he is a
 * constellation of the same particles as everything else, and he only appears at the very end.
 *
 * The galaxy only ever spins; the camera does all the travelling, so scrolling reads as a true zoom.
 */

/** half-width (world units) the finale must show: the zodiac ring plus a little drift margin */
const FINALE_HALF_WIDTH = 41;
/**
 * On portrait screens Mahadeva sits in the exact centre of the screen. Only once the closing copy slides up over him does he
 * glide up (by at most this fraction of the screen height) to leave it room, see finale.cover in lib/progress.
 */
const FINALE_LIFT = 0.15;

const smoothstep = THREE.MathUtils.smoothstep;
const clamp = THREE.MathUtils.clamp;

function Rig({ motion, parallax }: { motion: MotionRef; parallax: boolean }) {
  const { camera, size } = useThree();
  const pathname = usePathname();
  const path = useRef(pathname);
  path.current = pathname;
  const s = useRef({ u: -1, px: 0, py: 0, tx: 0, ty: 0, fov: 46, shift: 0, lift: 0, t0: -1, view: "", end: 0 });
  const f = useMemo(() => sample(0), []);
  const tmp = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    if (!parallax) return;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      s.current.tx = (e.clientX / window.innerWidth) * 2 - 1;
      s.current.ty = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [parallax]);

  useFrame(({ clock }, rawDt) => {
    const st = s.current;
    const dt = Math.min(rawDt, 0.05);
    const m = motion.current ?? 1;
    // the cinematic arrival starts the moment the loading veil lifts, never behind it
    if (st.t0 < 0 && boot.isReady()) st.t0 = clock.elapsedTime;

    const target = targetProgress(path.current);
    if (st.u < 0) st.u = target;
    const prev = st.u;
    // critically-damped-style chase: soft start, soft stop, never rigid
    // (the further behind the camera is, the harder it chases: after a sudden fling it catches up at once instead of lagging)
    st.u = THREE.MathUtils.damp(st.u, target, 2.4 + clamp(Math.abs(target - st.u) * 14, 0, 3.2), dt);
    st.px = THREE.MathUtils.damp(st.px, st.tx, 2, dt);
    st.py = THREE.MathUtils.damp(st.py, st.ty, 2, dt);
    journey.u = st.u;
    const vel = (st.u - prev) / Math.max(dt, 0.001);
    journey.vel = THREE.MathUtils.damp(journey.vel, vel, 5, dt);

    sample(st.u, f);

    // intro: the galaxy rises into frame from far away
    const e = st.t0 < 0 ? 0 : 1 - Math.pow(1 - clamp((clock.elapsedTime - st.t0) / 4.4, 0, 1), 3);
    // at the finale the camera never rests: it drifts slowly across the sky for as long as you stay
    st.end = THREE.MathUtils.damp(st.end, smoothstep(st.u, U(7.2), U(8)), 1.5, dt);
    const drift = st.end * m;
    const dist = f.pos.distanceTo(f.look);
    const insideMix = smoothstep(st.u, U6(0.3), U6(0.55));
    const par = (1 - insideMix * 0.55) * m;

    // portrait screens (phones): the lens is widened a little, and for the finale the camera also backs away until the
    // whole zodiac ring fits the screen width, so Mahadeva reads as the same complete figure as on a laptop
    const asp = size.width / size.height;
    const portraitK = clamp((0.95 - asp) / 0.3, 0, 1);
    const portrait = 1 + (clamp(1 / asp, 1, 1.9) - 1) * 0.42;
    const baseFov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(f.fov) / 2) * portrait));
    const fitW = smoothstep(st.u, U(6.4), U(8)) * portraitK;
    const needDist = FINALE_HALF_WIDTH / (Math.tan(THREE.MathUtils.degToRad(baseFov) / 2) * asp);
    const back = 1 + Math.max(0, needDist / Math.max(dist, 1) - 1) * fitW;

    camera.position.copy(f.look).addScaledVector(tmp.copy(f.pos).sub(f.look), back).addScaledVector(f.fwd, -(1 - e) * 46);
    camera.position.addScaledVector(f.right, st.px * 0.012 * dist * par + Math.sin(clock.elapsedTime * 0.17) * 0.004 * dist * m);
    camera.position.addScaledVector(f.up, st.py * 0.008 * dist * par + Math.cos(clock.elapsedTime * 0.13) * 0.003 * dist * m);
    camera.position.addScaledVector(f.right, Math.sin(clock.elapsedTime * 0.09) * 5.5 * drift);
    camera.position.addScaledVector(f.up, Math.sin(clock.elapsedTime * 0.07 + 1) * 1.6 * drift);
    camera.position.addScaledVector(f.fwd, Math.sin(clock.elapsedTime * 0.05) * 4 * drift);
    tmp.copy(f.look).addScaledVector(f.right, -st.px * 0.006 * dist * par);
    tmp.addScaledVector(f.right, -Math.sin(clock.elapsedTime * 0.09) * 1.2 * drift);
    camera.up.set(0, 1, 0);
    camera.lookAt(tmp);
    camera.rotateZ(f.roll * m - st.px * 0.012 * par);

    // scroll speed adds a touch of lens stretch: you feel the warp
    const kick = clamp(Math.abs(journey.vel) * 38, 0, 11) * m;
    // portrait screens: widen the lens so the galaxy isn't cropped to its core
    st.fov = THREE.MathUtils.damp(st.fov, baseFov + kick + (1 - e) * 10, 4, dt);
    const cam = camera as THREE.PerspectiveCamera;
    if (Math.abs(cam.fov - st.fov) > 0.01) {
      cam.fov = st.fov;
      cam.updateProjectionMatrix();
    }

    // frame offset keeps the galaxy to the right of the headline on wide screens
    const wide = clamp((asp - 0.95) / 0.65, 0, 1);
    st.shift = THREE.MathUtils.damp(st.shift, f.shift * wide, 6, dt);
    // …and on phones the figure is lifted into the upper part of the screen, so the copy can sit beneath it
    st.lift = THREE.MathUtils.damp(st.lift, FINALE_LIFT * portraitK * finale.cover * smoothstep(st.u, U(6.3), U(7.4)), 4, dt);
    const key = `${size.width}x${size.height}:${st.shift.toFixed(4)}:${st.lift.toFixed(4)}`;
    if (key !== st.view) {
      st.view = key;
      if (Math.abs(st.shift) < 0.0005 && Math.abs(st.lift) < 0.0005) cam.clearViewOffset();
      else cam.setViewOffset(size.width, size.height, -st.shift * size.width, st.lift * size.height, size.width, size.height);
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
    const k = 1 - 0.9 * smoothstep(journey.u, U(1.4), U(3)) + 0.9 * smoothstep(journey.u, U(6.2), U(7.4));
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
    // soften the bloom as we get close so it never whites-out the nebula
    // …and swells again for the finale, when the galaxy is the seat Mahadeva sits on
    const k = 1 - 0.92 * smoothstep(journey.u, U6(0.25), U6(0.6)) + 0.55 * smoothstep(journey.u, U(6.4), U(7.8));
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

/** the galaxy's particles stay glittering in the dust lanes, but step back so the nebula can lead */
function GalaxyFade({ target }: { target: React.RefObject<THREE.Points | null> }) {
  useFrame(() => {
    const m = target.current?.material as THREE.ShaderMaterial | undefined;
    if (m) m.uniforms.uFade.value = 1 - 0.62 * smoothstep(journey.u, U6(0.28), U6(0.62)) + 0.6 * smoothstep(journey.u, U(6.3), U(7.6));
  });
  return null;
}

/**
 * Frame-time governor. After the warm-up (shader compiles, intro) it averages a couple of seconds of frames.
 *
 *  - desktop / laptop: if the device can't hold ~40fps the tier steps down and the scene rebuilds lighter (unchanged).
 *  - phones & tablets: the render *resolution* is trimmed a notch at a time (no rebuild, no hitch) until the frame rate
 *    holds ~60. Only if even the lowest resolution can't keep up does the tier step down.
 *
 * It never steps back up, so it can't flap.
 */
function Governor({
  onSlow,
  onDpr,
  mobile,
  minDpr,
  maxDpr,
}: {
  onSlow: (fps: number) => void;
  onDpr: (dpr: number) => void;
  mobile: boolean;
  minDpr: number;
  maxDpr: number;
}) {
  const a = useRef({ warm: 0, n: 0, t: 0, slow: 0, good: 0, settle: 0, ceil: maxDpr });
  const setDpr = useThree((s) => s.setDpr);
  useFrame((st, dt) => {
    if (document.hidden || dt > 0.3) return;
    const s = a.current;
    if (s.warm < 150) {
      s.warm++;
      return;
    }
    s.t += dt;
    s.n++;
    if (!mobile) {
      if (s.n >= 110) {
        const fps = s.n / s.t;
        s.n = 0;
        s.t = 0;
        if (fps < 38) onSlow(fps);
      }
      return;
    }
    if (s.n < 45) return;
    const fps = s.n / s.t;
    s.n = 0;
    s.t = 0;
    // right after a resolution change the first window is polluted by the buffer re-allocation: let it settle
    if (s.settle > 0) {
      s.settle--;
      return;
    }
    const cur = st.viewport.dpr;
    // dynamic resolution: a clearly slow stretch (a sudden fling, a hot phone) steps the resolution down quickly; a
    // long clean stretch probes one notch back up, but never past a level that has already failed
    s.slow = fps < 40 ? s.slow + 2 : fps < 55 ? s.slow + 1 : 0;
    s.good = fps >= 57 ? s.good + 1 : 0;
    if (s.slow >= 3) {
      s.slow = 0;
      s.good = 0;
      if (cur > minDpr + 0.01) {
        const next = Math.max(minDpr, cur - (fps < 40 ? 0.25 : 0.125));
        s.ceil = Math.min(s.ceil, next);
        setDpr(next);
        onDpr(next);
        s.settle = 1;
      } else if (fps < 34) onSlow(fps);
    } else if (s.good >= 7 && cur < Math.min(s.ceil, maxDpr) - 0.01) {
      s.good = 0;
      const next = Math.min(Math.min(s.ceil, maxDpr), cur + 0.125);
      setDpr(next);
      onDpr(next);
      s.settle = 1;
    }
  });
  return null;
}

/**
 * Phones: paces the scene to a rock-steady 60fps. Many phones now run 90/120Hz screens; rendering every refresh would
 * double the GPU work and, the moment the device can't sustain it, give an uneven 70-90fps judder. On a 120Hz screen
 * every second refresh is used (an even 60); on a 60Hz screen every frame is used. Drives R3F manually
 * (frameloop="never") so the cadence is exact, and idles completely while the tab is hidden.
 */
function FramePacer() {
  useEffect(() => {
    let raf = 0;
    let prev = 0;
    let last = 0;
    let gap = 0; // minimum ms between rendered frames (0 = every refresh)
    const t0 = performance.now();
    const deltas: number[] = [];
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (prev) {
        deltas.push(now - prev);
        if (deltas.length > 90) deltas.shift();
        // re-measure the display's refresh interval every ~30 frames, from the quicker quartile (robust to hitches)
        if (deltas.length >= 30 && deltas.length % 30 === 0) {
          const sorted = [...deltas].sort((x, y) => x - y);
          gap = sorted[Math.floor(sorted.length * 0.25)] < 10.5 ? 13.5 : 0;
        }
      }
      prev = now;
      if (document.hidden) return;
      if (gap && now - last < gap) return;
      last = now;
      advance((now - t0) / 1000);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);
  return null;
}

/**
 * Tells the page when the very first frames are on the GPU: the nebula is baked and every shader is compiled,
 * so the loading veil can lift onto a scene that is already running smoothly.
 */
function ReadyGate({ onReady }: { onReady: () => void }) {
  const n = useRef(0);
  useFrame(() => {
    n.current++;
    if (n.current === 18) onReady();
  });
  return null;
}

function Scene({
  motion,
  q,
  onSlow,
  onDpr,
  governed,
  onReady,
}: {
  motion: MotionRef;
  q: Quality;
  onSlow: (fps: number) => void;
  onDpr: (dpr: number) => void;
  governed: boolean;
  onReady: () => void;
}) {
  const armPuffs = useArmPuffs(q.armPuffs);
  // one constellation and one belt, shared: the motes need to know exactly which rock burns when and which star ignites when
  const shape = useMemo(() => (q.mahadeva > 0 ? buildMahadeva(q.mahadeva) : null), [q.mahadeva]);
  const rocks = useMemo(() => buildRocks(q.asteroids), [q.asteroids]);
  const galaxy = useRef<THREE.Points>(null);

  return (
    <>
      <color attach="background" args={["#03020c"]} />
      <ambientLight intensity={0.45} />
      <Rig motion={motion} parallax={q.parallax} />
      {q.mobile && <FramePacer />}
      {governed && <Governor onSlow={onSlow} onDpr={onDpr} mobile={!!q.mobile} minDpr={q.dprMin ?? 0.75} maxDpr={q.dprMax} />}
      <ReadyGate onReady={onReady} />
      <NebulaSky res={q.skyRes} octaves={q.skyOctaves} motion={motion} />
      <Backdrop count={q.backdrop} motion={motion} />
      <Spinner motion={motion}>
        <Galaxy ref={galaxy} count={q.galaxy} size={q.name === "low" ? 3.5 : q.name === "medium" || q.mobile ? 2.9 : 2.4} />
        <DiscHaze opacity={0.5} />
        {q.armPuffs > 0 && <PuffCloud puffs={armPuffs} motion={motion} fadeOut={[U6(0.26), U6(0.48)]} />}
        <CoreGlow />
      </Spinner>
      <GalaxyFade target={galaxy} />
      <PathDust count={q.pathDust} motion={motion} />
      <NebulaDust count={q.nebulaDust} motion={motion} />
      <BrightStars motion={motion} count={q.spikes} />
      {/* the sky is alive: things happen even while you read */}
      <ShootingStars motion={motion} count={q.meteors} />
      <AmbientComets motion={motion} count={q.ambientComets} />
      {q.pulses && <CosmicPulse motion={motion} />}
      {/* and the flight is eventful: comets, an asteroid belt, and Mahadev */}
      <Comets motion={motion} count={q.comets} />
      <Asteroids motion={motion} rocks={rocks} />
      {shape && <Mahadeva motion={motion} shape={shape} />}
      {shape && q.motes > 0 && <Transmute shape={shape} rocks={rocks} count={q.motes} />}
    </>
  );
}

class Boundary extends Component<{ children: ReactNode; onFail: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export default function GalaxyCanvas({
  tier,
  forced,
  onTier,
  onReady,
}: {
  tier: TierName;
  forced: boolean;
  onTier: (t: TierName) => void;
  onReady: () => void;
}) {
  const motion = useRef(1);
  const q = useMemo(() => qualityFor(tier, forced), [tier, forced]);
  // the resolution the live scaler settled on survives a tier change, so a step down never snaps back to a heavier render
  const dprMemo = useRef<number | null>(null);
  const onDpr = useMemo(() => (v: number) => void (dprMemo.current = v), []);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      motion.current = mq.matches ? 0.25 : 1;
    };
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  const [lost, setLost] = useState(false);
  useEffect(() => {
    if (lost) onTier("static");
  }, [lost, onTier]);

  if (tier === "static") return null;

  return (
    <Boundary onFail={() => onTier("static")}>
      <Canvas
        key={tier}
        dpr={q.mobile ? Math.min(q.dprStart ?? 1, dprMemo.current ?? 99) : [1, q.dprMax]}
        frameloop={q.mobile ? "never" : "always"}
        camera={{ fov: 46, near: 0.1, far: 1400, position: [0, 62, 50] }}
        gl={{ antialias: false, powerPreference: tier === "low" ? "default" : "high-performance", alpha: false, stencil: false, depth: true }}
        style={{ position: "absolute", inset: 0 }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
            setLost(true);
          });
        }}
      >
        <Scene motion={motion} q={q} governed={!forced} onSlow={() => onTier(stepDown(tier))} onDpr={onDpr} onReady={onReady} />
      </Canvas>
    </Boundary>
  );
}
