import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { drawPainting } from '../services/paintings';
import { KITES } from '../services/timedActivities';
import { ToyFish } from './SeaToys';

/**
 * Seaside play stations. Every station uses its own frame: local +z points out to sea,
 * so things that belong in the water (jetty, buoys, mangroves) extend along +z.
 */

const WOOD = '#b98a57';
const DARK_WOOD = '#8a6544';

// ------------------------------------------------------------------ kayak & paddleboard rental

export function KayakHull({ color = '#ffcf3a' }: { color?: string }) {
  return <group>
    <mesh scale={[0.36, 0.18, 1.35]}><sphereGeometry args={[1, 16, 10]} /><meshStandardMaterial color={color} roughness={0.4} /></mesh>
    <mesh position={[0, 0.1, -0.05]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.22, 0.42, 1]}><circleGeometry args={[1, 18]} /><meshStandardMaterial color="#2b2f33" /></mesh>
  </group>;
}

export function PaddleBoard({ color = '#7fd3ff' }: { color?: string }) {
  return <group>
    <mesh scale={[0.38, 0.05, 1.45]}><sphereGeometry args={[1, 16, 8]} /><meshStandardMaterial color={color} roughness={0.35} /></mesh>
    <mesh position={[0, 0.045, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.36, 0.7]} /><meshStandardMaterial color="#f6efe2" /></mesh>
  </group>;
}

export function KayakStand() {
  return <group>
    {[-0.7, 0.7].map(x => <group key={x}>
      <mesh position={[x, 0.55, 0]} castShadow><boxGeometry args={[0.08, 1.1, 0.08]} /><meshStandardMaterial color={DARK_WOOD} /></mesh>
      {[0.35, 0.75].map(y => <mesh key={y} position={[x, y, 0]}><boxGeometry args={[0.1, 0.04, 0.5]} /><meshStandardMaterial color={WOOD} /></mesh>)}
    </group>)}
    <group position={[0, 0.48, 0]} rotation={[0, Math.PI / 2, 0]}><KayakHull color="#ffcf3a" /></group>
    <group position={[0, 0.88, 0]} rotation={[0, Math.PI / 2, 0]}><KayakHull color="#ff8a7a" /></group>
    {/* Boards leaning on the side */}
    {[['#7fd3ff', 1.15], ['#b89cff', 1.4]].map(([c, x]) => <group key={c as string} position={[x as number, 0.85, -0.1]} rotation={[0.25, 0, Math.PI / 2 - 0.15]}><PaddleBoard color={c as string} /></group>)}
    {[-1.1, -1.25].map((x, i) => <group key={x} position={[x, 0.7, 0.1]} rotation={[0.1, 0, 0.12 * (i ? -1 : 1)]}>
      <mesh><cylinderGeometry args={[0.018, 0.018, 1.4, 6]} /><meshStandardMaterial color="#3a3f44" /></mesh>
      <mesh position={[0, 0.72, 0]} scale={[1, 1.6, 0.25]}><sphereGeometry args={[0.08, 10, 8]} /><meshStandardMaterial color="#ff8a5a" /></mesh>
    </group>)}
    <group position={[0, 1.35, 0.05]}>
      <mesh><boxGeometry args={[0.9, 0.24, 0.04]} /><meshStandardMaterial color="#f6efe2" /></mesh>
      <mesh position={[0, 0, 0.022]}><planeGeometry args={[0.8, 0.06]} /><meshStandardMaterial color="#3fb7c9" /></mesh>
    </group>
  </group>;
}

// ------------------------------------------------------------------ boat pier + mangroves

export function BoatHull({ kind }: { kind: 'cruise' | 'glass' | 'canoe' }) {
  if (kind === 'canoe') return <group>
    <mesh scale={[0.4, 0.2, 1.5]}><sphereGeometry args={[1, 16, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} /><meshStandardMaterial color="#9a6a3f" side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.36, 1.4, 1]}><circleGeometry args={[1, 18]} /><meshStandardMaterial color="#c99a64" /></mesh>
  </group>;
  return <group>
    <mesh scale={[0.75, 0.3, 1.9]}><sphereGeometry args={[1, 18, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} /><meshStandardMaterial color="#fbfbf8" side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.7, 1.8, 1]}><circleGeometry args={[1, 20]} /><meshStandardMaterial color={kind === 'glass' ? '#6fd3e6' : '#d9b98c'} transparent={kind === 'glass'} opacity={kind === 'glass' ? 0.55 : 1} /></mesh>
    {kind === 'glass' && <mesh position={[0, 0.035, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.42, 0.48, 24]} /><meshStandardMaterial color="#c9ced2" metalness={0.6} /></mesh>}
    {/* Canopy on four poles */}
    {[[-0.5, -0.7], [0.5, -0.7], [-0.5, 0.5], [0.5, 0.5]].map(([x, z], i) => <mesh key={i} position={[x, 0.76, z]}><cylinderGeometry args={[0.02, 0.02, 1.52, 6]} /><meshStandardMaterial color="#c9ced2" /></mesh>)}
    <mesh position={[0, 1.53, -0.1]}><boxGeometry args={[1.15, 0.04, 1.4]} /><meshStandardMaterial color={kind === 'cruise' ? '#ff9a76' : '#7fd3c4'} /></mesh>
    {/* Bench across the middle (seat top at the hips, local y 0.34 above the deck pivot) */}
    <mesh position={[0, 0.3, 0]}><boxGeometry args={[1.2, 0.06, 0.36]} /><meshStandardMaterial color={WOOD} /></mesh>
  </group>;
}

