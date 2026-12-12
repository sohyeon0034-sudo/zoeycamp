import React, { useMemo } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

/** Grape vine, rice paddy and wine barrel: island farming you can harvest, sell or turn into wine. */
export const GRAPE_GROW_TIME = 70000;
export const RICE_GROW_TIME = 75000;
export const WINE_TIME = 90000;
/** Shells you get for selling one of each harvest. */
export const SELL_PRICE: Record<string, number> = { rice: 2, grape: 3, wine: 12, tomato: 1, asparagus: 1, strawberry: 2, mint: 1, cucumber: 1, carrot: 1, lemon: 2, lime: 2, orange: 2, cherry: 2 };

const growthOf = (plantedAt: number | undefined, total: number) => plantedAt ? Math.min(1, (Date.now() - plantedAt) / total) : 0;

/** A little wooden pergola with a vine growing over it; clusters go from pale green to deep purple. */
export function GrapeVine({ plantedAt }: { plantedAt?: number }) {
  const g = growthOf(plantedAt, GRAPE_GROW_TIME);
  const ripe = g >= 1;
  const wood = '#a77a4d';
  const cluster = useMemo(() => {
    const out: [number, number, number][] = [];
    [[3, 0], [3, 1], [2, 2], [1, 3]].forEach(([n, row]) => { for (let i = 0; i < n; i++) out.push([(i - (n - 1) / 2) * 0.05 + (row % 2) * 0.01, -row * 0.045, (i % 2) * 0.02]); });
    return out;
  }, []);
  const leaves = useMemo(() => Array.from({ length: 14 }, (_, i) => [-0.62 + (i % 7) * 0.2 + (i > 6 ? 0.1 : 0), 1.42 + Math.sin(i * 1.7) * 0.03, i > 6 ? 0.18 : -0.18] as [number, number, number]), []);
  return <group>
    <mesh position={[0, 0.05, 0]}><boxGeometry args={[1.7, 0.1, 0.9]} /><meshStandardMaterial color="#805735" /></mesh>
    {[-0.75, 0.75].flatMap(x => [-0.32, 0.32].map(z => <mesh key={`${x}${z}`} position={[x, 0.75, z]}><cylinderGeometry args={[0.04, 0.05, 1.4, 10]} /><meshStandardMaterial color={wood} /></mesh>))}
    {[-0.32, 0.32].map(z => <mesh key={z} position={[0, 1.45, z]}><boxGeometry args={[1.7, 0.06, 0.06]} /><meshStandardMaterial color={wood} /></mesh>)}
    {[-0.55, -0.18, 0.18, 0.55].map(x => <mesh key={x} position={[x, 1.48, 0]}><boxGeometry args={[0.05, 0.04, 0.85]} /><meshStandardMaterial color={wood} /></mesh>)}
    {plantedAt && <group>
      {/* Twisting trunks climbing the posts */}
      {[-0.75, 0.75].map(x => <mesh key={x} position={[x * 0.94, 0.72 * Math.max(0.3, g), 0]} scale={[1, Math.max(0.3, g), 1]}><cylinderGeometry args={[0.035, 0.05, 1.45, 8]} /><meshStandardMaterial color="#7a5232" /></mesh>)}
      {leaves.map((p, i) => <mesh key={i} position={p} scale={[1.25 * (0.4 + 0.6 * g), 0.35, 1 * (0.4 + 0.6 * g)]}><sphereGeometry args={[0.13, 12, 8]} /><meshStandardMaterial color={i % 3 ? '#6fb34f' : '#89c75c'} /></mesh>)}
      {g > 0.35 && [-0.5, -0.12, 0.26, 0.6].flatMap((x, i) => [-0.16, 0.16].map(z => <group key={`${x}${z}`} position={[x, 1.33 - (i % 2) * 0.03, z]} scale={0.6 + 0.4 * g}>
        <mesh position={[0, 0.04, 0]}><cylinderGeometry args={[0.006, 0.006, 0.06, 4]} /><meshStandardMaterial color="#5b7a2e" /></mesh>
        {cluster.map((c, k) => <mesh key={k} position={c}><sphereGeometry args={[0.03, 10, 8]} /><meshStandardMaterial color={ripe ? (k % 3 ? '#6a2f8f' : '#7f3ea6') : '#b7d77a'} roughness={0.35} /></mesh>)}
      </group>))}
    </group>}
  </group>;
}

