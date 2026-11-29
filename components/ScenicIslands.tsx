import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { MountainRange, ShoreBand, ShoreRocks } from './KaikouraScenery';
import PalmTree from './PalmTree';

const ISLAND_RADIUS = 22;

// ------------------------------------------------------------------ Iceland

/** Hexagonal basalt columns stepping down to the sea. */
function BasaltColumns({ angle }: { angle: number }) {
  const cols = useMemo(() => Array.from({ length: 22 }, (_, i) => {
    const row = Math.floor(i / 6);
    const off = (i % 6) - 2.5;
    const r = ISLAND_RADIUS - 1.2 + row * 0.55;
    const a = angle + off * 0.03 + (row % 2) * 0.015;
    return { p: [Math.cos(a) * r, 0, Math.sin(a) * r] as [number, number, number], h: 2.6 - row * 0.65 + ((i * 7) % 5) * 0.12 };
  }), [angle]);
  return <group>{cols.map((c, i) => <mesh key={i} position={[c.p[0], c.h / 2 - 0.5, c.p[2]]} castShadow>
    <cylinderGeometry args={[0.32, 0.32, c.h, 6]} /><meshStandardMaterial color={i % 3 ? '#2f3236' : '#3b3f44'} flatShading roughness={0.9} />
  </mesh>)}</group>;
}

/** Curtains of green and violet light drifting across the night sky. */
function Aurora() {
  const bands = useRef<THREE.Mesh[]>([]);
  const geometries = useMemo(() => [0, 1, 2].map(() => new THREE.PlaneGeometry(90, 14, 60, 1)), []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    bands.current.forEach((m, b) => {
      if (!m) return;
      const pos = (m.geometry as THREE.PlaneGeometry).attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        pos.setZ(i, Math.sin(x * 0.08 + t * 0.35 + b) * 4 + Math.sin(x * 0.21 - t * 0.5) * 1.2);
      }
      pos.needsUpdate = true;
      (m.material as THREE.MeshBasicMaterial).opacity = 0.22 + Math.sin(t * 0.6 + b * 1.7) * 0.08;
    });
  });
  const colors = ['#5dffb0', '#3ad6a0', '#b38cff'];
  return <group position={[0, 30, -55]} rotation={[-0.25, 0, 0]}>
    {geometries.map((g, i) => <mesh key={i} ref={el => { if (el) bands.current[i] = el; }} geometry={g} position={[i * 6 - 6, i * 4, i * -6]}>
      <meshBasicMaterial color={colors[i]} transparent opacity={0.25} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} />
    </mesh>)}
  </group>;
}

/** Steam rising from a geothermal vent. */
function GeyserSteam({ position }: { position: [number, number, number] }) {
  const puffs = useRef<THREE.Mesh[]>([]);
  useFrame(({ clock }) => {
    puffs.current.forEach((m, i) => {
      if (!m) return;
      const phase = (clock.elapsedTime * 0.3 + i / 6) % 1;
      m.position.set(Math.sin(i * 2 + phase * 3) * 0.3, phase * 3, Math.cos(i * 3) * 0.3);
      m.scale.setScalar(0.3 + phase * 0.9);
      (m.material as THREE.MeshBasicMaterial).opacity = (1 - phase) * 0.35;
    });
  });
  return <group position={position}>
    <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.7, 20]} /><meshStandardMaterial color="#7fd9e0" roughness={0.1} /></mesh>
    {Array.from({ length: 6 }, (_, i) => <mesh key={i} ref={el => { if (el) puffs.current[i] = el; }}><sphereGeometry args={[1, 10, 8]} /><meshBasicMaterial color="#ffffff" transparent depthWrite={false} /></mesh>)}
  </group>;
}