/** Pastel jet ski: rounded hull, white deck, navy saddle and handlebars (rider sits facing +z). */
export function JetSki() {
  return <group>
    <mesh position={[0, 0.05, 0]} scale={[0.42, 0.2, 1.05]}><sphereGeometry args={[1, 22, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} /><meshStandardMaterial color="#6fd6c8" roughness={0.35} side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.4, 1.02, 1]}><circleGeometry args={[1, 24]} /><meshStandardMaterial color="#ffffff" roughness={0.4} /></mesh>
    <mesh position={[0, 0.13, 0.62]} scale={[0.3, 0.14, 0.42]}><sphereGeometry args={[1, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#ff9fb4" roughness={0.35} /></mesh>
    <mesh position={[0, 0.2, -0.12]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.55]}><capsuleGeometry args={[0.13, 0.5, 6, 14]} /><meshStandardMaterial color="#2f2f52" roughness={0.6} /></mesh>
    <mesh position={[0, 0.36, 0.42]} rotation={[0.5, 0, 0]}><cylinderGeometry args={[0.04, 0.05, 0.28, 10]} /><meshStandardMaterial color="#ffffff" /></mesh>
    <mesh position={[0, 0.48, 0.48]} rotation={[0, 0, Math.PI / 2]}><capsuleGeometry args={[0.022, 0.42, 6, 10]} /><meshStandardMaterial color="#2f2f52" /></mesh>
    <mesh position={[0, 0.27, 0.68]} rotation={[-0.5, 0, 0]}><boxGeometry args={[0.36, 0.02, 0.16]} /><meshStandardMaterial color="#cfefff" transparent opacity={0.7} /></mesh>
    {[-1, 1].map(s => <mesh key={s} position={[s * 0.36, 0.08, -0.1]} rotation={[Math.PI / 2, 0, 0]}><capsuleGeometry args={[0.035, 0.7, 4, 10]} /><meshStandardMaterial color="#ffd86b" /></mesh>)}
  </group>;
}

/** Duck pedal boat: round yellow tub, white bench and a big friendly duck head at the bow. */
export function PedalBoat() {
  return <group>
    <mesh position={[0, 0.05, 0]} scale={[0.72, 0.34, 1.0]}><sphereGeometry args={[1, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} /><meshStandardMaterial color="#ffd84a" roughness={0.4} side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, 0.05, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.72, 1.0, 1]}><torusGeometry args={[1, 0.06, 10, 40]} /><meshStandardMaterial color="#ffffff" roughness={0.35} /></mesh>
    <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.68, 0.95, 1]}><circleGeometry args={[1, 28]} /><meshStandardMaterial color="#fff3c4" /></mesh>
    <mesh position={[0, 0.3, -0.05]}><boxGeometry args={[1.0, 0.07, 0.36]} /><meshStandardMaterial color="#ffffff" /></mesh>
    <mesh position={[0, 0.5, -0.24]} rotation={[-0.2, 0, 0]}><boxGeometry args={[1.0, 0.36, 0.06]} /><meshStandardMaterial color="#ffffff" /></mesh>
    {/* Pedal box in front of the seat */}
    <mesh position={[0, 0.16, 0.42]}><boxGeometry args={[0.5, 0.18, 0.22]} /><meshStandardMaterial color="#8fd3ff" /></mesh>
    {/* Duck head on a curved neck at the bow */}
    <mesh position={[0, 0.35, 0.86]} rotation={[0.35, 0, 0]}><cylinderGeometry args={[0.14, 0.2, 0.5, 16]} /><meshStandardMaterial color="#ffd84a" roughness={0.4} /></mesh>
    <mesh position={[0, 0.68, 0.96]}><sphereGeometry args={[0.24, 20, 16]} /><meshStandardMaterial color="#ffd84a" roughness={0.4} /></mesh>
    <mesh position={[0, 0.64, 1.2]} rotation={[Math.PI / 2, 0, 0]} scale={[1.3, 1, 0.55]}><coneGeometry args={[0.09, 0.18, 14]} /><meshStandardMaterial color="#ff9f4a" /></mesh>
    {[-1, 1].map(s => <group key={s}>
      <mesh position={[s * 0.11, 0.75, 1.16]}><sphereGeometry args={[0.035, 10, 8]} /><meshBasicMaterial color="#2a1a12" /></mesh>
      <mesh position={[s * 0.17, 0.66, 1.12]} scale={[1, 0.6, 0.4]}><sphereGeometry args={[0.04, 10, 8]} /><meshStandardMaterial color="#ff9fb4" emissive="#ff9fb4" emissiveIntensity={0.2} /></mesh>
    </group>)}
    <mesh position={[0, 0.25, -0.98]} rotation={[-0.6, 0, 0]} scale={[1, 0.5, 1]}><coneGeometry args={[0.2, 0.3, 14]} /><meshStandardMaterial color="#ffd84a" /></mesh>
  </group>;
}

/** White spray fanning out behind a fast jet ski. Follows the player. */
export function WakeSpray({ playerRef }: { playerRef: React.RefObject<THREE.Group> }) {
  const root = useRef<THREE.Group>(null);
  const drops = useRef<THREE.Mesh[]>([]);
  useFrame(({ clock }) => {
    const p = playerRef.current;
    if (!p || !root.current) return;
    root.current.position.set(p.position.x, -0.45, p.position.z);
    root.current.rotation.y = p.rotation.y;
    const t = clock.elapsedTime;
    drops.current.forEach((m, i) => {
      if (!m) return;
      const k = (t * 1.6 + i / drops.current.length) % 1;
      const side = i % 2 ? 1 : -1;
      m.position.set(side * (0.2 + k * 0.7), Math.sin(k * Math.PI) * 0.45, -0.9 - k * 1.6);
      m.scale.setScalar(Math.max(0.001, (1 - k) * 1.1));
    });
  });
  return <group ref={root}>{Array.from({ length: 18 }, (_, i) => <mesh key={i} ref={el => { if (el) drops.current[i] = el; }}><sphereGeometry args={[0.08, 8, 6]} /><meshStandardMaterial color="#ffffff" transparent opacity={0.85} /></mesh>)}</group>;
}

export const CANOE_LOOP = { cx: 3.6, cz: 6.6, r: 2.0 };

export function BoatPier({ active }: { active: boolean }) {
  return <group>
    {/* Jetty out over the water */}
    {Array.from({ length: 12 }, (_, i) => <mesh key={i} position={[0, 0.22, -0.4 + i * 0.5]} castShadow><boxGeometry args={[1.3, 0.06, 0.46]} /><meshStandardMaterial color={i % 2 ? WOOD : '#c49768'} /></mesh>)}
    {[0, 2, 4, 5.4].flatMap(z => [-0.62, 0.62].map(x => <mesh key={`${x}${z}`} position={[x, -0.2, z]}><cylinderGeometry args={[0.06, 0.07, 1.0, 7]} /><meshStandardMaterial color={DARK_WOOD} /></mesh>))}
    {[[-0.6, 5.4], [0.6, 5.4]].map(([x, z]) => <mesh key={`b${x}`} position={[x, 0.4, z]}><cylinderGeometry args={[0.06, 0.06, 0.3, 8]} /><meshStandardMaterial color="#2b2f33" /></mesh>)}
    {/* Sign */}
    <group position={[-0.85, 0, -0.2]}>
      <mesh position={[0, 0.6, 0]}><cylinderGeometry args={[0.03, 0.03, 1.2, 6]} /><meshStandardMaterial color={DARK_WOOD} /></mesh>
      <mesh position={[0, 1.15, 0]}><boxGeometry args={[0.6, 0.26, 0.04]} /><meshStandardMaterial color="#f6efe2" /></mesh>
      <mesh position={[0, 1.15, 0.022]}><planeGeometry args={[0.5, 0.05]} /><meshStandardMaterial color="#ff9a76" /></mesh>
    </group>
    {/* Moored tour boat (out on tour while you ride) */}
    {!active && <group position={[-1.35, -0.45, 4.2]}><BoatHull kind="cruise" /></group>}
  </group>;
}

