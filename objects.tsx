"use client";

import * as THREE from "three";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Glow } from "./particles";

type V3 = [number, number, number];
type MotionRef = React.RefObject<number>;

const additive = THREE.AdditiveBlending;

function Lines({
  points,
  color,
  opacity = 0.6,
  loop = false,
}: {
  points: number[];
  color: string;
  opacity?: number;
  loop?: boolean;
}) {
  const arr = useMemo(() => new Float32Array(points), [points]);
  const mat = (
    <lineBasicMaterial color={color} transparent opacity={opacity} depthWrite={false} blending={additive} />
  );
  const geo = (
    <bufferGeometry>
      <bufferAttribute attach="attributes-position" args={[arr, 3]} />
    </bufferGeometry>
  );
  return loop ? (
    <lineLoop>
      {geo}
      {mat}
    </lineLoop>
  ) : (
    <lineSegments>
      {geo}
      {mat}
    </lineSegments>
  );
}

function Ring({
  radius,
  tube = 0.012,
  color,
  opacity = 0.5,
  rotation = [0, 0, 0],
}: {
  radius: number;
  tube?: number;
  color: string;
  opacity?: number;
  rotation?: V3;
}) {
  return (
    <mesh rotation={rotation}>
      <torusGeometry args={[radius, tube, 8, 180]} />
      <meshBasicMaterial color={color} transparent opacity={opacity} depthWrite={false} blending={additive} />
    </mesh>
  );
}

/* ------------------------------------------------------------------ */
/* Navagraha orrery                                                    */
/* ------------------------------------------------------------------ */

const GRAHAS = [
  { name: "Chandra", r: 1.8, size: 0.17, color: "#e0f2fe", speed: 0.95, phase: 0.4 },
  { name: "Mangal", r: 2.45, size: 0.2, color: "#c084fc", speed: 0.75, phase: 2.2 },
  { name: "Budh", r: 3.1, size: 0.16, color: "#22d3ee", speed: 0.6, phase: 4.1 },
  { name: "Guru", r: 3.8, size: 0.32, color: "#818cf8", speed: 0.46, phase: 1.1 },
  { name: "Shukra", r: 4.5, size: 0.24, color: "#f5f3ff", speed: 0.38, phase: 3.3 },
  { name: "Shani", r: 5.25, size: 0.27, color: "#3b82f6", speed: 0.3, phase: 5.2, ring: true },
  { name: "Rahu", r: 6.0, size: 0.2, color: "#7c3aed", speed: 0.22, phase: 0.2, shadow: true },
  { name: "Ketu", r: 6.0, size: 0.2, color: "#0ea5e9", speed: 0.22, phase: 0.2 + Math.PI, shadow: true },
];

function Graha({ g, motion }: { g: (typeof GRAHAS)[number]; motion: MotionRef }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((s) => {
    if (!ref.current) return;
    const a = g.phase + s.clock.elapsedTime * g.speed * 0.5 * (motion.current ?? 1);
    ref.current.position.set(Math.cos(a) * g.r, 0, Math.sin(a) * g.r);
  });
  return (
    <group ref={ref}>
      <mesh>
        <sphereGeometry args={[g.size, 28, 28]} />
        <meshStandardMaterial
          color={g.color}
          emissive={g.color}
          emissiveIntensity={g.shadow ? 0.35 : 0.7}
          roughness={0.45}
          metalness={0.1}
        />
      </mesh>
      <Glow size={g.size * 7} color={g.color} opacity={0.55} />
      {g.ring && (
        <mesh rotation={[1.25, 0.2, 0]}>
          <ringGeometry args={[g.size * 1.5, g.size * 2.3, 64]} />
          <meshBasicMaterial
            color="#93c5fd"
            side={THREE.DoubleSide}
            transparent
            opacity={0.55}
            depthWrite={false}
            blending={additive}
          />
        </mesh>
      )}
    </group>
  );
}

export function Orrery({ position, motion }: { position: V3; motion: MotionRef }) {
  const g = useRef<THREE.Group>(null);
  useFrame((s) => {
    if (!g.current) return;
    g.current.rotation.y = Math.sin(s.clock.elapsedTime * 0.12 * (motion.current ?? 1)) * 0.35;
  });
  const radii = [1.8, 2.45, 3.1, 3.8, 4.5, 5.25, 6.0];
  return (
    <group position={position} rotation={[0.5, 0, -0.18]}>
      <group ref={g}>
        <mesh>
          <sphereGeometry args={[0.62, 32, 32]} />
          <meshBasicMaterial color="#ffe3b0" />
        </mesh>
        <Glow size={4.2} color="#ffc977" opacity={0.7} />
        <Glow size={11} color="#a78bfa" opacity={0.28} />
        <pointLight color="#ffe2b8" intensity={30} distance={26} decay={1.4} />
        {radii.map((r, i) => (
          <Ring
            key={r}
            radius={r}
            rotation={[Math.PI / 2, 0, 0]}
            color={i % 2 ? "#a78bfa" : "#67e8f9"}
            opacity={0.32}
          />
        ))}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.2, 6.2, 128]} />
          <meshBasicMaterial
            color="#6366f1"
            transparent
            opacity={0.05}
            side={THREE.DoubleSide}
            depthWrite={false}
            blending={additive}
          />
        </mesh>
        {GRAHAS.map((gr) => (
          <Graha key={gr.name} g={gr} motion={motion} />
        ))}
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Vastu Purusha Mandala (9 x 9 grid)                                   */
/* ------------------------------------------------------------------ */

