
import * as THREE from "three";
import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { U, U6, journey } from "@/lib/journey";
import { sample } from "./path";

type MotionRef = React.RefObject<number>;
const smoothstep = THREE.MathUtils.smoothstep;

/* ------------------------------------------------------------------ */
/* Nebula sky                                                           */
/*                                                                      */
/* The gas is baked ONCE on the GPU into an equirectangular texture     */
/* (R = gas density, G = hue field, B = filament detail). Drawing it    */
/* afterwards costs two texture reads per pixel, so it is cheap enough  */
/* for phones, and because it is tone-mapped and hue-limited it can     */
/* never blow out to white the way stacked additive sprites do.         */
/* ------------------------------------------------------------------ */

const bakeVert = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const bakeFrag = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform int uOct;
uniform float uSeed;

float h3(vec3 p) {
  p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3));
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}
float n3(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(h3(i + vec3(0,0,0)), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
    mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y),
    f.z);
}
float fbm(vec3 p) {
  float s = 0.0;
  float a = 0.5;
  for (int i = 0; i < 7; i++) {
    if (i >= uOct) break;
    s += a * n3(p);
    p = p * 2.03 + vec3(1.7, 9.2, 3.1);
    a *= 0.5;
  }
  return s;
}

void main() {
  float th = vUv.x * 6.2831853;
  float ph = (vUv.y - 0.5) * 3.1415927;
  vec3 d = vec3(cos(ph) * cos(th), sin(ph), cos(ph) * sin(th));
  vec3 p = d * 2.1 + uSeed;

  // domain-warped gas: long, curling filaments with dark voids in between
  vec3 q = vec3(fbm(p + 3.1), fbm(p + 7.7), fbm(p + 1.3));
  float gas = fbm(p * 1.15 + q * 2.4);
  float dens = smoothstep(0.30, 0.80, gas);
  // carve cavities so the clouds have shape and the sky keeps its deep blacks
  float cav = smoothstep(0.25, 0.56, fbm(p * 0.7 + q * 1.1 + 11.0));
  dens *= cav;

  float hue = fbm(p * 0.62 + q * 0.8 + 21.0);
  hue = smoothstep(0.28, 0.72, hue);

  float fil = fbm(p * 4.6 + q * 3.0 + 5.0);
  gl_FragColor = vec4(dens, hue, fil, 1.0);
}
`;

const skyVert = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = normalize(position);
  vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  gl_Position = p.xyww; // pinned to the far plane
}
`;

const skyFrag = /* glsl */ `
precision highp float;
uniform sampler2D uTex;
uniform float uIntensity;
uniform float uTime;
uniform float uScroll;
uniform vec2 uRes;
varying vec3 vDir;

// quintic-smoothed bilinear fetch: removes the blocky diamonds a magnified low-res bake would show
vec4 tex(vec2 uv) {
  vec2 x = uv * uRes + 0.5;
  vec2 i = floor(x);
  vec2 f = x - i;
  f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return texture2D(uTex, (i + f - 0.5) / uRes);
}

vec2 eq(vec3 d) {
  return vec2(atan(d.z, d.x) / 6.2831853 + 0.5, asin(clamp(d.y, -1.0, 1.0)) / 3.1415927 + 0.5);
}
vec3 rotY(vec3 v, float a) {
  float c = cos(a), s = sin(a);
  return vec3(c * v.x + s * v.z, v.y, -s * v.x + c * v.z);
}
vec3 gas(vec4 t) {
  // blue / violet / purple with cyan along thin hot filaments; whites only from stars
  vec3 deep   = vec3(0.04, 0.07, 0.55);
  vec3 blue   = vec3(0.10, 0.26, 1.00);
  vec3 violet = vec3(0.46, 0.17, 1.00);
  vec3 purple = vec3(0.74, 0.26, 0.98);
  vec3 cyan   = vec3(0.06, 0.78, 1.00);
  vec3 c = mix(blue, violet, smoothstep(0.25, 0.55, t.g));
  c = mix(c, purple, smoothstep(0.62, 0.95, t.g) * 0.8);
  c = mix(c, deep, smoothstep(0.35, 0.0, t.g) * 0.55);
  float edge = smoothstep(0.35, 0.95, t.b) * smoothstep(0.95, 0.35, t.r);
  c = mix(c, cyan, edge * 0.55 * (1.0 - t.g * 0.5));
  float body = t.r * (0.45 + 1.0 * t.b);
  return c * body;
}

void main() {
  vec3 d = normalize(vDir);
  vec3 a = rotY(d, uScroll * 1.15 + uTime * 0.006);
  vec3 b = rotY(d.zyx * vec3(1.0, -1.0, 1.0), -uScroll * 0.7 - uTime * 0.009 + 1.9);
  vec3 col = gas(tex(eq(a))) * 1.0 + gas(tex(eq(b))) * 0.6;
  col *= uIntensity;
  // a pale lift only inside the very densest cores: luminous, never chalky
  float lum = dot(col, vec3(0.3, 0.5, 0.2));
  col += vec3(0.30, 0.26, 0.55) * smoothstep(0.42, 0.95, lum) * 0.28;
  col = vec3(1.0) - exp(-col * 1.35);
  col *= 0.92;
  // dither: kills 8-bit banding in the soft gradients
  float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
  gl_FragColor = vec4(col + vec3(0.004, 0.003, 0.016) + (n - 0.5) / 190.0, 1.0);
}
`;