// ------------------------------------------------------------------ beachcombing & treasure

export function TreasureSign() {
  return <group>
    <mesh position={[0, 0.6, 0]}><cylinderGeometry args={[0.04, 0.05, 1.2, 6]} /><meshStandardMaterial color={DARK_WOOD} /></mesh>
    <group position={[0, 1.05, 0.04]} rotation={[-0.1, 0, 0.04]}>
      <mesh><boxGeometry args={[0.7, 0.48, 0.03]} /><meshStandardMaterial color={WOOD} /></mesh>
      <mesh position={[0, 0, 0.017]}><planeGeometry args={[0.62, 0.4]} /><meshStandardMaterial color="#f1e2b8" /></mesh>
      {[[-0.15, 0.05], [0.05, -0.05], [0.18, 0.08]].map(([x, y], i) => <mesh key={i} position={[x, y, 0.02]} rotation={[0, 0, 0.6]}><planeGeometry args={[0.1, 0.008]} /><meshStandardMaterial color="#8a6544" /></mesh>)}
      {[0.785, -0.785].map(r => <mesh key={r} position={[0.2, -0.08, 0.021]} rotation={[0, 0, r]}><planeGeometry args={[0.08, 0.018]} /><meshStandardMaterial color="#e5484d" /></mesh>)}
    </group>
    {/* Big X in the sand */}
    {[0.785, -0.785].map(r => <mesh key={r} position={[0, 0.02, 1.0]} rotation={[-Math.PI / 2, 0, r]}><planeGeometry args={[0.5, 0.08]} /><meshStandardMaterial color="#c9884f" /></mesh>)}
    <group position={[0.5, 0, 0.4]}>
      <mesh position={[0, 0.09, 0]}><cylinderGeometry args={[0.1, 0.08, 0.18, 14, 1, true]} /><meshStandardMaterial color="#7fd3ff" side={THREE.DoubleSide} /></mesh>
      <mesh position={[0.08, 0.25, 0]} rotation={[0, 0, -0.5]}><cylinderGeometry args={[0.012, 0.012, 0.35, 5]} /><meshStandardMaterial color="#ff8a5a" /></mesh>
    </group>
    {[[-0.5, 0.6, '#ffd3dc'], [-0.3, 1.3, '#ffffff'], [0.3, 1.5, '#ffe3b0']].map(([x, z, c], i) => <mesh key={i} position={[x as number, 0.03, z as number]} rotation={[0, i, 0]} scale={[1, 0.4, 0.8]}><sphereGeometry args={[0.06, 10, 6]} /><meshStandardMaterial color={c as string} /></mesh>)}
  </group>;
}

// ------------------------------------------------------------------ swim race buoys

export function SwimBuoys() {
  return <group>
    <mesh position={[0, 0.8, 0]}><cylinderGeometry args={[0.035, 0.035, 1.6, 6]} /><meshStandardMaterial color="#ffffff" /></mesh>
    <mesh position={[0.22, 1.42, 0]}><boxGeometry args={[0.44, 0.28, 0.01]} /><meshStandardMaterial color="#e5484d" /></mesh>
    {[-0.9, 0.9].map(x => <group key={x}>
      {Array.from({ length: 10 }, (_, i) => <mesh key={i} position={[x, -0.45, 2 + i * 0.95]}><sphereGeometry args={[0.1, 10, 8]} /><meshStandardMaterial color={i % 2 ? '#ffffff' : '#e5484d'} /></mesh>)}
      <mesh position={[x, -0.47, 6.3]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.01, 0.01, 8.6, 4]} /><meshStandardMaterial color="#f2f2f2" /></mesh>
    </group>)}
    <mesh position={[0, -0.35, 11.2]}><sphereGeometry args={[0.3, 14, 10]} /><meshStandardMaterial color="#ff8a2a" /></mesh>
  </group>;
}

// ------------------------------------------------------------------ tide pools

export function TidePool() {
  const rocks = useMemo(() => Array.from({ length: 11 }, (_, i) => ({ a: i * 0.62 + 0.3, r: 1.25 + (i % 3) * 0.18, s: 0.16 + (i % 4) * 0.06 })), []);
  return <group>
    {rocks.map((r, i) => <mesh key={i} position={[Math.cos(r.a) * r.r, 0.08, Math.sin(r.a) * r.r * 0.8 + 0.3]} rotation={[0.2, i, 0.1]} scale={[r.s * 1.3, r.s * 0.6, r.s]} castShadow><dodecahedronGeometry args={[1, 0]} /><meshStandardMaterial color={i % 2 ? '#5d6063' : '#4c5053'} flatShading /></mesh>)}
    {[[0, 0.3, 0.55], [-0.75, 0.9, 0.35], [0.7, 1.0, 0.32]].map(([x, z, r], i) => <group key={i} position={[x, 0.035, z]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[r, 18]} /><meshStandardMaterial color="#5fc4c8" transparent opacity={0.8} roughness={0.1} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.005, 0]}><ringGeometry args={[r, r + 0.06, 18]} /><meshStandardMaterial color="#3f4448" /></mesh>
    </group>)}
    {/* Starfish, anemones, a little crab */}
    <group position={[0.1, 0.045, 0.2]}>{[0, 1, 2, 3, 4].map(k => <mesh key={k} rotation={[-Math.PI / 2, 0, (k * Math.PI * 2) / 5]} position={[Math.cos((k * Math.PI * 2) / 5) * 0.04, 0, -Math.sin((k * Math.PI * 2) / 5) * 0.04]}><planeGeometry args={[0.1, 0.03]} /><meshStandardMaterial color="#ff8a5a" side={THREE.DoubleSide} /></mesh>)}</group>
    {[[-0.8, 0.85, '#ff7aa2'], [0.7, 1.05, '#b89cff']].map(([x, z, c], i) => <group key={i} position={[x as number, 0.05, z as number]}>
      {Array.from({ length: 6 }, (_, k) => <mesh key={k} position={[Math.cos(k) * 0.03, 0.03, Math.sin(k) * 0.03]} rotation={[Math.sin(k) * 0.5, 0, Math.cos(k) * 0.5]}><cylinderGeometry args={[0.008, 0.012, 0.08, 4]} /><meshStandardMaterial color={c as string} /></mesh>)}
    </group>)}
    <group position={[-0.25, 0.06, 0.55]}>
      <mesh scale={[1, 0.5, 0.8]}><sphereGeometry args={[0.05, 10, 8]} /><meshStandardMaterial color="#e5484d" /></mesh>
      {[-1, 1].map(s => <mesh key={s} position={[s * 0.06, 0.01, 0.03]}><sphereGeometry args={[0.018, 6, 5]} /><meshStandardMaterial color="#e5484d" /></mesh>)}
    </group>
  </group>;
}