/** One falling curtain of water: a translucent sheet with white streaks sliding down and mist at the foot. */
function FallSheet({ width, height, position, rotation = 0 }: { width: number; height: number; position: [number, number, number]; rotation?: number }) {
  const streaks = useRef<THREE.Mesh[]>([]);
  const mist = useRef<THREE.Mesh[]>([]);
  const lanes = useMemo(() => Array.from({ length: Math.round(width * 2.2) }, (_, i) => ({ x: -width / 2 + (i + 0.5) * (width / Math.round(width * 2.2)), speed: 0.55 + ((i * 37) % 10) / 25, offset: ((i * 53) % 100) / 100 })), [width]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    streaks.current.forEach((m, i) => {
      if (!m) return;
      const l = lanes[i];
      const phase = (t * l.speed + l.offset) % 1;
      m.position.y = height / 2 - phase * height;
      (m.material as THREE.MeshBasicMaterial).opacity = 0.75 * Math.sin(phase * Math.PI);
    });
    mist.current.forEach((m, i) => {
      if (!m) return;
      const phase = (t * 0.25 + i / mist.current.length) % 1;
      m.position.set(-width / 2 + (i / mist.current.length) * width, -height / 2 + phase * 2.2, 0.6 + phase);
      m.scale.setScalar(0.8 + phase * 1.6);
      (m.material as THREE.MeshBasicMaterial).opacity = (1 - phase) * 0.4;
    });
  });
  return <group position={position} rotation={[0, rotation, 0]}>
    <mesh><planeGeometry args={[width, height]} /><meshStandardMaterial color="#cfeef5" transparent opacity={0.8} side={THREE.DoubleSide} /></mesh>
    {lanes.map((l, i) => <mesh key={i} ref={el => { if (el) streaks.current[i] = el; }} position={[l.x, 0, 0.03]}><planeGeometry args={[0.22, height * 0.35]} /><meshBasicMaterial color="#ffffff" transparent depthWrite={false} /></mesh>)}
    {Array.from({ length: 8 }, (_, i) => <mesh key={`m${i}`} ref={el => { if (el) mist.current[i] = el; }}><sphereGeometry args={[0.8, 10, 8]} /><meshBasicMaterial color="#ffffff" transparent depthWrite={false} /></mesh>)}
  </group>;
}

/** Gullfoss-style two-tier waterfall: a wide upper step, a turn, then a tall drop into a narrow gorge. */
function Gullfoss() {
  const rock = '#4a4f52';
  return <group position={[24, 0, -44]} rotation={[0, -0.45, 0]}>
    {/* Plateau and gorge walls */}
    <mesh position={[0, 7, -6]}><boxGeometry args={[30, 14, 8]} /><meshStandardMaterial color={rock} flatShading /></mesh>
    <mesh position={[-9, 3.5, 3]}><boxGeometry args={[10, 7.5, 10]} /><meshStandardMaterial color="#555a5d" flatShading /></mesh>
    <mesh position={[9, 3.5, 3]}><boxGeometry args={[10, 7.5, 10]} /><meshStandardMaterial color="#555a5d" flatShading /></mesh>
    {/* Snow on the plateau tops */}
    <mesh position={[0, 14.05, -6]}><boxGeometry args={[30.2, 0.2, 8.2]} /><meshStandardMaterial color="#f5f8fb" /></mesh>
    {[-9, 9].map(x => <mesh key={x} position={[x, 7.3, 3]}><boxGeometry args={[10.2, 0.2, 10.2]} /><meshStandardMaterial color="#f5f8fb" /></mesh>)}
    {/* River on the upper step */}
    <mesh position={[0, 7.1, -1.5]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[8, 3]} /><meshStandardMaterial color="#8fd0dc" /></mesh>
    {/* Upper tier (from the plateau to the step) and lower tier (step into the gorge) */}
    <FallSheet width={8} height={7} position={[0, 10.5, -1.98]} />
    <FallSheet width={6} height={7.2} position={[0, 3.5, 0.05]} />
    {/* Plunge pool and river out to the sea */}
    <mesh position={[0, -0.35, 4]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[8, 8]} /><meshStandardMaterial color="#7cc5d2" /></mesh>
  </group>;
}

export function IcelandScenery({ night }: { night: boolean }) {
  return <group>
    <MountainRange rock="#dfe7ee" hills={['#c9d4dc', '#d7e0e6']} snowLine={0.72} />
    {/* Wide black-sand winter beach with stranded diamond ice and sea stacks offshore */}
    <ShoreBand color="#26272b" pebble="#3a3c40" inner={ISLAND_RADIUS - 5} />
    <ShoreRocks color="#2e3033" dark="#232427" />
    <BasaltColumns angle={-0.9} />
    <IceChunks />
    <SeaStacks />
    <GeyserSteam position={[-12, 0, -9]} />
    <Gullfoss />
    {night && <Aurora />}
  </group>;
}