export function NebulaSky({ res, octaves, motion }: { res: number; octaves: number; motion: MotionRef }) {
  const gl = useThree((s) => s.gl);
  const mat = useRef<THREE.ShaderMaterial>(null);

  const rt = useMemo(() => {
    const t = new THREE.WebGLRenderTarget(res, res / 2, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      wrapS: THREE.RepeatWrapping,
      wrapT: THREE.ClampToEdgeWrapping,
      depthBuffer: false,
      generateMipmaps: false,
    });
    return t;
  }, [res]);

  useLayoutEffect(() => {
    const scene = new THREE.Scene();
    const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const m = new THREE.ShaderMaterial({
      vertexShader: bakeVert,
      fragmentShader: bakeFrag,
      uniforms: { uOct: { value: octaves }, uSeed: { value: 4.0 } },
      depthTest: false,
      depthWrite: false,
    });
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m);
    quad.frustumCulled = false;
    scene.add(quad);
    const prev = gl.getRenderTarget();
    gl.setRenderTarget(rt);
    gl.render(scene, cam);
    gl.setRenderTarget(prev);
    quad.geometry.dispose();
    m.dispose();
    return () => rt.dispose();
  }, [gl, rt, octaves]);

  const uniforms = useMemo(
    () => ({ uTex: { value: rt.texture }, uRes: { value: new THREE.Vector2(res, res / 2) }, uIntensity: { value: 0 }, uTime: { value: 0 }, uScroll: { value: 0 } }),
    [rt, res],
  );

  useFrame((s) => {
    if (!mat.current) return;
    const u = journey.u;
    const m = motion.current ?? 1;
    // hero stays a deep black void with the galaxy; the gas blooms in as we descend into it
    const bloom = smoothstep(u, U6(0.08), U6(0.5));
    const breath = 1 + 0.05 * Math.sin(s.clock.elapsedTime * 0.35) * m;
    // at the finale the gas settles back a little so the constellation reads clearly against it
    const settle = 1 - 0.28 * smoothstep(u, U(6.3), U(8));
    mat.current.uniforms.uIntensity.value = (0.1 + 1.55 * bloom) * breath * settle;
    mat.current.uniforms.uTime.value = s.clock.elapsedTime * m;
    mat.current.uniforms.uScroll.value = u;
  });

  return (
    <mesh frustumCulled={false} renderOrder={-10}>
      <sphereGeometry args={[600, 48, 24]} />
      <shaderMaterial
        ref={mat}
        uniforms={uniforms}
        vertexShader={skyVert}
        fragmentShader={skyFrag}
        side={THREE.BackSide}
        depthWrite={false}
        depthTest={false}
        toneMapped={false}
      />
    </mesh>
  );
}