// ------------------------------------------------------------------ bioluminescent cove

export function PlanktonCove() {
  return <group>
    <mesh position={[0, 0.22, -0.2]}><boxGeometry args={[1.1, 0.08, 0.32]} /><meshStandardMaterial color="#9a8a76" /></mesh>
    {[-0.45, 0.45].map(x => <mesh key={x} position={[x, 0.1, -0.2]}><boxGeometry args={[0.08, 0.2, 0.26]} /><meshStandardMaterial color="#7d6b58" /></mesh>)}
    {[-0.75, 0.75].map(x => <group key={x} position={[x, 0, 0.2]}>
      <mesh position={[0, 0.4, 0]}><cylinderGeometry args={[0.02, 0.02, 0.8, 5]} /><meshStandardMaterial color={DARK_WOOD} /></mesh>
      <mesh position={[0, 0.85, 0]}><sphereGeometry args={[0.09, 12, 10]} /><meshStandardMaterial color="#9ff6ff" emissive="#3fe0ff" emissiveIntensity={1.2} transparent opacity={0.9} /></mesh>
    </group>)}
    <group position={[0, 0.55, -0.4]}>
      <mesh position={[0, -0.25, 0]}><cylinderGeometry args={[0.025, 0.025, 0.6, 5]} /><meshStandardMaterial color={DARK_WOOD} /></mesh>
      <mesh position={[0, 0.12, 0]}><boxGeometry args={[0.5, 0.2, 0.03]} /><meshStandardMaterial color="#1f2a44" /></mesh>
      {[-0.15, 0, 0.15].map(x => <mesh key={x} position={[x, 0.12, 0.02]}><sphereGeometry args={[0.02, 6, 5]} /><meshStandardMaterial color="#9ff6ff" emissive="#3fe0ff" emissiveIntensity={1.5} /></mesh>)}
    </group>
  </group>;
}

/** Blue sparks lighting up in the water around the player's feet. */
export function PlanktonGlow({ playerRef }: { playerRef: React.RefObject<THREE.Group> }) {
  const root = useRef<THREE.Group>(null);
  const dots = useRef<THREE.Mesh[]>([]);
  const seeds = useMemo(() => Array.from({ length: 40 }, (_, i) => ({ a: i * 2.39, r: 0.2 + (i % 8) * 0.18, s: 0.6 + (i % 5) * 0.3, o: i / 40 })), []);
  useFrame(({ clock }) => {
    if (!root.current || !playerRef.current) return;
    root.current.position.set(playerRef.current.position.x, -0.44, playerRef.current.position.z);
    const t = clock.elapsedTime;
    dots.current.forEach((m, i) => {
      if (!m) return;
      const d = seeds[i];
      const pulse = (Math.sin(t * d.s * 3 + d.o * 20) + 1) / 2;
      m.position.set(Math.cos(d.a + t * 0.15) * d.r, 0, Math.sin(d.a + t * 0.15) * d.r);
      m.scale.setScalar(0.4 + pulse * 0.9);
      (m.material as THREE.MeshBasicMaterial).opacity = 0.25 + pulse * 0.75 * (1 - d.r / 1.8);
    });
  });
  return <group ref={root}>{seeds.map((_, i) => <mesh key={i} ref={el => { if (el) dots.current[i] = el; }}><sphereGeometry args={[0.03, 6, 5]} /><meshBasicMaterial color="#6ff3ff" transparent opacity={0.6} depthWrite={false} toneMapped={false} /></mesh>)}</group>;
}

// ------------------------------------------------------------------ beach volleyball

export const VOLLEY_CYCLE = 2.2;
export function VolleyballCourt({ active }: { active: boolean }) {
  const ball = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!ball.current) return;
    if (!active) { ball.current.position.set(0.9, 0.11, -2.3); return; }
    // Out over the net and back: player side (-z) → far side (+z) → player side.
    const p = (clock.elapsedTime % VOLLEY_CYCLE) / VOLLEY_CYCLE;
    const half = p < 0.5 ? p * 2 : (p - 0.5) * 2;
    const from = p < 0.5 ? -1.6 : 1.9, to = p < 0.5 ? 1.9 : -1.6;
    ball.current.position.set(Math.sin(p * Math.PI * 2) * 0.3, 1.05 + Math.sin(half * Math.PI) * 1.6, from + (to - from) * half);
    ball.current.rotation.x += 0.15;
  });
  return <group>
    <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[3.6, 6.4]} /><meshStandardMaterial color="#f1dcac" roughness={1} /></mesh>
    {[[-1.6, 0, 0.04, 6], [1.6, 0, 0.04, 6], [0, -3, 3.24, 0.04], [0, 3, 3.24, 0.04]].map(([x, z, w, d], i) => <mesh key={i} position={[x, 0.02, z]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[w, d]} /><meshStandardMaterial color="#3fb7c9" /></mesh>)}
    {[-1.85, 1.85].map(x => <mesh key={x} position={[x, 0.85, 0]} castShadow><cylinderGeometry args={[0.04, 0.04, 1.7, 8]} /><meshStandardMaterial color="#f2f2f2" /></mesh>)}
    <mesh position={[0, 1.38, 0]}><boxGeometry args={[3.7, 0.36, 0.01]} /><meshStandardMaterial color="#ffffff" transparent opacity={0.35} wireframe /></mesh>
    <mesh position={[0, 1.57, 0]}><boxGeometry args={[3.7, 0.05, 0.02]} /><meshStandardMaterial color="#ffffff" /></mesh>
    <mesh ref={ball} position={[0.9, 0.11, -2.3]} castShadow><sphereGeometry args={[0.11, 14, 10]} /><meshStandardMaterial color="#fff6d8" /></mesh>
    {active && <DuckBuddy />}
  </group>;
}