/** A small flooded paddy: water, a soft earth bank and rows of rice that turn golden and droop when ripe. */
export function RicePaddy({ plantedAt }: { plantedAt?: number }) {
  const g = growthOf(plantedAt, RICE_GROW_TIME);
  const ripe = g >= 1;
  const tufts = useMemo(() => { const out: [number, number][] = []; for (let x = -0.6; x <= 0.61; x += 0.2) for (let z = -0.45; z <= 0.46; z += 0.18) out.push([x + (Math.round(z * 10) % 2) * 0.05, z]); return out; }, []);
  const stalk = ripe ? '#d8b54a' : g > 0.6 ? '#9cc35a' : '#74b84f';
  return <group>
    {/* Earth bank all round */}
    {[[0, 0.62, 1.7, 0.16], [0, -0.62, 1.7, 0.16]].map(([x, z, w, d], i) => <mesh key={i} position={[x, 0.08, z]}><boxGeometry args={[w, 0.16, d]} /><meshStandardMaterial color="#8a6a45" /></mesh>)}
    {[-0.78, 0.78].map(x => <mesh key={x} position={[x, 0.08, 0]}><boxGeometry args={[0.16, 0.16, 1.4]} /><meshStandardMaterial color="#8a6a45" /></mesh>)}
    <mesh position={[0, 0.03, 0]}><boxGeometry args={[1.42, 0.06, 1.1]} /><meshStandardMaterial color="#5b4630" /></mesh>
    <mesh position={[0, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[1.42, 1.1]} /><meshStandardMaterial color="#9fd3e0" transparent opacity={0.72} roughness={0.15} /></mesh>
    {plantedAt && tufts.map(([x, z], i) => <group key={i} position={[x, 0.1, z]} scale={[1, 0.35 + 0.65 * g, 1]}>
      {[-1, 0, 1].map(k => <mesh key={k} position={[k * 0.018, 0.17, 0]} rotation={[0, 0, k * 0.18]}><cylinderGeometry args={[0.006, 0.01, 0.34, 4]} /><meshStandardMaterial color={stalk} /></mesh>)}
      {g > 0.6 && [-1, 1].map(k => <mesh key={k} position={[k * 0.05, 0.33 - (ripe ? 0.03 : 0), 0]} rotation={[0, 0, k * (ripe ? 0.9 : 0.4)]} scale={[0.6, 1.6, 0.6]}><sphereGeometry args={[0.022, 8, 6]} /><meshStandardMaterial color={ripe ? '#f0cf5c' : '#bcd877'} /></mesh>)}
    </group>)}
  </group>;
}

/** An oak barrel on a cradle. While the wine ages a few bubbles rise from the bung; when ready a bottle waits on top. */
export function WineBarrel({ startedAt }: { startedAt?: number }) {
  const g = growthOf(startedAt, WINE_TIME);
  const aging = !!startedAt && g < 1, ready = !!startedAt && g >= 1;
  const bubbles = React.useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!bubbles.current) return;
    bubbles.current.children.forEach((b, i) => { const t = (clock.elapsedTime * 0.5 + i / 3) % 1; b.position.y = 0.62 + t * 0.3; b.scale.setScalar(1 - t * 0.6); });
  });
  const profile = useMemo(() => Array.from({ length: 13 }, (_, i) => { const t = i / 12; return new THREE.Vector2(0.3 + 0.05 * Math.sin(Math.PI * t), -0.42 + t * 0.84); }), []);
  return <group>
    {[-0.25, 0.25].map(x => <mesh key={x} position={[x, 0.12, 0]}><boxGeometry args={[0.08, 0.24, 0.62]} /><meshStandardMaterial color="#7a5232" /></mesh>)}
    <group position={[0, 0.42, 0]} rotation={[0, 0, Math.PI / 2]}>
      <mesh><latheGeometry args={[profile, 28]} /><meshStandardMaterial color="#b07a45" roughness={0.8} side={THREE.DoubleSide} /></mesh>
      {[-0.42, 0.42].map(y => <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}><circleGeometry args={[0.3, 28]} /><meshStandardMaterial color="#9b6838" side={THREE.DoubleSide} /></mesh>)}
      {[-0.3, -0.12, 0.12, 0.3].map(y => <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.3 + 0.05 * Math.sin(Math.PI * (y + 0.42) / 0.84) + 0.006, 0.014, 6, 32]} /><meshStandardMaterial color="#4a4a52" metalness={0.5} roughness={0.4} /></mesh>)}
      {/* Tap at the front head */}
      <mesh position={[0, 0.45, 0.16]} rotation={[0, 0, 0]}><cylinderGeometry args={[0.025, 0.025, 0.08, 10]} /><meshStandardMaterial color="#c9a14a" metalness={0.6} roughness={0.3} /></mesh>
    </group>
    {aging && <group ref={bubbles} position={[0, 0, 0]}>{[0, 1, 2].map(i => <mesh key={i} position={[(i - 1) * 0.03, 0.7, 0]}><sphereGeometry args={[0.025, 8, 6]} /><meshStandardMaterial color="#c58bd8" transparent opacity={0.7} /></mesh>)}</group>}
    {ready && <group position={[0.12, 0.78, 0]}>
      <mesh position={[0, 0.1, 0]}><cylinderGeometry args={[0.045, 0.045, 0.2, 14]} /><meshStandardMaterial color="#3d1630" roughness={0.25} /></mesh>
      <mesh position={[0, 0.23, 0]}><cylinderGeometry args={[0.016, 0.03, 0.08, 10]} /><meshStandardMaterial color="#3d1630" roughness={0.25} /></mesh>
      <mesh position={[0, 0.1, 0.044]}><planeGeometry args={[0.06, 0.07]} /><meshStandardMaterial color="#f4ead2" /></mesh>
    </group>}
  </group>;
}
