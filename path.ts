import * as THREE from "three";
import { LAST, POSES, U } from "@/lib/journey";

/** Camera flight curves, authored from the waypoints in lib/journey. */
const v = (a: [number, number, number]) => new THREE.Vector3(...a);

export const eyeCurve = new THREE.CatmullRomCurve3(POSES.map((p) => v(p.pos)), false, "centripetal", 0.5);
export const lookCurve = new THREE.CatmullRomCurve3(POSES.map((p) => v(p.look)), false, "centripetal", 0.5);

/** scalar channels (fov, roll, shift) as a spline so they ease across waypoints too */
const scalarCurve = new THREE.CatmullRomCurve3(POSES.map((p) => new THREE.Vector3(p.fov, p.roll, p.shift)), false, "catmullrom", 0.5);

export type Frame = {
  pos: THREE.Vector3;
  look: THREE.Vector3;
  fwd: THREE.Vector3;
  right: THREE.Vector3;
  up: THREE.Vector3;
  fov: number;
  roll: number;
  shift: number;
};

const tmp = new THREE.Vector3();

/**
 * Sample the flight at progress u (0..1). Curve parameter is index-based so that
 * waypoint i sits at exactly U(i); `sample` uses that directly (no arc-length remap).
 */
export function sample(u: number, out?: Partial<Frame>): Frame {
  const t = THREE.MathUtils.clamp(u, 0, 1);
  const pos = out?.pos ?? new THREE.Vector3();
  const look = out?.look ?? new THREE.Vector3();
  const fwd = out?.fwd ?? new THREE.Vector3();
  const right = out?.right ?? new THREE.Vector3();
  const up = out?.up ?? new THREE.Vector3();
  eyeCurve.getPoint(t, pos);
  lookCurve.getPoint(t, look);
  scalarCurve.getPoint(t, tmp);
  fwd.copy(look).sub(pos).normalize();
  right.crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize();
  up.crossVectors(right, fwd).normalize();
  return { pos, look, fwd, right, up, fov: tmp.x, roll: tmp.y, shift: tmp.z };
}

/** world point at progress u, offset in the camera's own frame (forward / right / up) */
export function anchor(u: number, fwd: number, side: number, up: number): THREE.Vector3 {
  const f = sample(u);
  return f.pos.clone().addScaledVector(f.fwd, fwd).addScaledVector(f.right, side).addScaledVector(f.up, up);
}

export { LAST, U };

/** the first `count` entries, but the last entry (the finale's) is always kept */
export function pick<T>(list: T[], count: number): T[] {
  if (count >= list.length) return list;
  if (count <= 0) return [];
  return [...list.slice(0, count - 1), list[list.length - 1]];
}