// ------------------------------------------------------------------ Bora Bora

/** Mount Otemanu-style peak: a steep green volcanic plug with a dark basalt crown. */
function VolcanicPeak() {
  return <group position={[-8, 0, -58]}>
    <mesh position={[0, 9, 0]}><coneGeometry args={[26, 20, 9]} /><meshStandardMaterial color="#3f8a4a" flatShading /></mesh>
    <mesh position={[-14, 6, 6]}><coneGeometry args={[14, 13, 8]} /><meshStandardMaterial color="#4c9a52" flatShading /></mesh>
    <mesh position={[3, 26, 0]} scale={[1, 1, 0.8]}><cylinderGeometry args={[4, 8, 22, 7]} /><meshStandardMaterial color="#3a5a3e" flatShading /></mesh>
    <mesh position={[4, 39, 0]} scale={[1, 1, 0.75]} rotation={[0, 0, -0.08]}><coneGeometry args={[4.4, 9, 7]} /><meshStandardMaterial color="#2f3a33" flatShading /></mesh>
    <mesh position={[-5, 22, 2]} scale={[1, 1, 0.8]}><coneGeometry args={[5, 14, 7]} /><meshStandardMaterial color="#356b3c" flatShading /></mesh>
  </group>;
}

function MiniPalm({ position, scale = 1, lean = 0.15 }: { position: [number, number, number]; scale?: number; lean?: number }) {
  return <group position={position} scale={scale * 0.8} rotation={[0, lean * 9, 0]}><PalmTree height={2.6} lean={Math.abs(lean) * 2} /></group>;
}

