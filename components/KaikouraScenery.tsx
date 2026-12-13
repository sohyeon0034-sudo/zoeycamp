import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

/**
 * Backdrop for the Kaikōura-inspired friend island: a snow-capped mountain range
 * rising straight behind the coast, dark shingle and rocks at the waterline, fur
 * seals basking on the rocks and a whale tail that appears out at sea now and then.
 */

const ISLAND_RADIUS = 22;

export function MountainRange({ rock = '#6f7a86', hills = ['#5f7a57', '#6b8460'], snowLine = 0.36 }: { rock?: string; hills?: string[]; snowLine?: number }) {
  const peaks = useMemo(() => Array.from({ length: 11 }, (_, i) => {
    const x = -78 + i * 15.5 + (i % 2 ? 4 : -3);
    const h = 26 + ((i * 37) % 17) + (i === 5 ? 10 : 0);
    const r = 15 + ((i * 13) % 7);
    return { x, z: -72 - ((i * 7) % 12), h, r };
  }), []);
  return <group>
    {/* Foothills */}
    {Array.from({ length: 9 }, (_, i) => <mesh key={`f${i}`} position={[-64 + i * 16, 3, -52]} scale={[1.4, 0.5, 1]}>
      <coneGeometry args={[11, 12, 7]} /><meshStandardMaterial color={hills[i % hills.length]} flatShading />
    </mesh>)}
    {peaks.map((p, i) => <group key={i} position={[p.x, 0, p.z]}>
      <mesh position={[0, p.h / 2 - 1, 0]}><coneGeometry args={[p.r, p.h, 6]} /><meshStandardMaterial color={rock} flatShading /></mesh>
      {/* Snow cap: a smaller cone sharing the summit */}
      <mesh position={[0, p.h - 1 - p.h * snowLine / 2, 0]}><coneGeometry args={[p.r * snowLine * 1.05, p.h * snowLine, 6]} /><meshStandardMaterial color="#f7fbff" flatShading /></mesh>
    </group>)}
  </group>;
}

/** A band of beach (shingle, black sand…) around the island edge, sitting just above the ground. */
export function ShoreBand({ color, pebble, inner = ISLAND_RADIUS - 3.2 }: { color: string; pebble: string; inner?: number }) {
  const pebbles = useMemo(() => Array.from({ length: 90 }, (_, i) => {
    const a = i * 2.399;
    const r = inner + 0.3 + ((i * 37) % 100) / 100 * (ISLAND_RADIUS - inner - 0.6);
    return { p: [Math.cos(a) * r, 0.035, Math.sin(a) * r] as [number, number, number], s: 0.06 + (i % 4) * 0.025, rot: i };
  }), [inner]);
  return <group>
    <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <ringGeometry args={[inner, ISLAND_RADIUS * 1.005, 96]} /><meshStandardMaterial color={color} roughness={1} polygonOffset polygonOffsetFactor={-2} />
    </mesh>
    {pebbles.map((p, i) => <mesh key={i} position={p.p} rotation={[0, p.rot, 0]} scale={[p.s * 1.3, p.s * 0.5, p.s]}><sphereGeometry args={[1, 6, 4]} /><meshStandardMaterial color={i % 3 ? pebble : color} flatShading /></mesh>)}
  </group>;
}

/** Dark greywacke boulders scattered at the waterline. */
export function ShoreRocks({ color = '#5d6063', dark = '#4c5053' }: { color?: string; dark?: string }) {
  const rocks = useMemo(() => Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * Math.PI * 2 + 0.2;
    const r = ISLAND_RADIUS + 0.4 + (i % 3) * 0.7;
    return { position: [Math.cos(a) * r, -0.35, Math.sin(a) * r] as [number, number, number], s: 0.7 + (i % 4) * 0.3, rot: i * 1.7 };
  }), []);
  return <group>{rocks.map((r, i) => <mesh key={i} position={r.position} rotation={[0.2, r.rot, 0.1]} scale={[r.s * 1.3, r.s * 0.7, r.s]} castShadow>
    <dodecahedronGeometry args={[0.8, 0]} /><meshStandardMaterial color={i % 2 ? color : dark} flatShading roughness={0.95} />
  </mesh>)}</group>;
}

