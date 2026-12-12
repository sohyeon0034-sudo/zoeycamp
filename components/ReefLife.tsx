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
function Reef({ center }: { center: [number, number, number] }) {
  const corals = useMemo(() => Array.from({ length: 26 }, (_, i) => {
    const a = rand(i) * Math.PI * 2, r = 0.8 + rand(i + 50) * 5.5;
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    return { x, z, y: beachY(Math.hypot(center[0] + x, center[2] + z)) - 0.02, kind: i % 6, s: 0.45 + rand(i + 9) * 0.45, rot: rand(i + 3) * 6,
      color: ['#ff7f9e', '#ffb04a', '#b77ce8', '#ff6a55', '#7fd6c4', '#ffd84a'][Math.floor(rand(i + 7) * 6)] };
  }), [center[0], center[2]]);
  const fy = (x: number, z: number) => beachY(Math.hypot(center[0] + x, center[2] + z));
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
  /** Where the reef sits (the snorkel spot). */
  center: [number, number, number];
  playerRef: React.RefObject<THREE.Group>;
  onBite?: () => void;
  onDodge?: () => void;
}

export default function ReefLife({ center, playerRef, onBite, onDodge }: ReefLifeProps) {
  const schoolRefs = useRef<THREE.Group[][]>(SCHOOLS.map(() => []));
  // Two triggerfish guard nests on the reef.
  const nests = useMemo(() => [[2.6, -1.6], [-3.0, 1.4]] as Array<[number, number]>, []);
  const floorAt = (x: number, z: number) => beachY(Math.hypot(center[0] + x, center[2] + z)) + 0.12;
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
      const floor = beachY(Math.hypot(center[0] + x, center[2] + z)) + 0.1, top = SURFACE_Y - 0.06;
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
        if (dPlayerNest < 2.2 && f.cool <= 0) { f.state = 'chase'; f.t = 0; }
      } else if (f.state === 'chase') {
        f.t += dt;
        const dx = px - f.x, dz = pz - f.z, d = Math.hypot(dx, dz);
        const sp = 1.25 * dt;
        f.x += (dx / Math.max(d, 0.001)) * sp; f.z += (dz / Math.max(d, 0.001)) * sp; f.y += (SURFACE_Y - 0.1 - f.y) * Math.min(1, dt * 2);
        if (d < 0.45) { f.state = 'back'; f.cool = 6; onBite?.(); }
        else if (Math.hypot(px - nx, pz - nz) > 4.2 || f.t > 6) { f.state = 'back'; f.cool = 3; onDodge?.(); }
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
      if (angryRefs.current[i]) angryRefs.current[i].visible = f.state === 'chase';
      if (calmRefs.current[i]) calmRefs.current[i].visible = f.state !== 'chase';
    });
  });
  const model = (k: School['kind']) => k === 'tang' ? <BlueTang /> : k === 'baby' ? <BabyFish /> : k === 'needle' ? <Needlefish /> : k === 'big' ? <BigFish /> : <StripedFish />;
  return <group position={[center[0], 0, center[2]]}>
    <Reef center={center} />
    {SCHOOLS.map((s, si) => Array.from({ length: s.n }, (_, i) => <group key={`${si}-${i}`} ref={el => { if (el) schoolRefs.current[si][i] = el; }} scale={s.kind === 'big' ? 0.6 : 0.8}>{model(s.kind)}</group>))}
    {nests.map((_, i) => <group key={`t${i}`} ref={el => { if (el) trigRefs.current[i] = el; }} scale={0.9}>
      <group ref={el => { if (el) calmRefs.current[i] = el; }}><Triggerfish /></group>
      <group ref={el => { if (el) angryRefs.current[i] = el; }} visible={false}><Triggerfish angry /></group>
    </group>)}
    {/* Nest marks: a ring of pale sand */}
    {nests.map(([x, z], i) => <mesh key={`n${i}`} position={[x, floorAt(x, z) - 0.1, z]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.35, 0.6, 20]} /><meshStandardMaterial color="#f6ead0" /></mesh>)}
  </group>;
}