const DUCK = { body: '#ffd84d', head: '#ffe066', wing: '#ffcc2e', beak: '#ff9a2e', bow: '#e8434f', knot: '#c22f3c', cheek: '#ffb1a8', eye: '#2b2118' };

/**
 * 덕덕이 (the island's duck MC from the story scenes) as a little clay buddy on the far side of the net.
 * Only there while a rally is on: pops in, sidesteps under the ball, and sends it back over the net,
 * a jumping header on one rally and a wing bump on the next, with a quack (beak opens) and a happy wiggle.
 * About 20 small meshes, mounted only during play.
 */
function DuckBuddy() {
  const root = useRef<THREE.Group>(null);
  const hop = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const wingL = useRef<THREE.Group>(null);
  const wingR = useRef<THREE.Group>(null);
  const lowerBeak = useRef<THREE.Group>(null);
  const born = useRef(-1);
  useFrame(({ clock }) => {
    if (!root.current || !hop.current) return;
    const t = clock.elapsedTime;
    if (born.current < 0) born.current = t;
    const pop = Math.min(1, (t - born.current) / 0.35);
    // The ball reaches this side at the middle of each cycle (see VolleyballCourt).
    const p = (t % VOLLEY_CYCLE) / VOLLEY_CYCLE;
    const header = Math.floor(t / VOLLEY_CYCLE) % 2 === 0;
    const near = Math.max(0, 1 - Math.abs(p - 0.5) / 0.14); // 0 → 1 at contact
    const crouch = p > 0.34 && p < 0.44 ? Math.sin(((p - 0.34) / 0.1) * Math.PI) : 0;
    const jump = header ? Math.sin(Math.min(1, near) * Math.PI / 2) * 0.3 : near * 0.08;
    root.current.position.x = Math.sin(p * Math.PI * 2) * 0.3; // stays under the ball
    root.current.scale.setScalar(0.001 + pop * (1 + Math.sin(pop * Math.PI) * 0.18));
    hop.current.position.y = jump;
    hop.current.scale.set(1 + crouch * 0.12, 1 - crouch * 0.16 + jump * 0.25, 1 + crouch * 0.12);
    hop.current.rotation.z = near > 0 ? 0 : Math.sin(t * 7) * 0.07; // waddle while waiting
    if (head.current) head.current.rotation.x = header ? -near * 0.45 : Math.sin(t * 3) * 0.06;
    const flap = Math.sin(t * 9) * 0.15;
    // Wings hang out a little and flap; arms-up on a header, one big wing bump on the other rallies.
    if (wingL.current) wingL.current.rotation.z = -0.25 - flap - (header ? near * 0.9 : 0);
    if (wingR.current) wingR.current.rotation.z = 0.25 + flap + (header ? near * 0.9 : near * 2.1);
    if (lowerBeak.current) lowerBeak.current.rotation.x = near > 0.4 ? 0.5 : 0.05;
  });
  return <group ref={root} position={[0, 0, 2.15]} rotation={[0, Math.PI, 0]}>
    <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.24, 18]} /><meshBasicMaterial color="#000000" transparent opacity={0.12} depthWrite={false} /></mesh>
    <group ref={hop}>
      {[-1, 1].map(s => <mesh key={s} position={[s * 0.1, 0.03, 0.06]} scale={[1, 0.45, 1.4]}><sphereGeometry args={[0.07, 12, 8]} /><meshStandardMaterial color={DUCK.beak} roughness={0.55} /></mesh>)}
      <mesh position={[0, 0.27, 0]} scale={[1, 0.88, 0.95]} castShadow><sphereGeometry args={[0.25, 22, 16]} /><meshStandardMaterial color={DUCK.body} roughness={0.5} /></mesh>
      <mesh position={[0, 0.3, -0.24]} rotation={[-0.9, 0, 0]}><coneGeometry args={[0.08, 0.16, 12]} /><meshStandardMaterial color={DUCK.body} roughness={0.5} /></mesh>
      {[[-1, wingL], [1, wingR]].map(([s, ref]) => <group key={s as number} ref={ref as React.RefObject<THREE.Group>} position={[(s as number) * 0.22, 0.34, -0.01]}>
        <mesh position={[(s as number) * 0.05, -0.08, 0]} scale={[0.45, 1, 0.8]}><sphereGeometry args={[0.13, 14, 10]} /><meshStandardMaterial color={DUCK.wing} roughness={0.5} /></mesh>
      </group>)}
      {/* Red bow tie at the neck */}
      <group position={[0, 0.45, 0.19]}>
        {[-1, 1].map(s => <mesh key={s} position={[s * 0.05, 0, 0]} rotation={[0, 0, s * Math.PI / 2]}><coneGeometry args={[0.045, 0.08, 4]} /><meshStandardMaterial color={DUCK.bow} roughness={0.45} /></mesh>)}
        <mesh><sphereGeometry args={[0.025, 10, 8]} /><meshStandardMaterial color={DUCK.knot} roughness={0.45} /></mesh>
      </group>
      <group ref={head} position={[0, 0.6, 0.03]}>
        <mesh castShadow><sphereGeometry args={[0.19, 22, 16]} /><meshStandardMaterial color={DUCK.head} roughness={0.5} /></mesh>
        <mesh position={[0.02, 0.2, -0.02]} rotation={[0, 0, -0.5]}><coneGeometry args={[0.035, 0.1, 10]} /><meshStandardMaterial color={DUCK.body} roughness={0.5} /></mesh>
        {/* Beak: upper half stays, lower half opens for a quack */}
        <mesh position={[0, -0.02, 0.17]} scale={[1.25, 0.42, 1]}><sphereGeometry args={[0.08, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color={DUCK.beak} roughness={0.5} side={THREE.DoubleSide} /></mesh>
        <group ref={lowerBeak} position={[0, -0.025, 0.14]}>
          <mesh position={[0, 0, 0.03]} scale={[1.15, 0.35, 0.95]}><sphereGeometry args={[0.075, 14, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} /><meshStandardMaterial color="#f08a22" roughness={0.5} side={THREE.DoubleSide} /></mesh>
        </group>
        {[-1, 1].map(s => <group key={s}>
          <mesh position={[s * 0.07, 0.05, 0.16]}><sphereGeometry args={[0.026, 10, 8]} /><meshBasicMaterial color={DUCK.eye} /></mesh>
          <mesh position={[s * 0.07 + 0.008, 0.062, 0.182]}><sphereGeometry args={[0.008, 6, 5]} /><meshBasicMaterial color="#ffffff" /></mesh>
          <mesh position={[s * 0.12, -0.03, 0.13]} scale={[1, 0.7, 0.4]}><sphereGeometry args={[0.035, 10, 8]} /><meshStandardMaterial color={DUCK.cheek} roughness={0.6} transparent opacity={0.85} /></mesh>
        </group>)}
      </group>
    </group>
  </group>;
}

// ------------------------------------------------------------------ kites

/** Thick, softly bevelled clay piece from a 2D outline (faces +z, centred on the origin). */
function ClayPiece({ shape, color, depth = 0.05, z = 0 }: { shape: THREE.Shape; color: string; depth?: number; z?: number }) {
  const geo = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.025, bevelSegments: 3, curveSegments: 20 });
    g.translate(0, 0, -depth / 2 + z);
    return g;
  }, [shape, depth, z]);
  return <mesh geometry={geo}><meshStandardMaterial color={color} roughness={0.6} /></mesh>;
}