/** Little palm-topped sand islets (motu) on the lagoon's outer ring. */
function Motus() {
  const spots: Array<[number, number, number]> = [[0.4, 40, 4], [2.2, 44, 6], [3.6, 39, 3.5], [5.3, 42, 5]];
  return <group>{spots.map(([a, r, size], i) => <group key={i} position={[Math.cos(a) * r, -0.5, Math.sin(a) * r]}>
    <mesh position={[0, 0.05, 0]} scale={[size, 0.3, size * 0.6]}><sphereGeometry args={[1, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#f6ecd2" /></mesh>
    {Array.from({ length: Math.round(size) }, (_, j) => <MiniPalm key={j} position={[(j - size / 2) * 0.9, 0.2, (j % 2 ? 0.6 : -0.5)]} scale={0.9 + (j % 3) * 0.15} lean={(j % 2 ? 1 : -1) * 0.18} />)}
  </group>)}</group>;
}

function Bungalow({ position, rotation }: { position: [number, number, number]; rotation: number }) {
  return <group position={position} rotation={[0, rotation, 0]}>
    {[[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8], [0, 1.4]].map(([x, z], i) => <mesh key={i} position={[x, -0.3, z]}><cylinderGeometry args={[0.06, 0.06, 1.4, 6]} /><meshStandardMaterial color="#7a5a3a" /></mesh>)}
    <mesh position={[0, 0.42, 0.3]}><boxGeometry args={[2.1, 0.1, 2.6]} /><meshStandardMaterial color="#c29a6b" /></mesh>
    <mesh position={[0, 1.05, -0.1]}><boxGeometry args={[1.7, 1.2, 1.6]} /><meshStandardMaterial color="#e9d9b8" /></mesh>
    <mesh position={[0, 0.95, 0.71]}><boxGeometry args={[0.5, 0.8, 0.02]} /><meshStandardMaterial color="#8a6544" /></mesh>
    {/* Steep thatched roof */}
    <mesh position={[0, 2.05, -0.1]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[1.75, 1.3, 4]} /><meshStandardMaterial color="#c9a45a" flatShading /></mesh>
    {/* Ladder into the lagoon */}
    <mesh position={[0.7, 0.05, 1.62]}><boxGeometry args={[0.35, 0.8, 0.05]} /><meshStandardMaterial color="#8a6544" wireframe /></mesh>
  </group>;
}

/** A curved boardwalk out from the island with overwater bungalows along it. */
function OverwaterVillage({ angle }: { angle: number }) {
  const bungalows = useMemo(() => [0, 1, 2, 3, 4].map(i => {
    const a = angle + (i - 2) * 0.13;
    const r = ISLAND_RADIUS + 6.5 + Math.abs(i - 2) * 0.4;
    return { p: [Math.cos(a) * r, 0, Math.sin(a) * r] as [number, number, number], rot: -a + Math.PI / 2 };
  }), [angle]);
  const walk = useMemo(() => Array.from({ length: 18 }, (_, i) => {
    const t = i / 17;
    const a = angle + (t - 0.5) * 0.52;
    const r = ISLAND_RADIUS + 3.6 + Math.sin(t * Math.PI) * 0.6;
    return { p: [Math.cos(a) * r, 0, Math.sin(a) * r] as [number, number, number], rot: -a };
  }), [angle]);
  const pier = useMemo(() => Array.from({ length: 5 }, (_, i) => {
    const r = ISLAND_RADIUS - 0.5 + i * 0.9;
    return [Math.cos(angle) * r, 0, Math.sin(angle) * r] as [number, number, number];
  }), [angle]);
  return <group>
    {[...pier.map(p => ({ p, rot: -angle + Math.PI / 2 })), ...walk].map((w, i) => <group key={i} position={w.p} rotation={[0, w.rot, 0]}>
      <mesh position={[0, 0.02, 0]}><boxGeometry args={[1.1, 0.08, 1.05]} /><meshStandardMaterial color="#c29a6b" /></mesh>
      <mesh position={[0.45, -0.4, 0]}><cylinderGeometry args={[0.05, 0.05, 0.9, 6]} /><meshStandardMaterial color="#7a5a3a" /></mesh>
    </group>)}
    {bungalows.map((b, i) => <Bungalow key={i} position={b.p} rotation={b.rot} />)}
  </group>;
}

export function BoraBoraScenery() {
  return <group>
    <VolcanicPeak />
    <Motus />
    <OverwaterVillage angle={0.95} />
    <ShoreBand color="#fbf3df" pebble="#f3e6c8" inner={ISLAND_RADIUS - 4} />
  </group>;
}

// ------------------------------------------------------------------ placeable items

export const SCENIC_ITEM_IDS = ['outrigger_canoe', 'palm_hammock'];

export function ScenicItem({ kind }: { kind: string }) {
  if (kind === 'outrigger_canoe') return <group>
    <mesh position={[0, 0.15, 0]} scale={[0.32, 0.22, 1.7]}><sphereGeometry args={[1, 16, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} /><meshStandardMaterial color="#b5442e" side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, 0.16, 0]} scale={[0.27, 0.02, 1.5]}><sphereGeometry args={[1, 14, 6]} /><meshStandardMaterial color="#e9c99a" /></mesh>
    {[-0.5, 0.5].map(z => <mesh key={z} position={[0.5, 0.2, z]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.025, 0.025, 1, 6]} /><meshStandardMaterial color="#8a6544" /></mesh>)}
    <mesh position={[1, 0.1, 0]} scale={[0.09, 0.08, 1]}><sphereGeometry args={[1, 10, 6]} /><meshStandardMaterial color="#efe1c4" /></mesh>
    <mesh position={[-0.15, 0.28, 0.4]} rotation={[0.3, 0, 0.4]}><boxGeometry args={[0.05, 0.05, 1.1]} /><meshStandardMaterial color="#8a6544" /></mesh>
  </group>;
  if (kind === 'palm_hammock') return <group>
    <MiniPalm position={[-1.5, 0, 0]} scale={0.85} lean={-0.1} />
    <MiniPalm position={[1.5, 0, 0]} scale={0.85} lean={0.1} />
    {/* Deep cradle: lower half of an ellipsoid, so it sags in the middle and wraps the sleeper */}
    {/* Long (rx 1.5) so it sags gently: the sleeper's back, feet and the head cushion all sit just above the fabric */}
    <mesh position={[0, 0.95, 0]} scale={[1.5, 0.45, 0.45]}><sphereGeometry args={[1, 28, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} /><meshStandardMaterial color="#f2d7a0" side={THREE.DoubleSide} roughness={0.9} /></mesh>
    <mesh position={[0, 0.95, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1.5, 0.45, 1]}><torusGeometry args={[1, 0.02, 6, 40]} /><meshStandardMaterial color="#e39a6b" /></mesh>
    {/* Ropes from the cradle ends to the palms */}
    {[-1, 1].map(s => <mesh key={s} position={[s * 1.47, 1.0, 0]} rotation={[0, 0, s * 1.2]}><cylinderGeometry args={[0.012, 0.012, 0.2, 4]} /><meshStandardMaterial color="#b89a6a" /></mesh>)}
  </group>;
  return null;
}

// ------------------------------------------------------------------ Iceland winter beach extras

/** Diamond-beach ice: glassy blue-white chunks stranded on the black sand and bobbing offshore. */
export function IceChunks() {
  const chunks = useMemo(() => Array.from({ length: 22 }, (_, i) => {
    const a = -0.3 + i * 0.29;
    const onShore = i % 3 !== 0;
    const r = onShore ? ISLAND_RADIUS - 2.2 + ((i * 7) % 5) * 0.35 : ISLAND_RADIUS + 1.5 + ((i * 5) % 4) * 1.2;
    return { p: [Math.cos(a) * r, onShore ? 0.15 : -0.35, Math.sin(a) * r] as [number, number, number], s: 0.35 + ((i * 13) % 7) * 0.09, rot: i * 1.3 };
  }), []);
  return <group>{chunks.map((c, i) => <mesh key={i} position={c.p} rotation={[0.3, c.rot, 0.2]} scale={[c.s * 1.2, c.s, c.s]} castShadow>
    <icosahedronGeometry args={[0.6, 0]} /><meshStandardMaterial color={i % 2 ? '#dff4ff' : '#b8e4f7'} transparent opacity={0.85} roughness={0.08} metalness={0.1} flatShading />
  </mesh>)}</group>;
}

/** Reynisdrangar-style basalt sea stacks rising out of the surf. */
export function SeaStacks({ angle = 2.2 }: { angle?: number }) {
  const stacks = [[0, 34, 9, 3.2], [0.12, 38, 13, 3.8], [0.25, 35, 7, 2.6]];
  return <group>{stacks.map(([da, r, h, w], i) => <group key={i} position={[Math.cos(angle + da) * r, 0, Math.sin(angle + da) * r]}>
    <mesh position={[0, h / 2 - 1, 0]}><cylinderGeometry args={[w * 0.35, w * 0.6, h, 6]} /><meshStandardMaterial color="#2b2d31" flatShading /></mesh>
    <mesh position={[0, h - 1.1, 0]}><coneGeometry args={[w * 0.38, 1.4, 6]} /><meshStandardMaterial color="#f4f8fb" flatShading /></mesh>
  </group>)}</group>;
}

// ------------------------------------------------------------------ Phuket

/** Phang Nga Bay limestone karsts: sheer grey towers with jungle on top, scattered across the sea. */
function Karsts() {
  const towers = useMemo(() => [[0.2, 38, 12, 4], [0.6, 46, 18, 6], [1.0, 36, 9, 3], [2.3, 42, 15, 5], [2.8, 50, 22, 7], [3.4, 39, 10, 3.5], [4.6, 44, 16, 5], [5.4, 37, 11, 3.8]]
    .map(([a, r, h, w]) => ({ p: [Math.cos(a) * r, 0, Math.sin(a) * r] as [number, number, number], h, w })), []);
  return <group>{towers.map((t, i) => <group key={i} position={t.p}>
    <mesh position={[0, t.h / 2 - 1, 0]} scale={[1, 1, 0.85]}><cylinderGeometry args={[t.w * 0.75, t.w, t.h, 8]} /><meshStandardMaterial color={i % 2 ? '#9a9a90' : '#a8a79b'} flatShading roughness={1} /></mesh>
    <mesh position={[0, t.h - 1.2, 0]} scale={[1, 0.55, 0.85]}><sphereGeometry args={[t.w * 0.85, 9, 7]} /><meshStandardMaterial color="#3f7d3a" flatShading /></mesh>
    <mesh position={[t.w * 0.5, t.h * 0.55, 0]} scale={[0.5, 1.6, 0.6]}><sphereGeometry args={[t.w * 0.3, 7, 5]} /><meshStandardMaterial color="#4f8a42" flatShading /></mesh>
    {/* Sea-worn notch at the waterline */}
    <mesh position={[0, -0.2, 0]} scale={[1, 1, 0.85]}><cylinderGeometry args={[t.w * 0.82, t.w * 0.7, 0.8, 8]} /><meshStandardMaterial color="#6f6e66" flatShading /></mesh>
  </group>)}</group>;
}

/** Thai longtail boat with ribbons on the prow, rocking at anchor. */
function Longtail({ position, rotation }: { position: [number, number, number]; rotation: number }) {
  const g = useRef<THREE.Group>(null);
  useFrame(({ clock }) => { if (g.current) { g.current.rotation.z = Math.sin(clock.elapsedTime * 1.1 + rotation) * 0.05; g.current.position.y = -0.45 + Math.sin(clock.elapsedTime * 1.3 + rotation) * 0.05; } });
  return <group position={position} rotation={[0, rotation, 0]}><group ref={g}>
    <mesh scale={[0.55, 0.35, 3]}><sphereGeometry args={[1, 14, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} /><meshStandardMaterial color="#7a4e2d" side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.5, 2.9, 1]}><circleGeometry args={[1, 16]} /><meshStandardMaterial color="#c99a64" /></mesh>
    <mesh position={[0, 0.5, 2.9]} rotation={[0.5, 0, 0]}><cylinderGeometry args={[0.05, 0.1, 1.2, 6]} /><meshStandardMaterial color="#7a4e2d" /></mesh>
    {['#ff5e7e', '#ffd84a', '#5ec8d8'].map((c, i) => <mesh key={c} position={[0.08 * (i - 1), 0.9, 3.15]} rotation={[0.2, 0, 0.1 * (i - 1)]}><boxGeometry args={[0.04, 0.5, 0.01]} /><meshStandardMaterial color={c} /></mesh>)}
    <mesh position={[0, 0.25, 0.4]}><boxGeometry args={[1.0, 0.04, 2.0]} /><meshStandardMaterial color="#3b8fd1" /></mesh>
    <mesh position={[0, 0.2, -2.7]} rotation={[-0.5, 0, 0]}><cylinderGeometry args={[0.03, 0.03, 1.8, 6]} /><meshStandardMaterial color="#888" metalness={0.6} /></mesh>
  </group></group>;
}

