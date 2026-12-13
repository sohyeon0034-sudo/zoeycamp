import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { beachY } from './PastelNature';

/**
 * A coral reef under the snorkel spot with fish swimming around it.
 * All fish are generic reef species (no characters):
 * blue tang, baby fish school, needlefish, a big silver trevally-like fish,
 * black-and-white striped fish and territorial triggerfish.
 *
 * Triggerfish guard their nest: swim too close and one charges; if it catches you, it nips
 * (onBite). Swimming away in time counts as a dodge (onDodge).
 */

/** Water surface height; the seabed comes from the beach slope (shallow near the island). */
const SURFACE_Y = -0.62;
/** The underwater dive world sits far below the island so its dome hides everything else. */
export const DIVE_Y = -40;
export const DIVE_DEPTH = 4.2;
export const DIVE_RADIUS = 9;
/** Snorkelling height in the underwater world: floating face-down just under the surface. */
export const SNORKEL_Y = DIVE_Y + DIVE_DEPTH - 0.35;
/** Diving height: down near the reef on the sand. */
export const DEEP_Y = DIVE_Y + 1.7;
/** Shared dive state, read by the player and camera every frame. `deep`: swim down to the reef. */
export const dive = { on: false, cx: 0, cz: 0, deep: false };
const rand = (seed: number) => { const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

const M = (color: string, extra: Record<string, unknown> = {}) => <meshStandardMaterial color={color} roughness={0.6} {...extra} />;

/** A simple fish body along +z: body, tail, a dorsal fin and an eye. */
function FishBody({ len, h, w, color, belly, tail, stripes, snout = 0, eye = '#111' }: { len: number; h: number; w: number; color: string; belly?: string; tail?: string; stripes?: { color: string; n: number }; snout?: number; eye?: string }) {
  return <group>
    <mesh scale={[w, h, len]}><sphereGeometry args={[0.5, 14, 10]} />{M(color)}</mesh>
    {belly && <mesh position={[0, -h * 0.18, 0]} scale={[w * 0.92, h * 0.6, len * 0.85]}><sphereGeometry args={[0.5, 12, 8]} />{M(belly)}</mesh>}
    {stripes && Array.from({ length: stripes.n }, (_, i) => { const z = (i - (stripes.n - 1) / 2) * (len * 0.7 / stripes.n); const k = Math.sqrt(Math.max(0.05, 1 - (2 * z / len) ** 2));
      return <mesh key={i} position={[0, 0, z]} scale={[w * k * 1.02, h * k * 1.02, len * 0.06]}><sphereGeometry args={[0.5, 12, 8]} />{M(stripes.color)}</mesh>; })}
    <mesh position={[0, 0, -len * 0.55]} rotation={[Math.PI / 2, 0, 0]} scale={[0.25, 1, 1]}><coneGeometry args={[h * 0.45, len * 0.32, 4]} />{M(tail ?? color)}</mesh>
    <mesh position={[0, h * 0.45, -len * 0.05]} rotation={[-0.4, 0, 0]} scale={[0.15, 1, 1]}><coneGeometry args={[len * 0.14, h * 0.4, 4]} />{M(tail ?? color)}</mesh>
    {snout > 0 && <mesh position={[0, 0, len * 0.5 + snout / 2]} rotation={[Math.PI / 2, 0, 0]}><coneGeometry args={[w * 0.18, snout, 6]} />{M(color)}</mesh>}
    {[-1, 1].map(s => <mesh key={s} position={[s * w * 0.42, h * 0.12, len * 0.3]}><sphereGeometry args={[Math.max(0.012, h * 0.09), 8, 6]} /><meshBasicMaterial color={eye} /></mesh>)}
  </group>;
}

const BlueTang = () => <group>
  <FishBody len={0.34} h={0.24} w={0.08} color="#2f6fe0" tail="#ffd23a" />
  <mesh position={[0, 0.03, -0.02]} scale={[0.085, 0.09, 0.2]}><sphereGeometry args={[0.5, 10, 8]} />{M('#13224a')}</mesh>
</group>;
const BabyFish = () => <FishBody len={0.09} h={0.035} w={0.025} color="#cfe8f2" tail="#ffe27a" />;
const Needlefish = () => <FishBody len={0.6} h={0.05} w={0.04} color="#8f9aa3" belly="#dfe6ea" snout={0.22} />;
const BigFish = () => <FishBody len={0.8} h={0.34} w={0.16} color="#7d8a94" belly="#eef2f4" tail="#5f6b75" />;
const StripedFish = () => <FishBody len={0.26} h={0.17} w={0.07} color="#f2f2ea" stripes={{ color: '#1d1d1d', n: 5 }} tail="#1d1d1d" />;
const Triggerfish = ({ angry }: { angry?: boolean }) => <group>
  <group rotation={[0, 0, 0]} scale={[1, 1, 1]}>
    <mesh scale={[0.1, 0.3, 0.36]} rotation={[Math.PI / 4, 0, 0]}><boxGeometry args={[1, 0.75, 0.75]} />{M('#d9c07a')}</mesh>
    <mesh position={[0.052, 0, 0.02]} scale={[0.02, 0.12, 0.2]}><sphereGeometry args={[0.5, 10, 8]} />{M('#2a3550')}</mesh>
    <mesh position={[-0.052, 0, 0.02]} scale={[0.02, 0.12, 0.2]}><sphereGeometry args={[0.5, 10, 8]} />{M('#2a3550')}</mesh>
    {[-1, 1].map(s => <mesh key={s} position={[s * 0.054, 0.03, 0.1]}><boxGeometry args={[0.004, 0.012, 0.09]} />{M('#4fa8e8')}</mesh>)}
    <mesh position={[0, 0, -0.22]} rotation={[Math.PI / 2, 0, 0]} scale={[0.25, 1, 1]}><coneGeometry args={[0.1, 0.12, 4]} />{M('#2a3550')}</mesh>
    <mesh position={[0, -0.03, 0.2]} scale={[0.04, 0.03, 0.04]}><sphereGeometry args={[0.5, 8, 6]} />{M('#f2a23a')}</mesh>
    {[-1, 1].map(s => <mesh key={s} position={[s * 0.05, 0.05, 0.11]}><sphereGeometry args={[0.016, 8, 6]} /><meshBasicMaterial color={angry ? '#c0262d' : '#111'} /></mesh>)}
  </group>
</group>;

/** Coral clusters on a sandy floor. */
function Reef({ center, floor }: { center: [number, number, number]; floor?: number }) {
  const corals = useMemo(() => Array.from({ length: 26 }, (_, i) => {
    const a = rand(i) * Math.PI * 2, r = 0.8 + rand(i + 50) * 5.5;
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    return { x, z, y: (floor ?? beachY(Math.hypot(center[0] + x, center[2] + z))) - 0.02, kind: i % 6, s: (floor !== undefined ? 1.1 : 0.45) + rand(i + 9) * (floor !== undefined ? 0.9 : 0.45), rot: rand(i + 3) * 6,
      color: ['#ff7f9e', '#ffb04a', '#b77ce8', '#ff6a55', '#7fd6c4', '#ffd84a'][Math.floor(rand(i + 7) * 6)] };
  }), [center[0], center[2], floor]);
  const fy = (x: number, z: number) => floor ?? beachY(Math.hypot(center[0] + x, center[2] + z));
  return <group>
    {corals.map((c, i) => <group key={i} position={[c.x, c.y, c.z]} rotation={[0, c.rot, 0]} scale={c.s}>
      {c.kind === 0 && /* branching */ [0, 1, 2, 3, 4].map(j => <mesh key={j} position={[Math.cos(j * 1.3) * 0.08, 0.2, Math.sin(j * 1.3) * 0.08]} rotation={[Math.cos(j * 1.3) * 0.35, 0, Math.sin(j * 1.3) * 0.35]}><cylinderGeometry args={[0.025, 0.04, 0.42, 6]} />{M(c.color)}</mesh>)}
      {c.kind === 1 && /* brain coral */ <><mesh position={[0, 0.12, 0]} scale={[1, 0.65, 1]}><sphereGeometry args={[0.28, 16, 10]} />{M(c.color, { roughness: 0.9 })}</mesh>
        {[0, 1, 2].map(j => <mesh key={j} position={[0, 0.12 + 0.05 * j, 0]} rotation={[Math.PI / 2, 0, j]} scale={[1, 1, 0.6]}><torusGeometry args={[0.26 - j * 0.07, 0.012, 5, 18]} />{M('#7a3a4a', { transparent: true, opacity: 0.35 })}</mesh>)}</>}
      {c.kind === 2 && /* sea fan */ <mesh position={[0, 0.3, 0]}><circleGeometry args={[0.32, 14, 0, Math.PI]} /><meshStandardMaterial color={c.color} side={THREE.DoubleSide} roughness={0.8} /></mesh>}
      {c.kind === 3 && /* tube coral */ [0, 1, 2, 3].map(j => <mesh key={j} position={[(j % 2) * 0.1 - 0.05, 0.1 + j * 0.02, Math.floor(j / 2) * 0.1 - 0.05]}><cylinderGeometry args={[0.04, 0.04, 0.22 + j * 0.05, 8, 1, true]} /><meshStandardMaterial color={c.color} side={THREE.DoubleSide} /></mesh>)}
      {c.kind === 4 && /* anemone */ Array.from({ length: 10 }, (_, j) => <mesh key={j} position={[Math.cos(j * 0.63) * 0.08, 0.1, Math.sin(j * 0.63) * 0.08]} rotation={[Math.sin(j * 0.63) * 0.5, 0, -Math.cos(j * 0.63) * 0.5]}><capsuleGeometry args={[0.015, 0.16, 4, 6]} />{M('#b8e986')}</mesh>)}
      {c.kind === 5 && /* table coral */ <><mesh position={[0, 0.12, 0]}><cylinderGeometry args={[0.05, 0.06, 0.24, 6]} />{M(c.color)}</mesh><mesh position={[0, 0.25, 0]}><cylinderGeometry args={[0.32, 0.26, 0.04, 14]} />{M(c.color)}</mesh></>}
    </group>)}
    {/* A few rocks and seaweed */}
    {[0, 1, 2, 3, 4].map(i => <mesh key={`r${i}`} position={[Math.cos(i * 1.4) * 3.6, fy(Math.cos(i * 1.4) * 3.6, Math.sin(i * 1.4) * 3.6) + 0.05, Math.sin(i * 1.4) * 3.6]} scale={[1, 0.6, 0.8]}><dodecahedronGeometry args={[0.3, 0]} />{M('#8a8478')}</mesh>)}
    {Array.from({ length: 12 }, (_, i) => { const wx = Math.cos(i * 2.3) * (2 + (i % 4)), wz = Math.sin(i * 2.3) * (2 + (i % 4)); return <mesh key={`w${i}`} position={[wx, fy(wx, wz) + 0.16, wz]}><capsuleGeometry args={[0.015, 0.3, 3, 5]} />{M('#3f9a4a')}</mesh>; })}
  </group>;
}

type School = { kind: 'tang' | 'baby' | 'needle' | 'big' | 'striped'; n: number; r: number; /** 0 = just above the seabed, 1 = just under the surface */ y: number; speed: number; phase: number };
const SCHOOLS: School[] = [
  { kind: 'tang', n: 4, r: 2.2, y: 0.45, speed: 0.35, phase: 0 },
  { kind: 'baby', n: 14, r: 1.4, y: 0.7, speed: 0.6, phase: 1.5 },
  { kind: 'needle', n: 3, r: 3.6, y: 0.95, speed: 0.28, phase: 3 },
  { kind: 'big', n: 2, r: 4.6, y: 0.3, speed: 0.15, phase: 4.2 },
  { kind: 'striped', n: 5, r: 2.9, y: 0.25, speed: -0.3, phase: 2.1 },
];

export interface ReefLifeProps {
  /** Deep dive world: flat floor at this height and the surface this far above it. */
  deep?: boolean;
  /** Where the reef sits (the snorkel spot). */
  center: [number, number, number];
  playerRef: React.RefObject<THREE.Group>;
  onBite?: () => void;
  onDodge?: () => void;
}

export default function ReefLife({ center: liveCenter, playerRef, onBite, onDodge, deep = false }: ReefLifeProps) {
  // The reef stays where you got in; it must not follow the swimmer around.
  const [center] = React.useState(liveCenter);
  const floorY = deep ? DIVE_Y : undefined, surfY = deep ? DIVE_Y + DIVE_DEPTH - 0.6 : SURFACE_Y;
  const fishScale = deep ? 1.5 : 1;
  const schoolRefs = useRef<THREE.Group[][]>(SCHOOLS.map(() => []));
  // Two triggerfish guard nests on the reef.
  const nests = useMemo(() => [[4.6, -3.2], [-5.0, 2.8]] as Array<[number, number]>, []);
  /** Only swimming right into a nest (inside its warning ring) makes the triggerfish charge. */
  const NEST_R = 1.1 * fishScale;
  const floorAt = (x: number, z: number) => (floorY ?? beachY(Math.hypot(center[0] + x, center[2] + z))) + 0.12 * fishScale;
  const trig = useRef(nests.map(([x, z]) => ({ x, z, y: -1, state: 'guard' as 'guard' | 'chase' | 'back', t: 0, cool: 0 })));
  const trigRefs = useRef<THREE.Group[]>([]);
  const angryRefs = useRef<THREE.Group[]>([]);
  const calmRefs = useRef<THREE.Group[]>([]);
  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    SCHOOLS.forEach((s, si) => schoolRefs.current[si].forEach((g, i) => {
      if (!g) return;
      const a = t * s.speed + s.phase + (s.kind === 'baby' ? i * 0.12 : i * (Math.PI * 2 / s.n));
      const wob = s.kind === 'baby' ? Math.sin(i * 2.7) * 0.25 : Math.sin(t * 0.7 + i) * 0.3;
      const r = s.r + wob;
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      const floor = (floorY ?? beachY(Math.hypot(center[0] + x, center[2] + z))) + 0.1 * fishScale, top = surfY - 0.06;
      const f = Math.min(1, Math.max(0, s.y + Math.sin(t * 1.3 + i) * 0.08 + (s.kind === 'baby' ? Math.cos(i * 1.9) * 0.12 : 0)));
      g.position.set(x, floor + (top - floor) * f, z);
      // Face along the circle.
      const dir = s.speed > 0 ? 1 : -1;
      g.rotation.set(0, Math.atan2(-Math.sin(a) * dir, Math.cos(a) * dir), Math.sin(t * 6 + i) * 0.06);
    }));
    // Triggerfish
    const p = playerRef.current?.position;
    const px = p ? p.x - center[0] : 999, pz = p ? p.z - center[2] : 999;
    trig.current.forEach((f, i) => {
      const [nx, nz] = nests[i];
      f.cool = Math.max(0, f.cool - dt);
      const dPlayerNest = Math.hypot(px - nx, pz - nz);
      if (f.state === 'guard') {
        const a = t * 0.8 + i * 3;
        f.x = nx + Math.cos(a) * 0.5; f.z = nz + Math.sin(a) * 0.5; f.y = floorAt(f.x, f.z);
        if (dPlayerNest < NEST_R && f.cool <= 0) { f.state = 'chase'; f.t = 0; }
      } else if (f.state === 'chase') {
        f.t += dt;
        const dx = px - f.x, dz = pz - f.z, d = Math.hypot(dx, dz);
        const sp = 0.85 * dt;
        f.x += (dx / Math.max(d, 0.001)) * sp; f.z += (dz / Math.max(d, 0.001)) * sp; f.y += ((p ? p.y : surfY) - f.y) * Math.min(1, dt * 2);
        if (d < 0.32 * fishScale && dPlayerNest < NEST_R + 0.6) { f.state = 'back'; f.cool = 10; onBite?.(); }
        else if (dPlayerNest > NEST_R + 1.2 || f.t > 4) { f.state = 'back'; f.cool = 4; onDodge?.(); }
      } else {
        const dx = nx - f.x, dz = nz - f.z, d = Math.hypot(dx, dz);
        if (d < 0.5) f.state = 'guard';
        else { f.x += dx / d * 0.9 * dt; f.z += dz / d * 0.9 * dt; f.y += (floorAt(f.x, f.z) - f.y) * Math.min(1, dt); }
      }
      const g = trigRefs.current[i]; if (!g) return;
      const prevX = g.position.x, prevZ = g.position.z;
      g.position.set(f.x, f.y + Math.sin(t * 2 + i) * 0.04, f.z);
      const mx = f.x - prevX, mz = f.z - prevZ;
      if (mx * mx + mz * mz > 1e-7) g.rotation.y = Math.atan2(mx, mz);
      // Getting close (but not in) only makes it look cross: a warning, no chase.
      const cross = f.state === 'chase' || (f.state === 'guard' && dPlayerNest < NEST_R + 1.0);
      if (angryRefs.current[i]) angryRefs.current[i].visible = cross;
      if (calmRefs.current[i]) calmRefs.current[i].visible = !cross;
    });
  });
  const model = (k: School['kind']) => k === 'tang' ? <BlueTang /> : k === 'baby' ? <BabyFish /> : k === 'needle' ? <Needlefish /> : k === 'big' ? <BigFish /> : <StripedFish />;
  return <group position={[center[0], 0, center[2]]}>
    <Reef center={center} floor={floorY} />
    {SCHOOLS.map((s, si) => Array.from({ length: s.n }, (_, i) => <group key={`${si}-${i}`} ref={el => { if (el) schoolRefs.current[si][i] = el; }} scale={(s.kind === 'big' ? 0.6 : 0.8) * fishScale}>{model(s.kind)}</group>))}
    {nests.map((_, i) => <group key={`t${i}`} ref={el => { if (el) trigRefs.current[i] = el; }} scale={0.9 * fishScale}>
      <group ref={el => { if (el) calmRefs.current[i] = el; }}><Triggerfish /></group>
      <group ref={el => { if (el) angryRefs.current[i] = el; }} visible={false}><Triggerfish angry /></group>
    </group>)}
    {/* Nest marks: a ring of pale sand */}
    {nests.map(([x, z], i) => <group key={`n${i}`} position={[x, floorAt(x, z) - 0.1, z]} rotation={[-Math.PI / 2, 0, 0]}>
      <mesh><ringGeometry args={[0.35, 0.6, 20]} /><meshStandardMaterial color="#f6ead0" /></mesh>
      {/* Warning ring: the nest's edge. Stay outside it and nothing bites. */}
      <mesh position={[0, 0, 0.01]}><ringGeometry args={[NEST_R - 0.07, NEST_R, 40]} /><meshBasicMaterial color="#ff5a3c" transparent opacity={0.75} /></mesh>
    </group>)}
  </group>;
}