const kiteShapes = {
  diamond: (w: number, h: number) => { const s = new THREE.Shape(); s.moveTo(0, h * 0.6); s.quadraticCurveTo(w * 0.5, h * 0.12, w * 0.5, 0.05 * h); s.quadraticCurveTo(w * 0.3, -h * 0.2, 0, -h * 0.4); s.quadraticCurveTo(-w * 0.3, -h * 0.2, -w * 0.5, 0.05 * h); s.quadraticCurveTo(-w * 0.5, h * 0.12, 0, h * 0.6); return s; },
  heart: (r: number) => { const s = new THREE.Shape(); s.moveTo(0, -r); s.bezierCurveTo(-r * 1.4, -r * 0.1, -r * 1.1, r * 1.05, 0, r * 0.45); s.bezierCurveTo(r * 1.1, r * 1.05, r * 1.4, -r * 0.1, 0, -r); return s; },
  star: (ro: number, ri: number) => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? ri : ro; const x = Math.cos(a) * r, y = Math.sin(a) * r; if (i) s.lineTo(x, y); else s.moveTo(x, y); } s.closePath(); return s; },
  fish: (L: number) => { const s = new THREE.Shape(); s.moveTo(L * 0.5, 0); s.quadraticCurveTo(L * 0.2, L * 0.36, -L * 0.2, L * 0.12); s.lineTo(-L * 0.5, L * 0.3); s.quadraticCurveTo(-L * 0.42, 0, -L * 0.5, -L * 0.3); s.lineTo(-L * 0.2, -L * 0.12); s.quadraticCurveTo(L * 0.2, -L * 0.36, L * 0.5, 0); return s; },
  arch: (ro: number, ri: number) => { const s = new THREE.Shape(); s.absarc(0, 0, ro, 0, Math.PI, false); s.absarc(0, 0, ri, Math.PI, 0, true); s.closePath(); return s; },
};

/** Ribbon tail with little bows, hanging below a kite. */
function KiteTail({ color, bow, y = -0.42, n = 4 }: { color: string; bow: string; y?: number; n?: number }) {
  return <group position={[0, y, 0]}>
    <mesh position={[0, -n * 0.11, 0]}><boxGeometry args={[0.025, n * 0.22, 0.01]} /><meshStandardMaterial color={color} /></mesh>
    {Array.from({ length: n }, (_, i) => <group key={i} position={[Math.sin(i * 1.3) * 0.03, -0.12 - i * 0.2, 0]}>
      {[-1, 1].map(s => <mesh key={s} position={[s * 0.045, 0, 0]} rotation={[0, 0, s * Math.PI / 2]} scale={[1, 1, 0.4]}><coneGeometry args={[0.04, 0.08, 10]} /><meshStandardMaterial color={bow} /></mesh>)}
      <mesh><sphereGeometry args={[0.022, 8, 6]} /><meshStandardMaterial color={bow} /></mesh>
    </group>)}
  </group>;
}

/** Tiny happy face for character kites. */
function KiteFace({ y = 0, s = 1 }: { y?: number; s?: number }) {
  return <group position={[0, y, 0.06]} scale={s}>
    {[-1, 1].map(k => <mesh key={k} position={[k * 0.08, 0.02, 0]}><sphereGeometry args={[0.025, 10, 8]} /><meshBasicMaterial color="#3a2618" /></mesh>)}
    <mesh position={[0, -0.04, 0]} rotation={[0, 0, Math.PI]}><torusGeometry args={[0.03, 0.009, 6, 12, Math.PI]} /><meshBasicMaterial color="#3a2618" /></mesh>
    {[-1, 1].map(k => <mesh key={`c${k}`} position={[k * 0.13, -0.03, -0.005]} scale={[1.4, 0.8, 0.4]}><sphereGeometry args={[0.022, 8, 6]} /><meshBasicMaterial color="#ff9fb4" /></mesh>)}
  </group>;
}