export function PhuketScenery() {
  return <group>
    <Karsts />
    <Longtail position={[-6, 0, 27]} rotation={0.3} />
    <Longtail position={[5, 0, 28.5]} rotation={-0.4} />
    <Longtail position={[24, 0, 12]} rotation={-1.2} />
    <ShoreBand color="#f8eed6" pebble="#efe0bd" inner={ISLAND_RADIUS - 4} />
  </group>;
}

// ------------------------------------------------------------------ Egypt · Red Sea

/** Coral gardens just past the shore: bright branching and brain corals visible through the clear water. */
function CoralReef() {
  const corals = useMemo(() => Array.from({ length: 34 }, (_, i) => {
    const a = i * 0.19 + 0.4;
    const r = ISLAND_RADIUS + 1.2 + ((i * 7) % 6) * 0.7;
    return { p: [Math.cos(a) * r, -1.3, Math.sin(a) * r] as [number, number, number], kind: i % 3, s: 0.6 + ((i * 11) % 5) * 0.15, color: ['#ff7a8a', '#ffb347', '#b58cff', '#ff9fd0', '#6fe0d0', '#ffd84a'][i % 6] };
  }), []);
  return <group>{corals.map((c, i) => <group key={i} position={c.p} scale={c.s}>
    {c.kind === 0 && <mesh scale={[1, 0.6, 1]}><sphereGeometry args={[0.45, 10, 8]} /><meshStandardMaterial color={c.color} roughness={0.9} flatShading /></mesh>}
    {c.kind === 1 && [0, 1, 2, 3].map(k => <mesh key={k} position={[Math.cos(k * 1.6) * 0.15, 0.35, Math.sin(k * 1.6) * 0.15]} rotation={[Math.cos(k * 1.6) * 0.4, 0, Math.sin(k * 1.6) * 0.4]}><cylinderGeometry args={[0.04, 0.07, 0.75, 5]} /><meshStandardMaterial color={c.color} /></mesh>)}
    {c.kind === 2 && <mesh position={[0, 0.25, 0]} rotation={[0, i, 0]} scale={[1, 1, 0.15]}><circleGeometry args={[0.5, 12]} /><meshStandardMaterial color={c.color} side={THREE.DoubleSide} /></mesh>}
  </group>)}</group>;
}