/* ------------------------------------------------------------------ */
/* Sparkling nebula dust: the same fine, glittering particle look as   */
/* the hero galaxy, clustered into drifting clouds around the flight.  */
/* ------------------------------------------------------------------ */

const dustVert = /* glsl */ `
uniform float uPixel;
uniform float uTime;
uniform float uFade;
attribute float aScale;
attribute vec3 aColor;
varying vec3 vColor;
varying float vA;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  float z = max(-mv.z, 0.1);
  float size = aScale * uPixel * (46.0 / z);
  gl_PointSize = clamp(size, 1.4 * uPixel, 7.0 * uPixel);
  vColor = aColor;
  float tw = 0.7 + 0.3 * sin(uTime * (0.5 + aScale * 0.6) + position.x * 2.3 + position.z * 1.7);
  // soft near-fade so a particle never pops in your face; thin the big ones so they don't stack to white
  float near = smoothstep(1.5, 7.0, z);
  float big = 1.0 - 0.6 * smoothstep(3.0, 7.0, size / uPixel);
  vA = tw * near * big * uFade;
}
`;

const dustFrag = /* glsl */ `
varying vec3 vColor;
varying float vA;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = pow(smoothstep(0.5, 0.0, d), 2.0);
  gl_FragColor = vec4(vColor, a * 0.85 * vA);
}
`;

function buildDust(count: number) {
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  const sc = new Float32Array(count);
  const palette = ["#4f7dff", "#7f5cff", "#b46cff", "#35d9ff", "#8fa8ff", "#d9ccff"].map((c) => new THREE.Color(c));
  // cluster centres hugging the flight path (from the dive onwards)
  const f = sample(0.3);
  const centres: { c: THREE.Vector3; r: number; col: THREE.Color }[] = [];
  for (let i = 0; i < 18; i++) {
    const u = 0.28 + (i / 17) * 0.72;
    sample(u, f);
    const side = (Math.random() - 0.5) * 2;
    const c = f.pos
      .clone()
      .addScaledVector(f.fwd, 12 + Math.random() * 26)
      .addScaledVector(f.right, side * (6 + Math.random() * 16))
      .addScaledVector(f.up, (Math.random() - 0.5) * 10);
    centres.push({ c, r: 5 + Math.random() * 8, col: palette[i % palette.length] });
  }
  const g = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
  const tmp = new THREE.Color();
  for (let i = 0; i < count; i++) {
    const k = centres[i % centres.length];
    pos.set([k.c.x + g() * k.r * 1.5, k.c.y + g() * k.r * 0.6, k.c.z + g() * k.r * 1.5], i * 3);
    tmp.copy(k.col).lerp(palette[Math.floor(Math.random() * palette.length)], Math.random() * 0.5);
    const b = 0.55 + Math.random() * 0.6;
    col.set([tmp.r * b, tmp.g * b, tmp.b * b], i * 3);
    sc[i] = 0.5 + Math.pow(Math.random(), 3) * 2.2;
  }
  return { pos, col, sc };
}

export function NebulaDust({ count, motion }: { count: number; motion: MotionRef }) {
  const dpr = useThree((s) => s.viewport.dpr);
  const data = useMemo(() => buildDust(count), [count]);
  const mat = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(() => ({ uPixel: { value: 1 }, uTime: { value: 0 }, uFade: { value: 0 } }), []);
  useFrame((s) => {
    if (!mat.current) return;
    mat.current.uniforms.uPixel.value = dpr;
    mat.current.uniforms.uTime.value = s.clock.elapsedTime * (motion.current ?? 1);
    mat.current.uniforms.uFade.value = smoothstep(journey.u, U6(0.2), U6(0.45));
  });
  return (
    <points frustumCulled={false} renderOrder={1}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[data.pos, 3]} />
        <bufferAttribute attach="attributes-aColor" args={[data.col, 3]} />
        <bufferAttribute attach="attributes-aScale" args={[data.sc, 1]} />
      </bufferGeometry>
      <shaderMaterial
        ref={mat}
        uniforms={uniforms}
        vertexShader={dustVert}
        fragmentShader={dustFrag}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
