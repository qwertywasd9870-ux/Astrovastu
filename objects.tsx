import * as THREE from "three";
import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Glow } from "./particles";

type V3 = [number, number, number];
type MotionRef = React.RefObject<number>;

const additive = THREE.AdditiveBlending;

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

export function Orrery({ position, motion, scale = 1 }: { position: V3; motion: MotionRef; scale?: number }) {
  const g = useRef<THREE.Group>(null);
  useFrame((s) => {
    if (!g.current) return;
    g.current.rotation.y = Math.sin(s.clock.elapsedTime * 0.12 * (motion.current ?? 1)) * 0.35;
  });
  const radii = [1.8, 2.45, 3.1, 3.8, 4.5, 5.25, 6.0];
  return (
    <group position={position} rotation={[0.5, 0, -0.18]} scale={scale}>
      <group ref={g}>
        <mesh>
          <sphereGeometry args={[0.62, 32, 32]} />
          <meshBasicMaterial color="#ffe3b0" />
        </mesh>
        <Glow size={3.6} color="#ffc977" opacity={0.4} />
        <Glow size={10} color="#a78bfa" opacity={0.18} />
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