const MANDALA_N = 9;

export function Mandala({ position, motion }: { position: V3; motion: MotionRef }) {
  const root = useRef<THREE.Group>(null);
  const dots = useRef<THREE.Group>(null);
  const towers = useRef<THREE.Group>(null);
  const half = MANDALA_N / 2;

  const grid = useMemo(() => {
    const p: number[] = [];
    for (let i = 0; i <= MANDALA_N; i++) {
      const v = -half + i;
      p.push(-half, v, 0, half, v, 0, v, -half, 0, v, half, 0);
    }
    return p;
  }, [half]);

  const border = (h: number) => [-h, -h, 0, h, -h, 0, h, h, 0, -h, h, 0];

  const perimeter = useMemo(() => {
    const c: V3[] = [];
    for (let i = 0; i < MANDALA_N; i++) {
      for (let j = 0; j < MANDALA_N; j++) {
        if (i === 0 || j === 0 || i === MANDALA_N - 1 || j === MANDALA_N - 1) {
          c.push([-half + i + 0.5, -half + j + 0.5, 0.05]);
        }
      }
    }
    return c;
  }, [half]);

  const tower = useMemo(() => {
    const idx: [number, number][] = [
      [0, 0], [8, 0], [0, 8], [8, 8], [4, 0], [0, 4], [8, 4], [4, 8],
    ];
    return idx.map(([i, j]) => [-half + i + 0.5, -half + j + 0.5] as [number, number]);
  }, [half]);

  useFrame((s) => {
    const t = s.clock.elapsedTime * (motion.current ?? 1);
    if (root.current) root.current.rotation.set(-0.95 + Math.sin(t * 0.2) * 0.08, Math.sin(t * 0.17) * 0.3, t * 0.045);
    dots.current?.children.forEach((c, i) => c.scale.setScalar(1 + 0.45 * Math.sin(t * 1.6 + i * 0.55)));
    towers.current?.children.forEach((c, i) => {
      const h = 0.5 + 1.6 * (0.5 + 0.5 * Math.sin(t * 0.9 + i * 0.8));
      c.scale.z = h;
      c.position.z = h / 2;
    });
  });

  return (
    <group position={position}>
      <group ref={root} scale={0.78}>
        <Lines points={grid} color="#22d3ee" opacity={0.42} />
        <Lines points={border(half)} color="#a78bfa" opacity={0.95} loop />
        <Lines points={border(half + 0.45)} color="#60a5fa" opacity={0.45} loop />
        <Lines points={border(1.5)} color="#e0f2fe" opacity={0.8} loop />
        <mesh position={[0, 0, -0.02]}>
          <planeGeometry args={[3, 3]} />
          <meshBasicMaterial color="#67e8f9" transparent opacity={0.1} depthWrite={false} blending={additive} />
        </mesh>
        <Glow size={9} color="#67e8f9" opacity={0.35} />
        <group ref={dots}>
          {perimeter.map((p, i) => (
            <mesh key={i} position={p}>
              <sphereGeometry args={[0.1, 10, 10]} />
              <meshBasicMaterial
                color={["#67e8f9", "#a78bfa", "#60a5fa", "#c4b5fd"][i % 4]}
                transparent
                opacity={0.95}
                blending={additive}
              />
            </mesh>
          ))}
        </group>
        <group ref={towers}>
          {tower.map(([x, y], i) => (
            <mesh key={i} position={[x, y, 0.5]}>
              <boxGeometry args={[0.8, 0.8, 1]} />
              <meshBasicMaterial
                color={i < 4 ? "#8b5cf6" : "#22d3ee"}
                transparent
                opacity={0.38}
                depthWrite={false}
                blending={additive}
              />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Zodiac wheel + armillary sphere                                     */
/* ------------------------------------------------------------------ */

export function Zodiac({ position, motion }: { position: V3; motion: MotionRef }) {
  const wheel = useRef<THREE.Group>(null);
  const a1 = useRef<THREE.Group>(null);
  const a2 = useRef<THREE.Group>(null);
  const a3 = useRef<THREE.Group>(null);
  const spokes = useMemo(() => {
    const p: number[] = [];
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      p.push(Math.cos(a) * 3.3, Math.sin(a) * 3.3, 0, Math.cos(a) * 4.6, Math.sin(a) * 4.6, 0);
    }
    return p;
  }, []);
  const nodes = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => {
        const a = ((i + 0.5) / 12) * Math.PI * 2;
        return [Math.cos(a) * 3.95, Math.sin(a) * 3.95, 0] as V3;
      }),
    [],
  );
  useFrame((s) => {
    const t = s.clock.elapsedTime * (motion.current ?? 1);
    if (wheel.current) wheel.current.rotation.z = t * 0.06;
    if (a1.current) a1.current.rotation.set(t * 0.4, t * 0.2, 0);
    if (a2.current) a2.current.rotation.set(0, t * 0.5, t * 0.25);
    if (a3.current) a3.current.rotation.set(t * 0.3, 0, t * 0.45);
  });
  return (
    <group position={position} rotation={[-0.6, 0.45, 0.1]}>
      <group ref={wheel}>
        <Ring radius={4.6} tube={0.03} color="#22d3ee" opacity={0.85} />
        <Ring radius={3.3} tube={0.015} color="#a78bfa" opacity={0.7} />
        <Ring radius={3.95} tube={0.008} color="#60a5fa" opacity={0.5} />
        <Lines points={spokes} color="#818cf8" opacity={0.6} />
        {nodes.map((p, i) => (
          <mesh key={i} position={p}>
            <octahedronGeometry args={[0.17, 0]} />
            <meshBasicMaterial color={i % 2 ? "#c4b5fd" : "#67e8f9"} blending={additive} transparent opacity={0.95} />
          </mesh>
        ))}
      </group>
      <Glow size={14} color="#6366f1" opacity={0.3} />
      <mesh>
        <sphereGeometry args={[0.38, 24, 24]} />
        <meshBasicMaterial color="#e0f7ff" />
      </mesh>
      <Glow size={3.5} color="#67e8f9" opacity={0.8} />
      <group ref={a1}>
        <Ring radius={1.9} tube={0.02} color="#22d3ee" opacity={0.85} />
      </group>
      <group ref={a2}>
        <Ring radius={1.45} tube={0.02} color="#a78bfa" opacity={0.85} />
      </group>
      <group ref={a3}>
        <Ring radius={1.0} tube={0.02} color="#60a5fa" opacity={0.9} />
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* North-Indian Kundli chart                                           */
/* ------------------------------------------------------------------ */

export function Kundli({ position, motion }: { position: V3; motion: MotionRef }) {
  const root = useRef<THREE.Group>(null);
  const houses = useRef<THREE.Group>(null);
  const S = 3.6;

  const layer = useMemo(() => {
    const seg: [number, number, number, number][] = [
      [-1, 1, 1, 1], [1, 1, 1, -1], [1, -1, -1, -1], [-1, -1, -1, 1],
      [-1, 1, 1, -1], [-1, -1, 1, 1],
      [0, 1, 1, 0], [1, 0, 0, -1], [0, -1, -1, 0], [-1, 0, 0, 1],
    ];
    return (z: number) => seg.flatMap(([a, b, c, d]) => [a * S, b * S, z, c * S, d * S, z]);
  }, []);

  const connectors = useMemo(() => {
    const pts: [number, number][] = [[-1, 1], [1, 1], [1, -1], [-1, -1], [0, 1], [1, 0], [0, -1], [-1, 0]];
    return pts.flatMap(([x, y]) => [x * S, y * S, -0.6, x * S, y * S, 0.6]);
  }, []);

  const centroids = useMemo<[number, number][]>(
    () => [
      [0, 0.5], [-0.5, 0.82], [-0.82, 0.5], [-0.5, 0], [-0.82, -0.5], [-0.5, -0.82],
      [0, -0.5], [0.5, -0.82], [0.82, -0.5], [0.5, 0], [0.82, 0.5], [0.5, 0.82],
    ],
    [],
  );

  useFrame((s) => {
    const t = s.clock.elapsedTime * (motion.current ?? 1);
    if (root.current) root.current.rotation.set(0.12 + Math.sin(t * 0.25) * 0.08, 0.5 + Math.sin(t * 0.3) * 0.35, 0.05);
    houses.current?.children.forEach((c, i) => c.scale.setScalar(1 + 0.6 * Math.sin(t * 1.3 + i * 0.7)));
  });

  return (
    <group position={position}>
      <group ref={root}>
        <Lines points={layer(0)} color="#22d3ee" opacity={0.95} />
        <Lines points={layer(0.6)} color="#a78bfa" opacity={0.5} />
        <Lines points={layer(-0.6)} color="#60a5fa" opacity={0.5} />
        <Lines points={connectors} color="#818cf8" opacity={0.4} />
        <Glow size={12} color="#8b5cf6" opacity={0.28} />
        <group ref={houses}>
          {centroids.map(([x, y], i) => (
            <mesh key={i} position={[x * S, y * S, 0]}>
              <sphereGeometry args={[0.11, 12, 12]} />
              <meshBasicMaterial
                color={["#67e8f9", "#c4b5fd", "#93c5fd"][i % 3]}
                blending={additive}
                transparent
                opacity={0.95}
              />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  );
}