/** Traditional dhow with a big triangular lateen sail. */
function Dhow({ position, rotation }: { position: [number, number, number]; rotation: number }) {
  const g = useRef<THREE.Group>(null);
  useFrame(({ clock }) => { if (g.current) g.current.rotation.z = Math.sin(clock.elapsedTime * 0.9) * 0.04; });
  return <group position={position} rotation={[0, rotation, 0]}><group ref={g}>
    <mesh position={[0, -0.2, 0]} scale={[1, 0.6, 3.2]}><sphereGeometry args={[1, 14, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} /><meshStandardMaterial color="#8a5a35" side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, 2.2, 0.2]}><cylinderGeometry args={[0.07, 0.09, 4.6, 6]} /><meshStandardMaterial color="#6b4528" /></mesh>
    <mesh position={[0, 2.6, 0.4]} rotation={[0.45, 0, 0]}><cylinderGeometry args={[0.04, 0.04, 6, 5]} /><meshStandardMaterial color="#6b4528" /></mesh>
    <mesh position={[0.05, 2.4, 0.5]} rotation={[0, Math.PI / 2, 0]}>
      <shapeGeometry args={[(() => { const s = new THREE.Shape(); s.moveTo(-2.2, -1.6); s.lineTo(2.6, 1.2); s.lineTo(-1.2, 1.7); s.lineTo(-2.2, -1.6); return s; })()]} />
      <meshStandardMaterial color="#f6efe2" side={THREE.DoubleSide} />
    </mesh>
  </group></group>;
}