export function KiteShape({ id }: { id: string }) {
  const k = KITES.find(x => x.id === id) ?? KITES[0];
  const [c0, c1, c2] = k.colors;
  const shapes = useMemo(() => ({
    diamond: kiteShapes.diamond(0.8, 1.0), diamondIn: kiteShapes.diamond(0.48, 0.6),
    heart: kiteShapes.heart(0.36), heartIn: kiteShapes.heart(0.2),
    star: kiteShapes.star(0.46, 0.22), fish: kiteShapes.fish(1.0),
    arches: (k.colors).map((_, i) => kiteShapes.arch(0.55 - i * 0.075, 0.48 - i * 0.075)),
  }), [k]);
  if (id === 'fish') return <group>
    <ClayPiece shape={shapes.fish} color={c0} />
    {[0.0, 0.14, -0.14].map((x, i) => <mesh key={i} position={[x - 0.02, 0, 0.055]} scale={[1, 1.3, 0.3]}><sphereGeometry args={[0.06, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color={c1} /></mesh>)}
    <mesh position={[0.3, 0.05, 0.06]}><sphereGeometry args={[0.035, 10, 8]} /><meshBasicMaterial color="#3a2618" /></mesh>
    <group rotation={[0, 0, Math.PI / 2]} position={[-0.42, 0, 0]}><KiteTail color={c2} bow={c1} y={0} n={3} /></group>
  </group>;
  if (id === 'rainbow') return <group position={[0, -0.15, 0]}>
    {shapes.arches.map((sh, i) => <ClayPiece key={i} shape={sh} color={k.colors[i]} depth={0.04} z={i * 0.004} />)}
    {[-0.52, 0.52].map(x => <group key={x} position={[x, -0.02, 0.02]}>{[[0, 0, 0.1], [0.09, 0.02, 0.08], [-0.09, 0.02, 0.08]].map(([px, py, r], j) => <mesh key={j} position={[px, py, 0]}><sphereGeometry args={[r, 12, 10]} /><meshStandardMaterial color="#ffffff" /></mesh>)}</group>)}
  </group>;
  if (id === 'star') return <group>
    <ClayPiece shape={shapes.star} color={c0} depth={0.06} />
    <KiteFace s={0.9} />
    <KiteTail color={c1} bow={c2} y={-0.3} />
  </group>;
  if (id === 'heart') return <group>
    <ClayPiece shape={shapes.heart} color={c0} />
    <ClayPiece shape={shapes.heartIn} color={c1} depth={0.02} z={0.05} />
    <KiteTail color={c2} bow={c0} y={-0.38} />
  </group>;
  if (id === 'octopus') return <group>
    <mesh scale={[1, 1.05, 0.55]}><sphereGeometry args={[0.32, 22, 16]} /><meshStandardMaterial color={c0} roughness={0.6} /></mesh>
    {[[-0.12, 0.14], [0.13, 0.1], [0.02, 0.22]].map(([x, y], i) => <mesh key={i} position={[x, y, 0.16]} scale={[1, 1, 0.4]}><sphereGeometry args={[0.035, 8, 6]} /><meshStandardMaterial color={c1} /></mesh>)}
    <KiteFace y={-0.05} s={1.1} />
    {Array.from({ length: 6 }, (_, i) => <group key={i} position={[-0.25 + i * 0.1, -0.3, 0]}>
      {[0, 1, 2].map(j => <mesh key={j} position={[Math.sin(j * 1.4 + i) * 0.03, -j * 0.1, 0]} scale={[1, 1.2, 0.6]}><sphereGeometry args={[0.04 - j * 0.007, 10, 8]} /><meshStandardMaterial color={j === 2 ? c2 : c0} /></mesh>)}
    </group>)}
  </group>;
  // ray: rounded diamond with a lighter inset, a bow at the nose and a long ribbon tail
  return <group>
    <ClayPiece shape={shapes.diamond} color={c0} />
    <ClayPiece shape={shapes.diamondIn} color={c1} depth={0.02} z={0.05} />
    <KiteTail color={c2} bow={c0} y={-0.4} n={5} />
  </group>;
}

export function KiteStand() {
  return <group>
    {[-0.6, 0.6].map(x => <mesh key={x} position={[x, 0.75, 0]}><cylinderGeometry args={[0.035, 0.035, 1.5, 6]} /><meshStandardMaterial color={DARK_WOOD} /></mesh>)}
    <mesh position={[0, 1.45, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.03, 0.03, 1.3, 6]} /><meshStandardMaterial color={DARK_WOOD} /></mesh>
    {['ray', 'star', 'heart'].map((id, i) => <group key={id} position={[-0.42 + i * 0.42, 1.05, 0.05]} scale={0.5}><KiteShape id={id} /></group>)}
    <mesh position={[0.85, 0.2, 0.2]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.1, 0.1, 0.16, 14]} /><meshStandardMaterial color={WOOD} /></mesh>
  </group>;
}

/** The kite flying high behind and above the player, tethered to the hand by a string. */
export function FlyingKite({ playerRef, id }: { playerRef: React.RefObject<THREE.Group>; id: string }) {
  const kite = useRef<THREE.Group>(null);
  const line = useRef<THREE.Mesh>(null);
  const a = useMemo(() => new THREE.Vector3(), []);
  const b = useMemo(() => new THREE.Vector3(), []);
  const up = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  useFrame(({ clock }) => {
    const p = playerRef.current;
    if (!p || !kite.current || !line.current) return;
    const t = clock.elapsedTime;
    const yaw = p.rotation.y;
    // Up and out ahead of where the player faces, bobbing in the wind.
    b.set(p.position.x + Math.sin(yaw) * 4.5 + Math.sin(t * 0.7) * 0.8, 6.5 + Math.sin(t * 1.1) * 0.6, p.position.z + Math.cos(yaw) * 4.5 + Math.cos(t * 0.6) * 0.5);
    kite.current.position.copy(b);
    kite.current.rotation.set(0.3, yaw + Math.PI, Math.sin(t * 1.4) * 0.3);
    a.set(p.position.x + Math.sin(yaw) * 0.25 + Math.cos(yaw) * -0.2, p.position.y + 1.25, p.position.z + Math.cos(yaw) * 0.25 - Math.sin(yaw) * -0.2);
    line.current.position.copy(a).add(b).multiplyScalar(0.5);
    line.current.scale.set(1, a.distanceTo(b), 1);
    line.current.quaternion.setFromUnitVectors(up, b.clone().sub(a).normalize());
  });
  return <group>
    <group ref={kite}><KiteShape id={id} /></group>
    <mesh ref={line}><cylinderGeometry args={[0.004, 0.004, 1, 4]} /><meshBasicMaterial color="#ffffff" /></mesh>
  </group>;
}

// ------------------------------------------------------------------ painting easel

export const PAINT_SECONDS = 20;
export function SeaEasel({ scene }: { scene: string | null }) {
  const { canvas, tex } = useMemo(() => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 192;
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    return { canvas: c, tex: t };
  }, []);
  useEffect(() => () => tex.dispose(), [tex]);
  const start = useRef(0);
  const last = useRef(-1);
  useEffect(() => { start.current = performance.now(); last.current = -1; }, [scene]);
  useFrame(() => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const p = scene ? Math.min(1, (performance.now() - start.current) / (PAINT_SECONDS * 1000)) : 0;
    if (Math.abs(p - last.current) < 0.02 && last.current >= 0) return;
    last.current = p;
    if (scene) drawPainting(ctx, scene, p); else { ctx.fillStyle = '#fbf7ee'; ctx.fillRect(0, 0, 256, 192); }
    tex.needsUpdate = true;
  });
  return <group>
    {/* Tripod easel; the canvas faces the painter on the -z side */}
    {[[-0.28, 0.12], [0.28, 0.12]].map(([x, z], i) => <mesh key={i} position={[x, 0.7, z]} rotation={[-0.12, 0, x > 0 ? -0.1 : 0.1]}><boxGeometry args={[0.04, 1.45, 0.04]} /><meshStandardMaterial color={WOOD} /></mesh>)}
    <mesh position={[0, 0.7, 0.42]} rotation={[0.42, 0, 0]}><boxGeometry args={[0.04, 1.45, 0.04]} /><meshStandardMaterial color={WOOD} /></mesh>
    <mesh position={[0, 0.72, 0.06]}><boxGeometry args={[0.7, 0.04, 0.08]} /><meshStandardMaterial color={WOOD} /></mesh>
    <group position={[0, 1.05, 0.04]} rotation={[-0.12, 0, 0]}>
      <mesh><boxGeometry args={[0.66, 0.5, 0.03]} /><meshStandardMaterial color="#f2ead8" /></mesh>
      <mesh position={[0, 0, -0.017]} rotation={[0, Math.PI, 0]}><planeGeometry args={[0.62, 0.465]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
    </group>
    {/* Paint box and a stool */}
    <group position={[0.55, 0, -0.3]}>
      <mesh position={[0, 0.06, 0]}><boxGeometry args={[0.3, 0.12, 0.2]} /><meshStandardMaterial color={DARK_WOOD} /></mesh>
      {['#e5484d', '#ffd86b', '#3fb7c9', '#7fe0a8', '#ffffff'].map((c, i) => <mesh key={c} position={[-0.11 + i * 0.055, 0.125, 0]}><boxGeometry args={[0.04, 0.012, 0.06]} /><meshStandardMaterial color={c} /></mesh>)}
    </group>
  </group>;
}