/** A New Zealand fur seal lounging on a rock, lifting its head now and then. */
function FurSeal({ position, rotation, phase }: { position: [number, number, number]; rotation: number; phase: number }) {
  const head = useRef<THREE.Group>(null);
  const flipper = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime + phase;
    const look = Math.max(0, Math.sin(t * 0.4));
    if (head.current) head.current.rotation.set(-0.6 * look, Math.sin(t * 0.3) * 0.5, 0);
    if (flipper.current) flipper.current.rotation.z = 0.4 + Math.max(0, Math.sin(t * 1.3)) * 0.5;
  });
  return <group position={position} rotation={[0, rotation, 0]}>
    <mesh position={[0, -0.05, 0]} scale={[1.4, 0.45, 1]}><dodecahedronGeometry args={[0.6, 0]} /><meshStandardMaterial color="#55595c" flatShading /></mesh>
    <mesh position={[0, 0.33, 0]} scale={[0.3, 0.22, 0.6]}><sphereGeometry args={[1, 14, 10]} /><meshStandardMaterial color="#5b4a3c" /></mesh>
    <group ref={head} position={[0, 0.42, 0.5]}>
      <mesh scale={[0.17, 0.15, 0.2]}><sphereGeometry args={[1, 12, 10]} /><meshStandardMaterial color="#665446" /></mesh>
      <mesh position={[0, -0.02, 0.17]} scale={[0.08, 0.07, 0.09]}><sphereGeometry args={[1, 10, 8]} /><meshStandardMaterial color="#4a3c31" /></mesh>
      {[-0.07, 0.07].map(x => <mesh key={x} position={[x, 0.05, 0.15]}><sphereGeometry args={[0.022, 6, 4]} /><meshBasicMaterial color="#111" /></mesh>)}
    </group>
    <mesh ref={flipper} position={[0.25, 0.25, 0.15]} scale={[0.22, 0.04, 0.1]}><sphereGeometry args={[1, 8, 6]} /><meshStandardMaterial color="#4a3c31" /></mesh>
    <mesh position={[0, 0.27, -0.6]} scale={[0.2, 0.04, 0.12]}><sphereGeometry args={[1, 8, 6]} /><meshStandardMaterial color="#4a3c31" /></mesh>
  </group>;
}

/** A sperm whale's tail lifting out of the sea before a deep dive, far offshore. */
function WhaleFluke() {
  const tail = useRef<THREE.Group>(null);
  const spout = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const cycle = 22;
    const local = clock.elapsedTime % cycle;
    const dive = local < 5 ? local / 5 : -1;
    const angle = 0.9 + Math.floor(clock.elapsedTime / cycle) * 0.7;
    const r = 46;
    if (tail.current) {
      tail.current.visible = dive >= 0;
      if (dive >= 0) {
        tail.current.position.set(Math.cos(angle) * r, -0.6 + Math.sin(dive * Math.PI) * 3.2 - 0.6, Math.sin(angle) * r);
        tail.current.rotation.set(-0.3 + dive * 0.6, -angle, 0);
      }
    }
    if (spout.current) {
      const blow = local > 15 && local < 18 ? (local - 15) / 3 : -1;
      spout.current.visible = blow >= 0;
      if (blow >= 0) {
        spout.current.position.set(Math.cos(angle + 0.05) * r, 0.4 + blow * 2, Math.sin(angle + 0.05) * r);
        spout.current.scale.set(0.6 + blow, 1 + blow * 2, 0.6 + blow);
        (spout.current.material as THREE.MeshBasicMaterial).opacity = (1 - blow) * 0.7;
      }
    }
  });
  return <group>
    <group ref={tail} scale={2.2}>
      <mesh position={[0, 0.2, 0]} scale={[0.25, 0.8, 0.2]}><sphereGeometry args={[1, 10, 8]} /><meshStandardMaterial color="#3d4a55" /></mesh>
      {[-1, 1].map(side => <mesh key={side} position={[side * 0.55, 1, 0]} rotation={[0, 0, side * -0.35]} scale={[0.65, 0.22, 0.06]}><sphereGeometry args={[1, 12, 8]} /><meshStandardMaterial color="#3d4a55" /></mesh>)}
    </group>
    <mesh ref={spout}><sphereGeometry args={[0.5, 10, 8]} /><meshBasicMaterial color="#ffffff" transparent depthWrite={false} /></mesh>
  </group>;
}

