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
  const geometries = useMemo(() => [0, 1, 2].map(() => new THREE.PlaneGeometry(150, 20, 80, 1)), []);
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
      (m.material as THREE.MeshBasicMaterial).opacity = 0.36 + Math.sin(t * 0.6 + b * 1.7) * 0.1;
    });
  });
  const colors = ['#5dffb0', '#2fe0a0', '#c38cff'];
  return <group position={[0, 30, -90]} rotation={[-0.1, 0, 0]}>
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
  const rock = '#3d4549';
  return <group position={[30, 0, -66]} rotation={[0, -0.45, 0]}>
    {/* Rounded plateau and gorge walls, capped with snow (soft shapes, not slabs) */}
    <mesh position={[0, 6, -7]} scale={[16, 9, 6]}><sphereGeometry args={[1, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color={rock} roughness={1} flatShading /></mesh>
    <mesh position={[0, 12.6, -7]} scale={[13, 2.6, 5]}><sphereGeometry args={[1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#f2f6fa" roughness={1} /></mesh>
    {[-1, 1].map(sd => <group key={sd}>
      <mesh position={[sd * 9, -0.5, 3]} scale={[6, 7.5, 5.5]}><sphereGeometry args={[1, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#4a5357" roughness={1} flatShading /></mesh>
      <mesh position={[sd * 9, 5.2, 3]} scale={[4.8, 2, 4.4]}><sphereGeometry args={[1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#f2f6fa" roughness={1} /></mesh>
    </group>)}
    {/* River on the upper step */}
    <mesh position={[0, 7.1, -1.5]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[6, 3]} /><meshStandardMaterial color="#8fd0dc" /></mesh>
    {/* Upper tier (from the plateau to the step) and lower tier (step into the gorge) */}
    <FallSheet width={8} height={7} position={[0, 10.5, -1.98]} />
    <FallSheet width={6} height={7.2} position={[0, 3.5, 0.05]} />
    {/* Plunge pool and river out to the sea */}
    <mesh position={[0, -0.35, 4]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[8, 8]} /><meshStandardMaterial color="#7cc5d2" /></mesh>
  </group>;
}

/** One broad snow-covered mountain behind the island with dark rock showing on its flanks, low enough for the aurora above. */
function SnowDome() {
  return <group>
    <mesh position={[-12, -0.5, -100]} scale={[46, 22, 26]}><sphereGeometry args={[1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#eef3f8" roughness={1} /></mesh>
    {[[-34, 6, -82, 7, 5], [-20, 9, -78, 5, 6], [6, 7, -80, 6, 5], [22, 4, -86, 7, 4]].map(([x, y, z, w, h], i) => <mesh key={i} position={[x, y, z]} rotation={[0.3, i, 0]} scale={[w, h, 2]}><dodecahedronGeometry args={[1, 0]} /><meshStandardMaterial color="#3e4448" roughness={1} flatShading /></mesh>)}
    {[[-60, -78, 24, 10], [42, -90, 28, 12], [70, -70, 20, 8]].map(([x, z, w, h], i) => <mesh key={`l${i}`} position={[x, -0.5, z]} scale={[w, h, 14]}><sphereGeometry args={[1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#dfe8ef" roughness={1} /></mesh>)}
  </group>;
}

/** Soft snow patches and pink heather tufts over the mossy turf (as in the concept art). */
function MossAndSnow() {
  const patches = useMemo(() => Array.from({ length: 16 }, (_, i) => {
    const a = i * 2.399, r = 4 + ((i * 37) % 100) / 100 * 11;
    return { p: [Math.cos(a) * r, 0.02, Math.sin(a) * r] as [number, number, number], sx: 1.2 + (i % 4) * 0.5, sz: 0.8 + ((i * 3) % 4) * 0.35, rot: i * 0.9 };
  }), []);
  const heather = useMemo(() => Array.from({ length: 34 }, (_, i) => {
    const a = i * 2.399 + 1.1, r = 5 + ((i * 53) % 100) / 100 * 11;
    return { p: [Math.cos(a) * r, 0, Math.sin(a) * r] as [number, number, number], s: 0.7 + (i % 3) * 0.2, c: ['#d977b8', '#c75fa6', '#e79acb'][i % 3] };
  }), []);
  return <group>
    {patches.map((q, i) => <mesh key={i} position={q.p} rotation={[-Math.PI / 2, 0, q.rot]} scale={[q.sx, q.sz, 1]} receiveShadow>
      <circleGeometry args={[1, 18]} /><meshStandardMaterial color="#f3f7fa" roughness={1} polygonOffset polygonOffsetFactor={-3} />
    </mesh>)}
    {heather.map((h, i) => <group key={`h${i}`} position={h.p} scale={h.s}>
      {[[0, 0.12, 0], [0.12, 0.09, 0.05], [-0.1, 0.1, -0.06]].map(([x, y, z], k) => <mesh key={k} position={[x, y, z]}><sphereGeometry args={[0.13, 8, 6]} /><meshToonMaterial color={k ? h.c : '#5d7a4a'} /></mesh>)}
    </group>)}
  </group>;
}

export function IcelandScenery({ night }: { night: boolean }) {
  return <group>
    <SnowDome />
    <MossAndSnow />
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
    {/* Jungle bumps on the lower slopes and a cloud resting on the peak (as in the concept art) */}
    {[[-12, 2.5, 14, 3.2], [7, 2.2, 15, 2.8], [17, 1.8, 9, 3], [-22, 1.5, 9, 2.6]].map(([x, y, z, r], i) => <mesh key={i} position={[x, y, z]} scale={[1.6, 0.7, 1]}><sphereGeometry args={[r, 12, 8]} /><meshStandardMaterial color={i % 2 ? '#4f9a50' : '#3f8a46'} flatShading /></mesh>)}
    {[[-4, 33, 5, 4], [4, 34.5, 4, 5], [10, 33, 4, 3.5]].map(([x, y, z, r], i) => <mesh key={`c${i}`} position={[x, y, z]} scale={[1.7, 0.55, 1]}><sphereGeometry args={[r, 12, 8]} /><meshStandardMaterial color="#ffffff" transparent opacity={0.85} /></mesh>)}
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
    {/* Rows of overwater bungalows across the lagoon, flowers along the beach and corals in the shallows */}
    <OverwaterVillage angle={0.95} />
    <OverwaterVillage angle={-0.35} />
    <OverwaterVillage angle={-2.75} />
    <ShoreBand color="#fdf8ec" pebble="#f3e6c8" inner={ISLAND_RADIUS - 4} />
    <FlowerBushes />
    <CoralReef />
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
  // Near pillars round the island plus a hazier back row, like the bays of Phang Nga.
  const towers = useMemo(() => [
    [0.2, 38, 12, 4], [0.6, 46, 16, 6], [1.0, 36, 9, 3], [2.3, 46, 13, 5], [2.8, 52, 18, 7], [3.4, 44, 10, 3.5], [5.0, 50, 13, 5], [5.6, 40, 11, 3.8],
    [3.9, 92, 24, 7], [4.25, 104, 30, 9], [4.85, 96, 22, 7], [5.2, 110, 27, 8], [4.5, 88, 16, 5], [3.6, 100, 19, 6],
  ].map(([a, r, h, w]) => ({ p: [Math.cos(a) * r, 0, Math.sin(a) * r] as [number, number, number], h, w, far: r > 70 })), []);
  return <group>{towers.map((t, i) => <group key={i} position={t.p}>
    {/* Pillar with a rounded, bulging top */}
    <mesh position={[0, t.h / 2 - 1, 0]} scale={[1, 1, 0.85]}><cylinderGeometry args={[t.w * 0.85, t.w * 0.95, t.h, 10]} /><meshStandardMaterial color={t.far ? '#a9b0a6' : i % 2 ? '#a39a88' : '#b0a690'} flatShading roughness={1} /></mesh>
    {/* Rust-orange streaks running down the limestone */}
    {!t.far && [0.3, 1.9, 3.6].map((a, k) => <mesh key={k} position={[Math.cos(a) * t.w * 0.86, t.h * 0.45, Math.sin(a) * t.w * 0.74]} rotation={[0, -a, 0]} scale={[0.35, 1, 0.12]}><boxGeometry args={[t.w * 0.5, t.h * 0.7, 1]} /><meshStandardMaterial color={k % 2 ? '#b87a4a' : '#8d7d66'} roughness={1} /></mesh>)}
    {/* Jungle crown and vines hanging down the sides */}
    <mesh position={[0, t.h - 1, 0]} scale={[1.08, 0.6, 0.95]}><sphereGeometry args={[t.w * 0.95, 12, 8]} /><meshStandardMaterial color={t.far ? '#5f8f5f' : '#3f7d3a'} flatShading /></mesh>
    {!t.far && [0.8, 2.6, 4.4].map((a, k) => <mesh key={`v${k}`} position={[Math.cos(a) * t.w * 0.85, t.h * (0.62 + k * 0.06), Math.sin(a) * t.w * 0.72]} scale={[0.45, 1.8, 0.45]}><sphereGeometry args={[t.w * 0.32, 8, 6]} /><meshStandardMaterial color={k % 2 ? '#4f8a42' : '#5d9a4c'} flatShading /></mesh>)}
    {/* Sea-worn notch at the waterline */}
    <mesh position={[0, -0.2, 0]} scale={[1, 1, 0.85]}><cylinderGeometry args={[t.w * 0.92, t.w * 0.8, 0.8, 10]} /><meshStandardMaterial color="#6f6e66" flatShading /></mesh>
  </group>)}</group>;
}

/** Thai sala pavilion: teak posts and a two-tier red-tiled roof with upswept gable tips. */
function ThaiSala({ position, rotation = 0 }: { position: [number, number, number]; rotation?: number }) {
  const teak = '#8a5a35', tile = '#b5482f', gold = '#e2b04a';
  return <group position={position} rotation={[0, rotation, 0]}>
    <mesh position={[0, 0.2, 0]} receiveShadow><boxGeometry args={[4.4, 0.4, 3.4]} /><meshStandardMaterial color="#c49a6c" /></mesh>
    {[[-1.9, -1.4], [1.9, -1.4], [-1.9, 1.4], [1.9, 1.4]].map(([x, z], k) => <mesh key={k} position={[x, 1.5, z]} castShadow><cylinderGeometry args={[0.1, 0.12, 2.3, 8]} /><meshStandardMaterial color={teak} /></mesh>)}
    {/* Two roof tiers, each a steep gable */}
    {[[2.85, 5, 3.9, 0.9], [3.65, 3.6, 2.8, 0.75]].map(([y, w, d, h], k) => <group key={k} position={[0, y, 0]}>
      {[-1, 1].map(sd => <mesh key={sd} position={[0, h / 2, sd * d / 4]} rotation={[sd * 0.62, 0, 0]} castShadow><boxGeometry args={[w, 0.12, d / 2 + 0.25]} /><meshStandardMaterial color={tile} /></mesh>)}
      {/* Upswept gable tips (chofa) */}
      {[-1, 1].map(sd => <mesh key={`c${sd}`} position={[sd * w / 2, h + 0.15, 0]} rotation={[0, 0, -sd * 0.5]}><coneGeometry args={[0.08, 0.6, 6]} /><meshStandardMaterial color={gold} metalness={0.3} /></mesh>)}
    </group>)}
    <mesh position={[0, 4.65, 0]}><boxGeometry args={[3.7, 0.08, 0.12]} /><meshStandardMaterial color={gold} metalness={0.3} /></mesh>
    {/* White curtains tied at the posts and two floor cushions */}
    {[[-1.9, -1.4], [1.9, -1.4]].map(([x, z], k) => <mesh key={`cu${k}`} position={[x, 1.6, z + 0.15]} scale={[1, 1, 0.3]}><cylinderGeometry args={[0.22, 0.32, 2, 10]} /><meshStandardMaterial color="#fbf6ee" transparent opacity={0.9} /></mesh>)}
    {[-0.8, 0.8].map(x => <mesh key={x} position={[x, 0.5, 0.2]}><boxGeometry args={[1.2, 0.18, 1.6]} /><meshStandardMaterial color="#f4ece0" /></mesh>)}
  </group>;
}

/** Tropical undergrowth round the back: big-leaf clumps with red heliconia and pink orchid flowers. */
function JungleEdge() {
  const clumps = useMemo(() => Array.from({ length: 20 }, (_, i) => {
    const deg = 64 + i * 11.6; const a = deg * Math.PI / 180, r = ISLAND_RADIUS - 5.4 - (i % 3) * 0.8;
    return { p: [Math.sin(a) * r, 0, Math.cos(a) * r] as [number, number, number], s: 0.85 + (i % 4) * 0.14, flower: ['#e8343c', '#ff9f2e', '#e05ab8'][i % 3] };
  }), []);
  return <group>{clumps.map((c, i) => <group key={i} position={c.p} scale={c.s}>
    {Array.from({ length: 5 }, (_, k) => { const a = k * 1.25 + i; return <mesh key={k} position={[Math.cos(a) * 0.3, 0.55, Math.sin(a) * 0.3]} rotation={[Math.sin(a) * 0.7, a, Math.cos(a) * 0.7]} scale={[0.32, 1, 0.06]}><sphereGeometry args={[0.7, 10, 8]} /><meshToonMaterial color={k % 2 ? '#2f7a3a' : '#3c8f45'} /></mesh>; })}
    {[0, 1, 2].map(k => <mesh key={`f${k}`} position={[Math.cos(k * 2.1) * 0.25, 0.95 + k * 0.08, Math.sin(k * 2.1) * 0.25]} rotation={[0, 0, 0.4]}><coneGeometry args={[0.08, 0.3, 4]} /><meshToonMaterial color={c.flower} /></mesh>)}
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
    {/* Canopy roof on four posts */}
    {[[-0.42, -0.4], [0.42, -0.4], [-0.42, 1.2], [0.42, 1.2]].map(([x, z], k) => <mesh key={k} position={[x, 0.55, z]}><cylinderGeometry args={[0.025, 0.025, 0.9, 5]} /><meshStandardMaterial color="#5a3a22" /></mesh>)}
    <mesh position={[0, 1.02, 0.4]}><boxGeometry args={[1.05, 0.06, 1.9]} /><meshStandardMaterial color="#3b8fd1" /></mesh>
    {/* Flower garland wound round the prow post */}
    {Array.from({ length: 10 }, (_, k) => { const a = k / 10 * Math.PI * 2; return <mesh key={`g${k}`} position={[Math.cos(a) * 0.14, 0.75 + Math.sin(a) * 0.05, 3.05 + Math.sin(a) * 0.14]}><sphereGeometry args={[0.07, 8, 6]} /><meshStandardMaterial color={['#ff5e7e', '#ffd84a', '#ff9f2e', '#f6f0e4'][k % 4]} /></mesh>; })}
    <mesh position={[0, 0.2, -2.7]} rotation={[-0.5, 0, 0]}><cylinderGeometry args={[0.03, 0.03, 1.8, 6]} /><meshStandardMaterial color="#888" metalness={0.6} /></mesh>
  </group></group>;
}

export function PhuketScenery() {
  return <group>
    <Karsts />
    <ThaiSala position={[-5.5, 0, -14.5]} rotation={0.35} />
    <JungleEdge />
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

/** Soft golden dunes on the far shore and three pyramids on the horizon, lit warm by the low sun. */
function DesertHorizon() {
  const dunes: [number, number, number, number, number, string][] = [
    // x, z, length, height, depth, colour
    [-70, -88, 46, 9, 18, '#e9b878'], [-25, -98, 52, 11, 20, '#efc489'], [30, -92, 44, 8, 16, '#e3ad6c'],
    [78, -84, 40, 10, 18, '#eebd7f'], [-95, -55, 30, 7, 16, '#e7b373'], [100, -48, 32, 7, 16, '#e9b676'],
    [-48, -74, 30, 4.5, 12, '#f3cf98'], [52, -72, 34, 5, 12, '#f1ca90'],
  ];
  const pyramids: [number, number, number][] = [[18, -112, 26], [44, -120, 32], [66, -110, 17]];
  return <group>
    {dunes.map(([x, z, l, h, d, c], i) => <mesh key={i} position={[x, -0.5, z]} scale={[l, h, d]}><sphereGeometry args={[1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color={c} roughness={1} /></mesh>)}
    {pyramids.map(([x, z, h], i) => <group key={i} position={[x, 0, z]} rotation={[0, Math.PI / 4 + i * 0.12, 0]}>
      <mesh position={[0, h / 2 - 0.5, 0]}><coneGeometry args={[h * 0.82, h, 4, 1]} /><meshStandardMaterial color="#e6be7e" roughness={1} flatShading /></mesh>
    </group>)}
  </group>;
}

export function RedSeaScenery() {
  return <group>
    {/* Golden dunes rolling to the horizon with three pyramids across the water (as in the concept art) */}
    <DesertHorizon />
    <ShoreBand color="#f2dcae" pebble="#e8c98f" inner={ISLAND_RADIUS - 3.6} />
    <CoralReef />
    <Dhow position={[18, -0.3, 22]} rotation={-0.8} />
    <BedouinTent position={[-9, 0, -8]} rotation={0.6} />
  </group>;
}

// ------------------------------------------------------------------ Bali · Gili

/** A big hazy volcano on the horizon (like the one seen across the strait from the Gili islands). */
function Volcano() {
  // Hazy across the strait: far off, smaller, in soft blue-grey so it reads as distance (as in the concept art).
  return <group position={[-50, 0, -150]} scale={0.75}>
    <mesh position={[0, 15, 0]}><coneGeometry args={[46, 34, 28, 1, true]} /><meshStandardMaterial color="#a9bccb" roughness={1} flatShading side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, 30, 0]}><cylinderGeometry args={[6.5, 9, 4, 16]} /><meshStandardMaterial color="#9fb1bf" roughness={1} flatShading /></mesh>
    <mesh position={[0, 5, 6]} scale={[1.05, 0.35, 1]}><coneGeometry args={[48, 22, 24, 1, true]} /><meshStandardMaterial color="#93b7a0" roughness={1} flatShading side={THREE.DoubleSide} /></mesh>
    {/* A wisp of cloud at the summit */}
    {[[-5, 34, 2, 5], [2, 35, 0, 6], [8, 33.5, 1, 4]].map(([x, y, z, r], i) => <mesh key={i} position={[x, y, z]} scale={[1.6, 0.6, 1]}><sphereGeometry args={[r, 10, 8]} /><meshStandardMaterial color="#ffffff" transparent opacity={0.85} /></mesh>)}
  </group>;
}

/** A low sandy islet with a few palms. */
function Islet({ position, r = 9, palms = 4 }: { position: [number, number, number]; r?: number; palms?: number }) {
  return <group position={position}>
    <mesh position={[0, -0.6, 0]} scale={[1, 0.12, 0.7]}><sphereGeometry args={[r, 18, 10]} /><meshStandardMaterial color="#f6ead0" roughness={1} /></mesh>
    <mesh position={[0, -0.2, 0]} scale={[0.75, 0.16, 0.5]}><sphereGeometry args={[r, 16, 10]} /><meshStandardMaterial color="#7fae5f" roughness={1} /></mesh>
    {Array.from({ length: palms }, (_, i) => <group key={i} position={[(i - (palms - 1) / 2) * (r * 0.35), 0.6, (i % 2 ? 1 : -1) * 1.2]} scale={1.6}><PalmTree height={3 + (i % 3) * 0.5} lean={(i % 2 ? 1 : -1) * 0.15} seed={i + 3} /></group>)}
  </group>;
}

/** Sea turtles gliding in slow circles just off the beach. */
function Turtles() {
  const refs = useRef<Array<THREE.Group | null>>([]);
  const list = useMemo(() => [{ r: ISLAND_RADIUS + 3.5, s: 0.07, o: 0.3 }, { r: ISLAND_RADIUS + 6, s: -0.05, o: 2.4 }, { r: ISLAND_RADIUS + 4.5, s: 0.06, o: 4.2 }], []);
  useFrame(({ clock }) => list.forEach((t, i) => {
    const g = refs.current[i]; if (!g) return;
    const a = t.o + clock.elapsedTime * t.s;
    g.position.set(Math.cos(a) * t.r, -0.55 + Math.sin(clock.elapsedTime * 0.8 + i) * 0.08, Math.sin(a) * t.r);
    g.rotation.y = -a + (t.s > 0 ? Math.PI : 0);
    const flap = Math.sin(clock.elapsedTime * 2.4 + i) * 0.35;
    g.children.forEach((c, k) => { if (k >= 2 && k < 4) c.rotation.y = (k === 2 ? 1 : -1) * flap; });
  }));
  return <group>{list.map((_, i) => <group key={i} ref={el => { refs.current[i] = el; }}>
    <mesh scale={[1, 0.38, 1.25]}><sphereGeometry args={[0.55, 14, 10]} /><meshStandardMaterial color="#6a7d4a" roughness={0.8} /></mesh>
    <mesh position={[0, 0, 0.75]} scale={[0.8, 0.7, 1]}><sphereGeometry args={[0.2, 10, 8]} /><meshStandardMaterial color="#9aa774" /></mesh>
    {[-1, 1].map(s => <mesh key={s} position={[s * 0.55, -0.05, 0.25]} rotation={[0, 0, s * 0.2]} scale={[1, 0.2, 0.45]}><sphereGeometry args={[0.35, 8, 6]} /><meshStandardMaterial color="#8a9866" /></mesh>)}
  </group>)}</group>;
}

/** Balinese stone lantern (candi-style): stacked carved blocks with a little roofed light box. */
function BaliLantern({ position }: { position: [number, number, number] }) {
  const stone = '#8d8a80', moss = '#7d8a6a';
  return <group position={position}>
    <mesh position={[0, 0.15, 0]} castShadow><boxGeometry args={[0.6, 0.3, 0.6]} /><meshStandardMaterial color={moss} flatShading /></mesh>
    <mesh position={[0, 0.6, 0]}><boxGeometry args={[0.36, 0.6, 0.36]} /><meshStandardMaterial color={stone} flatShading /></mesh>
    <mesh position={[0, 1.05, 0]}><boxGeometry args={[0.5, 0.3, 0.5]} /><meshStandardMaterial color={stone} flatShading /></mesh>
    <mesh position={[0, 1.05, 0]}><boxGeometry args={[0.32, 0.2, 0.52]} /><meshBasicMaterial color="#ffd98a" toneMapped={false} /></mesh>
    <mesh position={[0, 1.38, 0]}><coneGeometry args={[0.4, 0.4, 4]} /><meshStandardMaterial color={stone} flatShading /></mesh>
  </group>;
}

/** Thatched Balinese bale: a raised daybed platform under a steep alang-alang roof. */
function BaleHut({ position, rotation = 0 }: { position: [number, number, number]; rotation?: number }) {
  return <group position={position} rotation={[0, rotation, 0]}>
    <mesh position={[0, 0.45, 0]} castShadow><boxGeometry args={[3, 0.18, 2.4]} /><meshStandardMaterial color="#a8774a" /></mesh>
    <mesh position={[0, 0.6, 0]}><boxGeometry args={[2.7, 0.14, 2.1]} /><meshStandardMaterial color="#f3ead8" /></mesh>
    {[[-1.35, -1.05], [1.35, -1.05], [-1.35, 1.05], [1.35, 1.05]].map(([x, z], k) => <mesh key={k} position={[x, 1.2, z]}><cylinderGeometry args={[0.07, 0.08, 2.4, 6]} /><meshStandardMaterial color="#7a5232" /></mesh>)}
    <mesh position={[0, 2.95, 0]} rotation={[0, Math.PI / 4, 0]} scale={[1, 1, 0.82]} castShadow><coneGeometry args={[2.6, 1.7, 4]} /><meshStandardMaterial color="#c9a46a" roughness={1} flatShading /></mesh>
    {[-0.6, 0.6].map(x => <mesh key={x} position={[x, 0.78, -0.5]}><boxGeometry args={[0.8, 0.22, 0.5]} /><meshStandardMaterial color={x < 0 ? '#e8a87c' : '#9fd3c7'} /></mesh>)}
  </group>;
}

/** White plumeria shrubs along the beach edge. */
function PlumeriaShrubs() {
  const list = useMemo(() => Array.from({ length: 16 }, (_, i) => {
    const deg = 58 + i * 15.5; const a = deg * Math.PI / 180, r = ISLAND_RADIUS - 5 - (i % 2) * 0.9;
    return { p: [Math.sin(a) * r, 0, Math.cos(a) * r] as [number, number, number], s: 0.8 + (i % 3) * 0.15 };
  }), []);
  return <group>{list.map((b, i) => <group key={i} position={b.p} scale={b.s}>
    {[[0, 0.4, 0, 0.5], [0.4, 0.3, 0.1, 0.38], [-0.36, 0.32, -0.08, 0.4]].map(([x, y, z, r], k) => <mesh key={k} position={[x, y, z]} castShadow><sphereGeometry args={[r, 12, 10]} /><meshToonMaterial color={k ? '#4f9a48' : '#3f8a3e'} /></mesh>)}
    {Array.from({ length: 6 }, (_, k) => { const t = k * 1.05 + i; return <mesh key={`f${k}`} position={[Math.cos(t) * 0.42, 0.45 + (k % 3) * 0.13, Math.sin(t) * 0.42]}><sphereGeometry args={[0.1, 8, 6]} /><meshToonMaterial color={k % 3 ? '#fffcf3' : '#ffe9a0'} /></mesh>; })}
  </group>)}</group>;
}

export function GiliScenery() {
  return <group>
    <Volcano />
    {/* Daytime white-sand island: a thatched bale, Balinese stone lanterns, plumeria shrubs and corals off the beach */}
    <BaleHut position={[8.5, 0, -14.5]} rotation={-0.5} />
    {[[-4.2, 11], [4.2, 11], [-12, 6], [12, 6]].map(([x, z], i) => <BaliLantern key={i} position={[x, 0, z]} />)}
    <PlumeriaShrubs />
    <CoralReef />
    <Islet position={[58, 0, -38]} r={10} palms={5} />
    <Islet position={[-62, 0, -26]} r={7} palms={3} />
    <Turtles />
    <ShoreBand color="#fbf3e2" pebble="#f1e4c8" inner={ISLAND_RADIUS - 4} />
  </group>;
}

// ------------------------------------------------------------------ Türkiye · Antalya

/** Traditional two-masted wooden gulet rocking at anchor. */
function Gulet({ position, rotation }: { position: [number, number, number]; rotation: number }) {
  const g = useRef<THREE.Group>(null);
  useFrame(({ clock }) => { if (g.current) { g.current.rotation.z = Math.sin(clock.elapsedTime * 0.7 + position[0]) * 0.03; g.current.position.y = Math.sin(clock.elapsedTime * 0.9) * 0.08; } });
  return <group position={position} rotation={[0, rotation, 0]}><group ref={g}>
    <mesh position={[0, 0.4, 0]} scale={[1, 0.5, 0.32]}><sphereGeometry args={[3.2, 18, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} /><meshStandardMaterial color="#8a5a34" roughness={0.7} /></mesh>
    <mesh position={[0, 0.42, 0]}><boxGeometry args={[6.2, 0.08, 1.9]} /><meshStandardMaterial color="#d9b27a" /></mesh>
    <mesh position={[-1.2, 0.85, 0]}><boxGeometry args={[2.2, 0.8, 1.4]} /><meshStandardMaterial color="#f6efe2" /></mesh>
    <mesh position={[-1.2, 1.3, 0]}><boxGeometry args={[2.6, 0.08, 1.8]} /><meshStandardMaterial color="#8a5a34" /></mesh>
    {[0.6, 2.0].map((x, k) => <group key={x} position={[x, 0, 0]}>
      <mesh position={[0, 2.6, 0]}><cylinderGeometry args={[0.05, 0.06, 4.4 - k * 0.8, 6]} /><meshStandardMaterial color="#6b4a2c" /></mesh>
      <mesh position={[-0.5, 2.6 - k * 0.3, 0]} rotation={[0, 0, 0]}><planeGeometry args={[1.0, 2.6 - k * 0.6]} /><meshStandardMaterial color="#fbf6ea" side={THREE.DoubleSide} /></mesh>
    </group>)}
    <mesh position={[3.4, 0.6, 0]} rotation={[0, 0, -0.35]}><cylinderGeometry args={[0.04, 0.04, 1.6, 5]} /><meshStandardMaterial color="#6b4a2c" /></mesh>
  </group></group>;
}

/** Tall coastal cliffs with a waterfall pouring straight into the sea, and its white spray. */
function CliffWaterfall() {
  const fall = useRef<THREE.MeshStandardMaterial>(null);
  useFrame(({ clock }) => { if (fall.current?.map) fall.current.map.offset.y = -clock.elapsedTime * 0.6; });
  const tex = useMemo(() => {
    const c = document.createElement('canvas'); c.width = 32; c.height = 64; const g = c.getContext('2d')!;
    g.fillStyle = '#cfeff2'; g.fillRect(0, 0, 32, 64);
    for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,255,255,${0.4 + (i % 5) * 0.1})`; g.fillRect((i * 7) % 32, (i * 13) % 64, 2, 10 + (i % 4) * 4); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); return t;
  }, []);
  return <group position={[44, 0, -30]} rotation={[0, -0.9, 0]}>
    {[-14, -7, 0, 7, 14].map((x, i) => <mesh key={x} position={[x, 5 + (i % 2) * 0.8, -2]}><boxGeometry args={[7.4, 10 + (i % 2) * 1.6, 6]} /><meshStandardMaterial color={i % 2 ? '#c2a27c' : '#b8966f'} roughness={1} flatShading /></mesh>)}
    {[-14, -7, 0, 7, 14].map((x, i) => <mesh key={`g${x}`} position={[x, 10.4 + (i % 2) * 1.6, -2]} scale={[1, 0.25, 0.8]}><sphereGeometry args={[4, 10, 6]} /><meshStandardMaterial color="#5f8a4a" flatShading /></mesh>)}
    <mesh position={[0, 5, 1.05]}><planeGeometry args={[3.2, 10]} /><meshStandardMaterial ref={fall} map={tex} transparent opacity={0.92} /></mesh>
    {[-1, 0, 1].map(k => <mesh key={k} position={[k * 1.3, 0.2, 1.6]} scale={[1.2, 0.5, 1]}><sphereGeometry args={[1, 10, 8]} /><meshStandardMaterial color="#ffffff" transparent opacity={0.75} /></mesh>)}
  </group>;
}

/**
 * Blossoms as real little flowers: each is five flat petals around a pale centre, drawn as one
 * InstancedMesh so hundreds of them stay cheap. `spots` gives centre, outward normal and colour.
 */
function PetalField({ spots, size = 0.12 }: { spots: Array<{ p: THREE.Vector3; n: THREE.Vector3; c: string }>; size?: number }) {
  const petals = useRef<THREE.InstancedMesh>(null);
  const hearts = useRef<THREE.InstancedMesh>(null);
  React.useLayoutEffect(() => {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), qs = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), col = new THREE.Color();
    spots.forEach((f, i) => {
      q.setFromUnitVectors(up, f.n);
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2 + i;
        qs.setFromAxisAngle(up, a);
        const off = new THREE.Vector3(Math.cos(a) * size * 0.55, 0, Math.sin(a) * size * 0.55).applyQuaternion(q);
        const rot = q.clone().multiply(qs).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), 0.35));
        m.compose(f.p.clone().add(off), rot, new THREE.Vector3(size * 0.75, size * 0.14, size * 0.5));
        petals.current!.setMatrixAt(i * 5 + k, m);
        petals.current!.setColorAt(i * 5 + k, col.set(f.c).offsetHSL(0, 0, (k % 2) * 0.05));
      }
      m.compose(f.p.clone().addScaledVector(f.n, size * 0.08), q, new THREE.Vector3(size * 0.22, size * 0.22, size * 0.22));
      hearts.current!.setMatrixAt(i, m);
    });
    petals.current!.instanceMatrix.needsUpdate = true;
    if (petals.current!.instanceColor) petals.current!.instanceColor.needsUpdate = true;
    hearts.current!.instanceMatrix.needsUpdate = true;
  }, [spots, size]);
  return <group>
    <instancedMesh ref={petals} args={[undefined, undefined, spots.length * 5]}><sphereGeometry args={[1, 8, 6]} /><meshStandardMaterial roughness={0.55} /></instancedMesh>
    <instancedMesh ref={hearts} args={[undefined, undefined, spots.length]}><sphereGeometry args={[1, 6, 5]} /><meshStandardMaterial color="#fff3b0" roughness={0.6} /></instancedMesh>
  </group>;
}

/** Leafy mound made of overlapping faceted clumps (reads as foliage, not balls). */
function LeafMound({ seed }: { seed: number }) {
  return <>{[[0, 0.42, 0, 0.5], [0.34, 0.34, 0.14, 0.38], [-0.34, 0.33, -0.1, 0.4], [0.05, 0.7, -0.08, 0.34], [-0.1, 0.25, 0.32, 0.32], [0.2, 0.55, -0.3, 0.3]].map(([x, y, z, r], j) =>
    <mesh key={j} position={[x, y, z]} rotation={[j, seed + j, 0]}><icosahedronGeometry args={[r, 1]} /><meshStandardMaterial color={['#3f7d3a', '#4f8f45', '#5a9a4a'][j % 3]} roughness={0.9} flatShading /></mesh>)}</>;
}

/** Bougainvillea and oleander bushes in magenta, pink, white and coral ringing the back of the beach. */
function MediterraneanBlooms() {
  const bushes = useMemo(() => Array.from({ length: 26 }, (_, i) => {
    const a = Math.PI * 1.06 + (i / 25) * Math.PI * 0.88;
    const r = ISLAND_RADIUS - 2.4 + ((i * 5) % 3) * 0.5;
    return { p: [Math.cos(a) * r, 0, Math.sin(a) * r] as [number, number, number], s: 0.8 + ((i * 7) % 4) * 0.15, c: ['#e0338c', '#ff7fb6', '#ffffff', '#ff6f61', '#c2185b'][i % 5], k: i };
  }), []);
  // All blossoms of all bushes in one field: spread over each bush's upper dome, facing outward.
  const spots = useMemo(() => bushes.flatMap(b => Array.from({ length: 34 }, (_, j) => {
    const a = j * 2.39996, e = 0.12 + ((j * 7) % 10) / 10 * 1.2;
    const n = new THREE.Vector3(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)).normalize();
    const local = new THREE.Vector3(n.x * 0.62, 0.42 + n.y * 0.55, n.z * 0.62).multiplyScalar(b.s);
    return { p: local.add(new THREE.Vector3(...b.p)), n, c: j % 4 === 0 ? '#ffffff' : b.c };
  })), [bushes]);
  return <group>
    {bushes.map(b => <group key={b.k} position={b.p} scale={b.s}><LeafMound seed={b.k} /></group>)}
    <PetalField spots={spots} size={0.13} />
  </group>;
}

/** Bougainvillea spilling over the top of the waterfall cliffs. */
function CliffFlowers() {
  const spots = useMemo(() => {
    const out: Array<{ p: THREE.Vector3; n: THREE.Vector3; c: string }> = [];
    for (let i = 0; i < 22; i++) {
      const cx = -16 + i * 1.5, cy = 10.6 + (i % 2) * 1.4 - (i % 3) * 0.8, cz = 0.6 + (i % 2) * 0.4;
      // A cascade: a clump on the ledge and blossoms trailing down the face.
      for (let j = 0; j < 26; j++) {
        const drop = j < 16 ? 0 : (j - 15) * 0.45;
        const a = j * 2.39996;
        const n = new THREE.Vector3(Math.cos(a) * 0.6, j < 16 ? 0.6 : 0.1, 0.8 + Math.sin(a) * 0.3).normalize();
        out.push({ p: new THREE.Vector3(cx + Math.cos(a) * (j < 16 ? 0.9 : 0.35), cy + Math.sin(a) * 0.4 - drop, cz + 0.5), n, c: i % 3 === 1 ? '#ff7fb6' : j % 5 === 0 ? '#ffffff' : '#e0338c' });
      }
    }
    return out;
  }, []);
  return <group position={[44, 0, -30]} rotation={[0, -0.9, 0]}>
    {Array.from({ length: 22 }, (_, i) => <mesh key={i} position={[-16 + i * 1.5, 10.5 + (i % 2) * 1.4 - (i % 3) * 0.8, 0.5 + (i % 2) * 0.4]} rotation={[i, i * 2, 0]} scale={[1.3, 0.6, 0.6]}><icosahedronGeometry args={[0.8, 1]} /><meshStandardMaterial color={i % 2 ? '#3f7d3a' : '#4f8f45'} flatShading roughness={0.9} /></mesh>)}
    <PetalField spots={spots} size={0.28} />
  </group>;
}

/** Babadağ and the Lycian coast: rounded mountains furred with pine forest, pale limestone showing at the tops. */
function PineMountains() {
  const hills: [number, number, number, number, number][] = [
    // x, z, width, height, depth
    [-84, -104, 38, 19, 24], [-36, -118, 40, 25, 26], [16, -122, 36, 21, 24], [66, -110, 38, 18, 24], [114, -78, 28, 13, 20], [-124, -66, 28, 12, 20],
  ];
  const pines = useMemo(() => hills.flatMap(([x, z, w, h, d], hi) => Array.from({ length: 22 }, (_, i) => {
    const a = (i / 22) * Math.PI - Math.PI / 2 + ((i * 7) % 5) * 0.04; // front half of each hill
    const e = 0.15 + ((i * 13) % 10) / 10 * 0.55;
    return { p: [x + Math.sin(a) * Math.cos(e) * w, -0.5 + Math.sin(e) * h, z + Math.cos(a) * Math.cos(e) * d] as [number, number, number], s: 1.6 + ((i + hi) % 3) * 0.5 };
  })), []);
  return <group>
    {hills.map(([x, z, w, h, d], i) => <group key={i}>
      <mesh position={[x, -0.5, z]} scale={[w, h, d]}><sphereGeometry args={[1, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color={i % 2 ? '#3f7446' : '#467d4c'} roughness={1} /></mesh>
      {/* Pale limestone crown */}
      <mesh position={[x, -0.5 + h * 0.78, z]} scale={[w * 0.5, h * 0.24, d * 0.5]}><sphereGeometry args={[1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#c9c2b2" roughness={1} flatShading /></mesh>
    </group>)}
    {pines.map((t, i) => <mesh key={`p${i}`} position={t.p}><coneGeometry args={[t.s * 0.45, t.s * 1.6, 6]} /><meshStandardMaterial color={i % 3 ? '#2f5f38' : '#386b40'} roughness={1} /></mesh>)}
  </group>;
}

/** Paragliders drifting slowly down from the mountain (gentle movement only). */
function Paragliders() {
  const list = useMemo(() => [
    { c: ['#ff6b5a', '#ffb347'], x: 12, y: 17, z: -30, ph: 0 },
    { c: ['#ffd84a', '#6fc3e8'], x: -16, y: 15, z: -26, ph: 2.1 },
    { c: ['#b58cff', '#ff8fc6'], x: 28, y: 13, z: -18, ph: 4.2 },
  ], []);
  const refs = useRef<Array<THREE.Group | null>>([]);
  useFrame(({ clock }) => list.forEach((g, i) => {
    const el = refs.current[i]; if (!el) return;
    const t = clock.elapsedTime * 0.05 + g.ph;
    el.position.set(g.x + Math.sin(t) * 10, g.y + Math.sin(t * 1.7) * 1.2, g.z + Math.cos(t) * 6);
    el.rotation.y = -t; el.rotation.z = Math.sin(t * 2) * 0.08;
  }));
  return <group>{list.map((g, i) => <group key={i} ref={el => { refs.current[i] = el; }}>
    {/* Curved canopy in two colours */}
    {[-1, 1].map(sd => <mesh key={sd} position={[sd * 1.1, 0, 0]} rotation={[0, 0, -sd * 0.35]} scale={[1.2, 0.18, 0.55]}><sphereGeometry args={[1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color={g.c[sd < 0 ? 0 : 1]} side={THREE.DoubleSide} /></mesh>)}
    {[-1.6, -0.5, 0.5, 1.6].map(x => <mesh key={x} position={[x * 0.5, -1.4, 0]} rotation={[0, 0, x * 0.25]}><cylinderGeometry args={[0.01, 0.01, 2.6, 3]} /><meshBasicMaterial color="#e8e8e8" /></mesh>)}
    <mesh position={[0, -2.8, 0]}><boxGeometry args={[0.35, 0.5, 0.3]} /><meshStandardMaterial color="#2f4f6f" /></mesh>
  </group>)}</group>;
}

export function AntalyaScenery() {
  return <group>
    {/* Pine-forested mountains behind the lagoon and paragliders overhead (from the concept art) */}
    <PineMountains />
    <Paragliders />
    <CliffWaterfall />
    <CliffFlowers />
    <MediterraneanBlooms />
    <Gulet position={[-12, 0, 32]} rotation={0.4} />
    <Gulet position={[20, 0, 30]} rotation={-0.6} />
    <ShoreBand color="#eeeae2" pebble="#d4cbbb" inner={ISLAND_RADIUS - 5} />
  </group>;
}

// ------------------------------------------------------------------ Greece · Cyclades

/** A white cliff-top village behind the island: cube houses, blue domes and a windmill, above dark volcanic cliffs. */
function CliffVillage() {
  const houses = useMemo(() => Array.from({ length: 34 }, (_, i) => {
    const a = -2.35 + (i / 33) * 1.5 + ((i * 7) % 5) * 0.01;
    const r = 72 + ((i * 13) % 6);
    const tier = i % 3;
    return { x: Math.cos(a) * r, z: Math.sin(a) * r, y: 4.6 + tier * 1.5 + ((i * 5) % 3) * 0.4, w: 3 + ((i * 3) % 3), h: 2.4 + (i % 2) * 1.2, dome: i % 3 === 1, bloom: i % 4 === 0, rot: -a };
  }), []);
  return <group>
    {/* Dark layered caldera cliffs */}
    {Array.from({ length: 9 }, (_, i) => { const a = -2.4 + i * 0.2; const r = 76; return <mesh key={i} position={[Math.cos(a) * r, 1.4, Math.sin(a) * r]} rotation={[0, -a, 0]}><boxGeometry args={[9, 4.4 + (i % 3) * 0.8, 24]} /><meshStandardMaterial color={i % 2 ? '#8a6a5a' : '#7a5d50'} roughness={1} flatShading /></mesh>; })}
    {houses.map((h, i) => <group key={i} position={[h.x, h.y, h.z]} rotation={[0, h.rot, 0]}>
      <mesh position={[0, -(h.y - h.h / 2) / 2 - h.h / 2, 0]}><boxGeometry args={[h.w + 2.2, h.y - h.h / 2 + 0.05, h.w + 2.6]} /><meshStandardMaterial color={i % 2 ? '#e9e1d4' : '#ddd3c4'} roughness={1} flatShading /></mesh>
      <mesh><boxGeometry args={[h.w, h.h, h.w]} /><meshStandardMaterial color="#ffffff" emissive="#fff4e6" emissiveIntensity={0.35} roughness={0.9} /></mesh>
      {h.dome && <mesh position={[0, h.h / 2, 0]}><sphereGeometry args={[h.w * 0.42, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#2f6fd0" roughness={0.5} /></mesh>}
      {/* Magenta bougainvillea spilling over the wall */}
      {h.bloom && [[-0.45, 0.2], [0, 0.45], [0.45, 0.15]].map(([x, y], k) => <mesh key={k} position={[x * h.w, h.h / 2 - 0.2 + y * 0.6, h.w / 2 + 0.25]} scale={[1, 0.8, 0.6]}><sphereGeometry args={[0.75, 10, 8]} /><meshStandardMaterial color={k % 2 ? '#d23c93' : '#e8509f'} emissive="#7a1f55" emissiveIntensity={0.25} roughness={1} /></mesh>)}
      <mesh position={[0, -0.3, h.w / 2 + 0.01]}><planeGeometry args={[0.7, 1.1]} /><meshStandardMaterial color={i % 3 ? '#2f6fd0' : '#4fa3e0'} /></mesh>
    </group>)}
    {/* Cypresses standing between the houses */}
    {Array.from({ length: 9 }, (_, i) => { const a = -2.3 + i * 0.17; const r = 70; return <mesh key={`cy${i}`} position={[Math.cos(a) * r, 6 + (i % 3) * 1.4, Math.sin(a) * r]}><coneGeometry args={[0.9, 6, 8]} /><meshStandardMaterial color="#2f5a3a" roughness={1} /></mesh>; })}
    {/* Windmill on the ridge */}
    <group position={[-38, 5.5, -68]}>
      <mesh position={[0, -2.75, 0]}><boxGeometry args={[6, 5.6, 6]} /><meshStandardMaterial color="#8a6a5a" roughness={1} flatShading /></mesh>
      <mesh position={[0, 2.5, 0]}><cylinderGeometry args={[1.8, 2.2, 5, 14]} /><meshStandardMaterial color="#fbfbf7" /></mesh>
      <mesh position={[0, 5.4, 0]}><coneGeometry args={[2, 1.6, 14]} /><meshStandardMaterial color="#b0805a" /></mesh>
      {[0, 1, 2, 3].map(k => <mesh key={k} position={[0, 4.6, 2.2]} rotation={[0, 0, k * Math.PI / 4 + 0.3]}><boxGeometry args={[0.25, 7, 0.08]} /><meshStandardMaterial color="#e9e2d6" /></mesh>)}
    </group>
  </group>;
}

/** Bougainvillea bushes, terracotta pots and warm lanterns round the island (the glow of the concept art at dusk). */
function SantoriniGarden() {
  const ring = useMemo(() => Array.from({ length: 18 }, (_, i) => {
    const deg = 50 + i * 15.5; // sides and back; the dock side stays open
    const a = deg * Math.PI / 180, r = ISLAND_RADIUS - 5.2 - (i % 2) * 0.8;
    return { p: [Math.sin(a) * r, 0, Math.cos(a) * r] as [number, number, number], kind: i % 3 };
  }), []);
  const lamps = useMemo(() => Array.from({ length: 16 }, (_, i) => {
    const deg = 22 + i * 21; const a = deg * Math.PI / 180, r = ISLAND_RADIUS - 3.6;
    return [Math.sin(a) * r, 0, Math.cos(a) * r] as [number, number, number];
  }), []);
  return <group>
    {ring.map((b, i) => <group key={i} position={b.p}>
      {b.kind !== 2 ? <>
        {[[0, 0.55, 0, 0.62], [0.45, 0.4, 0.15, 0.45], [-0.42, 0.45, -0.1, 0.48]].map(([x, y, z, r], k) => <mesh key={k} position={[x, y, z]} castShadow><sphereGeometry args={[r, 12, 10]} /><meshToonMaterial color={k === 1 ? '#3f7a3d' : (k ? '#e8509f' : '#d23c93')} /></mesh>)}
      </> : <>
        {/* Terracotta pot */}
        <mesh position={[0, 0.3, 0]} castShadow><cylinderGeometry args={[0.32, 0.22, 0.6, 14]} /><meshToonMaterial color="#c8714a" /></mesh>
        <mesh position={[0, 0.72, 0]}><sphereGeometry args={[0.36, 10, 8]} /><meshToonMaterial color="#d84c9a" /></mesh>
      </>}
    </group>)}
    {/* Little lanterns on the paving, glowing warm after dark */}
    {lamps.map((p, i) => <group key={`l${i}`} position={p}>
      {/* Dark base and cap with the glowing glass between them */}
      <mesh position={[0, 0.03, 0]}><boxGeometry args={[0.3, 0.06, 0.3]} /><meshStandardMaterial color="#3b3530" /></mesh>
      <mesh position={[0, 0.2, 0]}><boxGeometry args={[0.22, 0.28, 0.22]} /><meshBasicMaterial color="#ffd27a" toneMapped={false} /></mesh>
      <mesh position={[0, 0.37, 0]}><coneGeometry args={[0.2, 0.12, 4]} /><meshStandardMaterial color="#3b3530" /></mesh>
    </group>)}
  </group>;
}

export function GreekScenery() {
  return <group>
    <CliffVillage />
    <ShoreBand color="#f6f1e8" pebble="#ddd3c4" inner={ISLAND_RADIUS - 4} />
    <SantoriniGarden />
  </group>;
}

// ------------------------------------------------------------------ Maldives

/** Flat little atoll islets ringed by pale lagoon: just a strip of white sand and a few palms each. */
function Atolls() {
  const isles = useMemo(() => [[-0.4, 58, 7], [0.5, 66, 5], [1.6, 62, 6], [2.6, 70, 8], [3.3, 56, 5], [4.4, 64, 6], [5.4, 60, 7]]
    .map(([a, r, s]) => ({ p: [Math.cos(a) * r, 0, Math.sin(a) * r] as [number, number, number], s })), []);
  return <group>{isles.map((i, k) => <group key={k} position={i.p}>
    <mesh position={[0, -0.45, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.6, 1, 1]}><circleGeometry args={[i.s * 1.6, 24]} /><meshStandardMaterial color="#9fe8de" transparent opacity={0.8} /></mesh>
    <mesh position={[0, -0.5, 0]} scale={[1.5, 0.12, 0.9]}><sphereGeometry args={[i.s, 16, 8]} /><meshStandardMaterial color="#fbf6e8" roughness={1} /></mesh>
    {Array.from({ length: Math.max(2, Math.round(i.s / 2)) }, (_, j) => <group key={j} position={[(j - 1) * i.s * 0.45, 0.2, (j % 2 ? 0.6 : -0.6)]} scale={1.4}><PalmTree height={3 + (j % 2) * 0.6} lean={(j % 2 ? 1 : -1) * 0.18} seed={k * 5 + j} /></group>)}
  </group>)}</group>;
}

/** A little floatplane resting on the lagoon. */
function Seaplane({ position, rotation }: { position: [number, number, number]; rotation: number }) {
  const g = useRef<THREE.Group>(null);
  useFrame(({ clock }) => { if (g.current) g.current.position.y = Math.sin(clock.elapsedTime * 1.1) * 0.06; });
  return <group position={position} rotation={[0, rotation, 0]}><group ref={g}>
    {[-0.9, 0.9].map(z => <mesh key={z} position={[0, 0.1, z]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 1]}><capsuleGeometry args={[0.22, 2.8, 6, 12]} /><meshStandardMaterial color="#f4f4f4" /></mesh>)}
    {[-0.9, 0.9].flatMap(z => [-0.6, 0.6].map(x => <mesh key={`${x}${z}`} position={[x, 0.6, z * 0.75]} rotation={[z * 0.2, 0, 0]}><cylinderGeometry args={[0.03, 0.03, 0.9, 5]} /><meshStandardMaterial color="#9aa0a6" /></mesh>))}
    <mesh position={[0, 1.25, 0]} rotation={[0, 0, Math.PI / 2]}><capsuleGeometry args={[0.45, 2.8, 8, 14]} /><meshStandardMaterial color="#ffffff" /></mesh>
    <mesh position={[0, 1.15, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1.01, 1.01, 1.01]}><cylinderGeometry args={[0.455, 0.455, 3.2, 14, 1, true, Math.PI * 0.9, Math.PI * 0.2]} /><meshStandardMaterial color="#3aa6d8" side={THREE.DoubleSide} /></mesh>
    <mesh position={[0.9, 1.45, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.3, 0.3, 0.6, 12, 1, true, -0.8, 1.6]} /><meshStandardMaterial color="#2a3b4a" side={THREE.DoubleSide} /></mesh>
    <mesh position={[0.2, 1.75, 0]}><boxGeometry args={[1.1, 0.08, 6.4]} /><meshStandardMaterial color="#ffffff" /></mesh>
    <mesh position={[-1.75, 1.55, 0]}><boxGeometry args={[0.5, 0.06, 2]} /><meshStandardMaterial color="#ffffff" /></mesh>
    <mesh position={[-1.85, 1.95, 0]}><boxGeometry args={[0.45, 0.8, 0.06]} /><meshStandardMaterial color="#3aa6d8" /></mesh>
    <mesh position={[1.92, 1.25, 0]} rotation={[0, 0, Math.PI / 2]}><coneGeometry args={[0.2, 0.3, 10]} /><meshStandardMaterial color="#ffd45a" /></mesh>
    <mesh position={[2.08, 1.25, 0]}><boxGeometry args={[0.04, 1.3, 0.1]} /><meshStandardMaterial color="#333" /></mesh>
  </group></group>;
}

/** Manta rays gliding slowly through the clear water. */
function Mantas() {
  const refs = useRef<Array<THREE.Group | null>>([]);
  const list = useMemo(() => [{ r: ISLAND_RADIUS + 9, s: 0.04, o: 2.0 }, { r: ISLAND_RADIUS + 12, s: -0.035, o: 4.5 }], []);
  useFrame(({ clock }) => list.forEach((m, i) => {
    const g = refs.current[i]; if (!g) return;
    const a = m.o + clock.elapsedTime * m.s;
    g.position.set(Math.cos(a) * m.r, -0.9, Math.sin(a) * m.r);
    g.rotation.y = -a + (m.s > 0 ? Math.PI : 0);
    g.children.forEach((c, k) => { if (k < 2) c.rotation.z = (k === 0 ? 1 : -1) * Math.sin(clock.elapsedTime * 1.4 + i) * 0.35; });
  }));
  return <group>{list.map((_, i) => <group key={i} ref={el => { refs.current[i] = el; }}>
    {[-1, 1].map(s => <mesh key={s} position={[s * 0.9, 0, 0]} scale={[1.8, 0.12, 0.9]}><sphereGeometry args={[0.6, 12, 6, s > 0 ? 0 : Math.PI, Math.PI]} /><meshStandardMaterial color="#2c3440" /></mesh>)}
    <mesh scale={[0.9, 0.25, 1.1]}><sphereGeometry args={[0.55, 12, 8]} /><meshStandardMaterial color="#2c3440" /></mesh>
    <mesh position={[0, 0, -1.4]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.02, 0.05, 1.6, 4]} /><meshStandardMaterial color="#2c3440" /></mesh>
  </group>)}</group>;
}

/** The atoll's outer reef: a broken ring of white surf with coral heads inside it and deep blue ocean beyond. */
function ReefRing() {
  const R = 44;
  const surf = useMemo(() => Array.from({ length: 26 }, (_, i) => ({ a0: i / 26 * Math.PI * 2 + 0.04, len: Math.PI * 2 / 26 * (0.55 + ((i * 7) % 4) * 0.1), w: 0.7 + (i % 3) * 0.25 })), []);
  const corals = useMemo(() => Array.from({ length: 40 }, (_, i) => {
    const a = i * 2.399, r = R - 3 - ((i * 37) % 100) / 100 * 8;
    return { p: [Math.cos(a) * r, -1.05, Math.sin(a) * r] as [number, number, number], s: 0.8 + (i % 4) * 0.35, c: ['#ff8fa3', '#ffb347', '#b58cff', '#6fe0d0', '#ffd84a'][i % 5] };
  }), []);
  const foam = useRef<THREE.Group>(null);
  useFrame(({ clock }) => { if (foam.current) foam.current.children.forEach((m, i) => { ((m as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = 0.55 + Math.sin(clock.elapsedTime * 0.9 + i) * 0.2; }); });
  return <group>
    {/* Deep blue open ocean outside the reef */}
    <mesh position={[0, -0.46, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[R + 1.6, 140, 96, 1]} /><meshBasicMaterial color="#1f6fc4" transparent opacity={0.6} depthWrite={false} /></mesh>
    <group ref={foam}>{surf.map((f, i) => <mesh key={i} position={[0, -0.44, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[R, R + f.w, 24, 1, f.a0, f.len]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.7} depthWrite={false} />
    </mesh>)}</group>
    {corals.map((c, i) => <mesh key={`c${i}`} position={c.p} scale={[c.s, c.s * 0.55, c.s]}><sphereGeometry args={[0.6, 10, 8]} /><meshStandardMaterial color={c.c} roughness={0.9} flatShading /></mesh>)}
  </group>;
}

export function MaldivesScenery() {
  return <group>
    <ReefRing />
    <Atolls />
    <OverwaterVillage angle={-1.05} />
    <OverwaterVillage angle={-2.1} />
    <Seaplane position={[2, 0, -33]} rotation={0.2} />
    <Mantas />
    <Turtles />
    <ShoreBand color="#fffbf3" pebble="#f3ead6" inner={ISLAND_RADIUS - 6} />
  </group>;
}

// ------------------------------------------------------------------ Hawaii

/** A broad, flat-topped volcanic crater ridge with green slopes behind the beach. */
/** Diamond Head: a broad, flat-topped green crater with a brown rim of ridges, soft on the horizon. */
function CraterRidge() {
  return <group position={[34, 0, -86]} rotation={[0, -0.35, 0]}>
    {/* Green lower slopes */}
    <mesh position={[0, 3.5, 4]} scale={[2.9, 1, 1.4]}><cylinderGeometry args={[14, 20, 9, 28, 1]} /><meshStandardMaterial color="#5f9e4f" roughness={1} /></mesh>
    {/* Crater body, greener at the base and warm brown up at the rim */}
    <mesh position={[0, 10.5, 0]} scale={[2.6, 1, 1.35]}><cylinderGeometry args={[10.5, 15, 6, 28, 1]} /><meshStandardMaterial color="#7a9d55" roughness={1} /></mesh>
    <mesh position={[0, 14.5, 0]} scale={[2.6, 1, 1.35]}><cylinderGeometry args={[9.5, 10.5, 2.2, 28, 1]} /><meshStandardMaterial color="#a8865c" roughness={1} /></mesh>
    {/* Ridgelines running down the face */}
    {Array.from({ length: 9 }, (_, i) => <mesh key={i} position={[-21 + i * 5.2, 11.5, 11.5]} rotation={[0.35, 0, 0]} scale={[1, 1, 0.5]}><coneGeometry args={[2.2, 7, 4]} /><meshStandardMaterial color={i % 2 ? '#6f9a4e' : '#82a85c'} roughness={1} flatShading /></mesh>)}
    {/* A wisp of cloud resting on the rim */}
    {[[-14, 17.5, 4, 4], [-8, 18, 2, 5], [-2, 17.2, 5, 3.5]].map(([x, y, z, r], i) => <mesh key={`c${i}`} position={[x, y, z]} scale={[1.8, 0.55, 1]}><sphereGeometry args={[r, 12, 8]} /><meshStandardMaterial color="#ffffff" transparent opacity={0.85} roughness={1} /></mesh>)}
  </group>;
}

/** Soft, rounded green ridges behind the island (lush valleys, not jagged peaks). */
function GreenRidges() {
  const ridges: [number, number, number, number, number, string][] = [
    // x, z, width, height, depth, colour
    [-62, -80, 34, 22, 20, '#3f8a46'], [-28, -92, 30, 26, 18, '#4a9550'], [-90, -50, 26, 16, 18, '#4f9a52'],
    [92, -46, 26, 14, 16, '#4f9a52'], [-44, -66, 22, 11, 12, '#5aa65a'], [70, -66, 22, 10, 12, '#5aa65a'],
  ];
  return <group>{ridges.map(([x, z, w, h, d, c], i) => <mesh key={i} position={[x, -0.5, z]} scale={[w, h, d]}>
    <sphereGeometry args={[1, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color={c} roughness={1} />
  </mesh>)}</group>;
}

/** Black lava rocks along the shore, leaving the beach in front of the dock open. */
function LavaRocks() {
  const rocks = useMemo(() => Array.from({ length: 30 }, (_, i) => {
    const deg = 40 + i * 9.7; // 40°..321°, front (+z, 0°) stays clear
    const a = deg * Math.PI / 180;
    const r = ISLAND_RADIUS + 0.2 + (i % 3) * 0.55;
    return { p: [Math.sin(a) * r, -0.3 + (i % 2) * 0.1, Math.cos(a) * r] as [number, number, number], s: 0.42 + ((i * 7) % 5) * 0.11, rot: i * 1.3 };
  }), []);
  return <group>{rocks.map((r, i) => <mesh key={i} position={r.p} rotation={[0.2, r.rot, 0.15]} scale={[r.s * 1.35, r.s * 0.75, r.s]} castShadow>
    <dodecahedronGeometry args={[0.8, 0]} /><meshStandardMaterial color={i % 3 ? '#3b3837' : '#4a4543'} flatShading roughness={0.95} />
  </mesh>)}</group>;
}

/** Flowering bushes: red hibiscus and white plumeria shrubs round the back and sides of the island. */
function FlowerBushes() {
  const bushes = useMemo(() => Array.from({ length: 22 }, (_, i) => {
    const deg = 62 + i * 10.8; // sides and back
    const a = deg * Math.PI / 180;
    const r = ISLAND_RADIUS - 5.6 - (i % 3) * 0.9;
    return { p: [Math.sin(a) * r, 0, Math.cos(a) * r] as [number, number, number], red: i % 2 === 0, s: 0.85 + (i % 4) * 0.12 };
  }), []);
  return <group>{bushes.map((b, i) => <group key={i} position={b.p} scale={b.s}>
    {[[0, 0.38, 0, 0.5], [0.38, 0.3, 0.1, 0.38], [-0.34, 0.3, -0.08, 0.4]].map(([x, y, z, r], k) => <mesh key={k} position={[x, y, z]} castShadow><sphereGeometry args={[r, 12, 10]} /><meshToonMaterial color={k ? '#3f8c3c' : '#357f36'} /></mesh>)}
    {Array.from({ length: 6 }, (_, k) => { const t = k * 1.05 + i; return <mesh key={`f${k}`} position={[Math.cos(t) * 0.42, 0.42 + (k % 3) * 0.14, Math.sin(t) * 0.42]}>
      <sphereGeometry args={[0.1, 8, 6]} /><meshToonMaterial color={b.red ? (k % 3 ? '#e8343c' : '#ff5a4e') : (k % 3 ? '#fffaf0' : '#ffe8a3')} />
    </mesh>; })}
  </group>)}</group>;
}

/** A soft rainbow arcing over the sea. */
function Rainbow() {
  const colors = ['#ff6b6b', '#ffa94d', '#ffe066', '#8ce99a', '#74c0fc', '#b197fc'];
  return <group position={[-40, -4, -70]} rotation={[0, 0.5, 0]}>{colors.map((c, i) => <mesh key={c}><torusGeometry args={[34 - i * 1.4, 0.7, 6, 48, Math.PI]} /><meshBasicMaterial color={c} transparent opacity={0.35} depthWrite={false} /></mesh>)}</group>;
}

/** Surfers riding small rolling swells offshore. */
function Surfers() {
  const refs = useRef<Array<THREE.Group | null>>([]);
  const list = useMemo(() => [{ x: -14, z: 34, c: '#ffd36e', s: '#ff6f61' }, { x: 6, z: 38, c: '#7fd3c4', s: '#2f6fd0' }, { x: 22, z: 31, c: '#ff9fb4', s: '#3a3a3a' }], []);
  useFrame(({ clock }) => list.forEach((p, i) => {
    const g = refs.current[i]; if (!g) return;
    const t = (clock.elapsedTime * 0.12 + i * 0.33) % 1;
    g.position.set(p.x + (t - 0.5) * 16, Math.sin(t * Math.PI) * 0.35, p.z - t * 4);
    g.rotation.z = Math.sin(clock.elapsedTime * 1.6 + i) * 0.08;
  }));
  return <group>{list.map((p, i) => <group key={i} ref={el => { refs.current[i] = el; }} rotation={[0, Math.PI / 2, 0]}>
    {/* Swell under the board */}
    <mesh position={[0, -0.25, -0.6]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 3]}><cylinderGeometry args={[0.6, 0.6, 1, 12, 1, false, 0, Math.PI]} /><meshStandardMaterial color="#5fc6d4" transparent opacity={0.8} /></mesh>
    <mesh position={[0, 0.42, -0.3]} scale={[1, 1, 3.4]}><boxGeometry args={[2.2, 0.12, 0.2]} /><meshStandardMaterial color="#ffffff" transparent opacity={0.7} /></mesh>
    <mesh position={[0, 0.05, 0]} scale={[0.32, 0.06, 1.4]}><sphereGeometry args={[1, 14, 8]} /><meshStandardMaterial color={p.c} /></mesh>
    <mesh position={[0, 0.55, 0]} rotation={[0, 0, 0.2]}><capsuleGeometry args={[0.13, 0.5, 4, 8]} /><meshStandardMaterial color={p.s} /></mesh>
    <mesh position={[0.08, 0.98, 0]}><sphereGeometry args={[0.12, 8, 6]} /><meshStandardMaterial color="#e0a878" /></mesh>
    {[-1, 1].map(s => <mesh key={s} position={[0, 0.7, s * 0.3]} rotation={[s * 1.1, 0, 0]}><capsuleGeometry args={[0.05, 0.35, 4, 6]} /><meshStandardMaterial color="#e0a878" /></mesh>)}
  </group>)}</group>;
}

export function HawaiiScenery() {
  return <group>
    {/* Lush green island with a golden beach ring, lava rocks and Diamond Head on the horizon (from the concept art) */}
    <CraterRidge />
    <GreenRidges />
    <Rainbow />
    <Surfers />
    <Turtles />
    <ShoreBand color="#eec57e" pebble="#d9ae68" inner={ISLAND_RADIUS - 5} />
    <LavaRocks />
    <FlowerBushes />
  </group>;
}