/** Dolphins arcing alongside the cruise boat, or reef fish circling under the glass-bottom boat. */
export function BoatCompanions({ playerRef, kind }: { playerRef: React.RefObject<THREE.Group>; kind: string }) {
  const items = useRef<THREE.Group[]>([]);
  useFrame(({ clock }) => {
    const p = playerRef.current;
    if (!p) return;
    const t = clock.elapsedTime;
    const yaw = p.rotation.y;
    const fx = Math.sin(yaw), fz = Math.cos(yaw), sx = Math.cos(yaw), sz = -Math.sin(yaw);
    items.current.forEach((g, i) => {
      if (!g) return;
      if (kind === 'cruise') {
        // Three dolphins leaping in turn beside the boat.
        const ph = ((t * 0.55 + i / 3) % 1);
        const side = i % 2 ? 1 : -1;
        const along = 1.5 - ph * 3 + i * 0.6;
        const h = Math.sin(ph * Math.PI);
        g.position.set(p.position.x + sx * side * (2.0 + i * 0.4) + fx * along, -0.6 + h * 1.1, p.position.z + sz * side * (2.0 + i * 0.4) + fz * along);
        g.rotation.set(0, yaw + Math.PI, 0);
        g.children[0].rotation.x = (ph - 0.5) * 2.2;
        g.visible = true;
      } else {
        const a = t * (0.6 + (i % 3) * 0.15) + i * 0.9;
        const r = 0.5 + (i % 4) * 0.25;
        g.position.set(p.position.x + Math.cos(a) * r, -1.1 - (i % 3) * 0.15, p.position.z + Math.sin(a) * r);
        g.rotation.set(0, -a, 0);
        g.visible = true;
      }
    });
  });
  const n = kind === 'cruise' ? 3 : 9;
  return <group>{Array.from({ length: n }, (_, i) => <group key={i} ref={el => { if (el) items.current[i] = el; }}>
    {kind === 'cruise'
      ? <group>
          <mesh scale={[0.22, 0.22, 0.75]}><sphereGeometry args={[1, 14, 10]} /><meshStandardMaterial color="#8a9db0" /></mesh>
          <mesh position={[0, 0.22, 0.05]} rotation={[-0.4, 0, 0]}><coneGeometry args={[0.08, 0.25, 6]} /><meshStandardMaterial color="#7a8ea2" /></mesh>
          <mesh position={[0, 0, -0.78]} rotation={[0, 0, Math.PI / 2]} scale={[0.25, 1, 0.6]}><coneGeometry args={[0.25, 0.3, 3]} /><meshStandardMaterial color="#7a8ea2" /></mesh>
          <mesh position={[0, -0.06, 0.78]} scale={[0.08, 0.06, 0.16]}><sphereGeometry args={[1, 8, 6]} /><meshStandardMaterial color="#9fb0c2" /></mesh>
        </group>
      : <group rotation={[0, -Math.PI / 2, 0]} scale={0.7}><ToyFish variant={(['stripe', 'heart', 'butterfly', 'puffer'] as const)[i % 4]} /></group>}
  </group>)}</group>;
}

/** Paddle held in both hands (kayak / canoe: double or single blade) or upright for the paddleboard. */
export function PaddleProp({ kind }: { kind: 'kayak' | 'canoe' | 'sup' }) {
  const g = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!g.current) return;
    const s = Math.sin(clock.elapsedTime * 3);
    if (kind === 'sup') g.current.rotation.set(-0.3 - s * 0.45, 0, 0.1);
    else if (kind === 'kayak') g.current.rotation.set(0, 0, s * 0.5);
    else g.current.rotation.set(-0.5 - s * 0.4, 0, 0.5);
  });
  if (kind === 'sup') return <group position={[0.28, 0.75, 0.22]}><group ref={g}>
    <mesh position={[0, -0.25, 0]}><cylinderGeometry args={[0.014, 0.014, 1.5, 6]} /><meshStandardMaterial color="#3a3f44" /></mesh>
    <mesh position={[0, -0.95, 0]} scale={[1, 1.8, 0.25]}><sphereGeometry args={[0.07, 10, 8]} /><meshStandardMaterial color="#ff8a5a" /></mesh>
  </group></group>;
  if (kind === 'canoe') return <group position={[0.15, 0.7, 0.25]}><group ref={g}>
    <mesh position={[0, -0.2, 0]}><cylinderGeometry args={[0.014, 0.014, 0.9, 6]} /><meshStandardMaterial color={WOOD} /></mesh>
    <mesh position={[0, -0.68, 0]} scale={[1, 1.6, 0.25]}><sphereGeometry args={[0.07, 10, 8]} /><meshStandardMaterial color={WOOD} /></mesh>
  </group></group>;
  return <group position={[0, 0.72, 0.28]}><group ref={g}>
    <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.014, 0.014, 1.5, 6]} /><meshStandardMaterial color="#3a3f44" /></mesh>
    {[-0.78, 0.78].map(x => <mesh key={x} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1.6, 1, 0.25]}><sphereGeometry args={[0.07, 10, 8]} /><meshStandardMaterial color="#ffcf3a" /></mesh>)}
  </group></group>;
}