/** Bright green rolling hills between the beach and the mountains. */
function RollingHills() {
  const hills: [number, number, number, number, number, string][] = [
    [-70, -66, 30, 9, 16, '#6fa85a'], [-30, -72, 34, 11, 16, '#7bb463'], [12, -70, 30, 9, 15, '#6fa85a'], [52, -66, 32, 10, 16, '#7bb463'], [92, -54, 26, 7, 14, '#86bd6c'], [-104, -50, 24, 7, 14, '#86bd6c'],
  ];
  return <group>{hills.map(([x, z, w, h, d, c], i) => <mesh key={i} position={[x, -0.5, z]} scale={[w, h, d]}><sphereGeometry args={[1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color={c} roughness={1} /></mesh>)}</group>;
}

/** Clumps of tall purple and pink lupins on the grass round the back of the island. */
function Lupins() {
  const clumps = useMemo(() => Array.from({ length: 16 }, (_, i) => {
    const deg = 70 + i * 14; const a = deg * Math.PI / 180, r = ISLAND_RADIUS - 5.5 - (i % 3) * 1.1;
    return { p: [Math.sin(a) * r, 0, Math.cos(a) * r] as [number, number, number], colors: [['#8b5fd6', '#b58cff', '#e889c1'], ['#e889c1', '#f3b3d8', '#8b5fd6']][i % 2] };
  }), []);
  return <group>{clumps.map((c, i) => <group key={i} position={c.p}>
    {Array.from({ length: 5 }, (_, k) => { const a = k * 1.3 + i, d = 0.15 + (k % 2) * 0.25, h = 0.7 + ((k + i) % 3) * 0.18; return <group key={k} position={[Math.cos(a) * d, 0, Math.sin(a) * d]}>
      <mesh position={[0, h * 0.3, 0]}><cylinderGeometry args={[0.02, 0.03, h * 0.6, 5]} /><meshToonMaterial color="#4f8a42" /></mesh>
      <mesh position={[0, h * 0.75, 0]}><coneGeometry args={[0.09, h * 0.6, 8]} /><meshToonMaterial color={c.colors[k % 3]} /></mesh>
    </group>; })}
    <mesh position={[0, 0.08, 0]} scale={[1, 0.4, 1]}><sphereGeometry args={[0.35, 10, 6]} /><meshToonMaterial color="#5d9a4c" /></mesh>
  </group>)}</group>;
}

export default function KaikouraScenery() {
  const seals = useMemo(() => [0.6, 1.9, 3.4, 5.2].map((a, i) => {
    const r = ISLAND_RADIUS + 0.9;
    return { position: [Math.cos(a) * r, 0.05, Math.sin(a) * r] as [number, number, number], rotation: -a + Math.PI / 2 + (i % 2 ? 0.6 : -0.4), phase: i * 2.3 };
  }), []);
  return <group>
    {/* Snowy Seaward Kaikōura range far back in soft blue, green rolling hills in front, lupins inland (from the concept art) */}
    <group position={[0, 0, -40]} scale={[1.35, 0.85, 1]}><MountainRange rock="#8797ab" hills={['#7fae6a', '#8cba72']} snowLine={0.55} /></group>
    <RollingHills />
    <Lupins />
    <ShoreBand color="#a7a49e" pebble="#7d7b78" />
    <ShoreRocks />
    {seals.map((s, i) => <FurSeal key={i} {...s} />)}
    <WhaleFluke />
  </group>;
}