/**
 * The deep underwater world: an enclosing blue dome (hides the island above), a wide sandy floor,
 * the shimmering surface seen from below, light shafts and rising bubbles. Fog tints everything blue.
 */
export function DiveWorld({ cx, cz, onFloorTap }: { cx: number; cz: number; onFloorTap?: (x: number, z: number) => void }) {
  const rays = useRef<THREE.Mesh[]>([]);
  const bubbles = useRef<THREE.Mesh[]>([]);
  const surf = useRef<THREE.Mesh>(null);
  const snell = useRef<THREE.Mesh>(null);
  const fogRef = useRef<THREE.Fog>(null);
  const domeMat = useRef<THREE.MeshBasicMaterial>(null);
  const shallow = useMemo(() => new THREE.Color('#3f9fe2'), []);
  const deepCol = useMemo(() => new THREE.Color('#0d64c8'), []);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    rays.current.forEach((m, i) => { if (m) (m.material as THREE.MeshBasicMaterial).opacity = 0.07 + Math.sin(t * 0.6 + i * 1.7) * 0.04; });
    bubbles.current.forEach((m, i) => { if (!m) return; const ph = (t * 0.18 + i * 0.137) % 1; m.position.y = DIVE_Y + 0.3 + ph * (DIVE_DEPTH - 0.4); m.position.x = cx + Math.cos(i * 2.4) * (2 + (i % 5)) + Math.sin(t + i) * 0.1; m.position.z = cz + Math.sin(i * 2.4) * (2 + (i % 5)); });
    if (surf.current) { surf.current.rotation.z = t * 0.02; (surf.current.material as THREE.MeshBasicMaterial).opacity = 0.72 + Math.sin(t * 0.9) * 0.05; }
    // Bright patch of sky straight above the viewer (the "window" you see looking up from under water).
    const cam = state.camera.position;
    if (snell.current) { snell.current.position.set(cam.x, DIVE_Y + DIVE_DEPTH - 0.02, cam.z); const k = 1 + Math.sin(t * 1.3) * 0.04; snell.current.scale.set(k, k, 1); }
    // Lighter, clearer water near the surface while snorkelling; deeper blue down by the reef.
    if (fogRef.current) {
      const d = THREE.MathUtils.clamp((DIVE_Y + DIVE_DEPTH - cam.y - 0.6) / 2.4, 0, 1);
      fogRef.current.color.copy(shallow).lerp(deepCol, d);
      fogRef.current.far = THREE.MathUtils.lerp(22, 19, d);
      domeMat.current?.color.copy(fogRef.current.color);
    }
  });
  return <group>
    <fog ref={fogRef} attach="fog" args={['#3f9fe2', 4, 22]} />
    <mesh position={[cx, DIVE_Y + 1, cz]}><sphereGeometry args={[18, 32, 16]} /><meshBasicMaterial ref={domeMat} color="#3f9fe2" side={THREE.BackSide} fog={false} /></mesh>
    <mesh position={[cx, DIVE_Y - 0.01, cz]} rotation={[-Math.PI / 2, 0, 0]} onClick={e => { if ((e.delta ?? 0) > 8) return; e.stopPropagation(); onFloorTap?.(e.point.x, e.point.z); }}><circleGeometry args={[18, 48]} /><meshStandardMaterial color="#a9bcc0" roughness={1} /></mesh>
    {/* Sand ripples */}
    {Array.from({ length: 9 }, (_, i) => <mesh key={`sr${i}`} position={[cx, DIVE_Y + 0.005, cz]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[1.5 + i * 1.6, 1.58 + i * 1.6, 48]} /><meshStandardMaterial color="#95acb4" /></mesh>)}
    {/* Surface from below */}
    <mesh ref={surf} position={[cx, DIVE_Y + DIVE_DEPTH, cz]} rotation={[Math.PI / 2, 0, 0]}><circleGeometry args={[18, 40]} /><meshBasicMaterial color="#7fd0ff" transparent opacity={0.75} side={THREE.DoubleSide} fog={false} /></mesh>
    <mesh ref={snell} rotation={[Math.PI / 2, 0, 0]}><circleGeometry args={[2.4, 32]} /><meshBasicMaterial color="#effcff" transparent opacity={0.4} depthWrite={false} side={THREE.DoubleSide} fog={false} /></mesh>
    <ambientLight intensity={0.28} color="#5fb4ff" />
    {/* Light shafts */}
    {Array.from({ length: 7 }, (_, i) => <mesh key={`ray${i}`} ref={el => { if (el) rays.current[i] = el; }} position={[cx + Math.cos(i * 0.9) * (1.5 + i), DIVE_Y + DIVE_DEPTH / 2, cz + Math.sin(i * 0.9) * (1.5 + i)]} rotation={[0.15, 0, 0.12]}>
      <cylinderGeometry args={[0.25, 0.7, DIVE_DEPTH, 10, 1, true]} /><meshBasicMaterial color="#e8fbff" transparent opacity={0.08} depthWrite={false} side={THREE.DoubleSide} />
    </mesh>)}
    {Array.from({ length: 24 }, (_, i) => <mesh key={`b${i}`} ref={el => { if (el) bubbles.current[i] = el; }}><sphereGeometry args={[0.03 + (i % 3) * 0.015, 8, 6]} /><meshBasicMaterial color="#e8fbff" transparent opacity={0.6} /></mesh>)}
  </group>;
}