/** Bedouin-style shade tent: woven striped roof on poles. */
function BedouinTent({ position, rotation }: { position: [number, number, number]; rotation: number }) {
  return <group position={position} rotation={[0, rotation, 0]}>
    {[[-1.4, -0.9], [1.4, -0.9], [-1.4, 0.9], [1.4, 0.9], [0, -0.9], [0, 0.9]].map(([x, z], i) => <mesh key={i} position={[x, 0.95, z]}><cylinderGeometry args={[0.04, 0.04, 1.9, 6]} /><meshStandardMaterial color="#6b4528" /></mesh>)}
    {Array.from({ length: 6 }, (_, i) => <mesh key={i} position={[0, 1.95, -0.9 + i * 0.36]}><boxGeometry args={[3.0, 0.04, 0.36]} /><meshStandardMaterial color={['#3a2a2a', '#b23a3a', '#e9d3a8', '#3a2a2a', '#d98a3a', '#e9d3a8'][i]} /></mesh>)}
    <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[2.6, 1.6]} /><meshStandardMaterial color="#b23a3a" /></mesh>
    {[-0.8, 0, 0.8].map(x => <mesh key={x} position={[x, 0.12, -0.55]} scale={[1, 0.5, 0.6]}><sphereGeometry args={[0.28, 10, 8]} /><meshStandardMaterial color={x ? '#d98a3a' : '#2f6f8a'} /></mesh>)}
  </group>;
}

export function RedSeaScenery() {
  return <group>
    {/* Rust-red Sinai mountains with no snow */}
    <MountainRange rock="#b4643f" hills={['#cf9a63', '#d9a873']} snowLine={0.001} />
    <ShoreBand color="#f2dcae" pebble="#e8c98f" inner={ISLAND_RADIUS - 3.6} />
    <CoralReef />
    <Dhow position={[18, -0.3, 22]} rotation={-0.8} />
    <BedouinTent position={[-9, 0, -8]} rotation={0.6} />
  </group>;
}
