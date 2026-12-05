import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

/**
 * Self-care bathhouse in a handmade-cosmetics shop style: a wooden deck with a clawfoot tub (local x -0.6),
 * a rain shower (local x +0.8), a back wall of colourful bath bombs, soap blocks and black pots,
 * a towel rail and plants. The course being played tints the bath foam / fizz.
 */
export const SELFCARE_SHOWER: [number, number] = [1.0, 0.05];
export const SELFCARE_TUB: [number, number] = [-0.75, 0.05];
const TUB_SCALE = 1.35;

export const SELFCARE_COLORS: Record<string, string> = {
  hair: '#ffffff', scrub: '#ffc2d4',
  gel_rose: '#ff8fb1', gel_honey: '#ffcf5a', gel_mint: '#7fe0c4',
  bomb_galaxy: '#9b7bff', bomb_rose: '#ff9fc0',
};

const BOMBS = ['#ff7eb6', '#7fd3ff', '#ffd86b', '#b89cff', '#7fe0a8', '#ff9f6b'];

export default function SelfCareBath({ course }: { course?: string | null }) {
  const fizz = useRef<THREE.Mesh[]>([]);
  const foamMat = useRef<THREE.MeshStandardMaterial>(null);
  const bathing = !!course?.startsWith('bomb_');
  const tint = course ? SELFCARE_COLORS[course] ?? '#ffffff' : '#ffffff';
  const seeds = useMemo(() => Array.from({ length: 14 }, (_, i) => ({ x: Math.cos(i * 2.3) * (0.1 + (i % 4) * 0.08), z: Math.sin(i * 2.3) * (0.06 + (i % 3) * 0.05), s: 0.4 + (i % 5) * 0.12, o: i / 14 })), []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    fizz.current.forEach((m, i) => {
      if (!m) return;
      const d = seeds[i];
      const p = (t * d.s + d.o) % 1;
      m.visible = bathing;
      m.position.set(SELFCARE_TUB[0] + d.x * 2.1, 0.55 + p * 0.45, SELFCARE_TUB[1] + d.z * 1.3);
      m.scale.setScalar((1 - p) * 0.9 + 0.2);
    });
    if (foamMat.current) foamMat.current.emissiveIntensity = bathing ? 0.15 + Math.sin(t * 2) * 0.05 : 0;
  });
  return <group>
    {/* Deck */}
    <mesh position={[0, 0.04, 0]} receiveShadow><boxGeometry args={[3.3, 0.08, 1.8]} /><meshStandardMaterial color="#d9b98c" roughness={0.9} /></mesh>
    {Array.from({ length: 8 }, (_, i) => <mesh key={i} position={[-1.4 + i * 0.4, 0.082, 0]}><boxGeometry args={[0.01, 0.002, 1.8]} /><meshStandardMaterial color="#b8956a" /></mesh>)}

    {/* Back wall with shelves of handmade cosmetics */}
    {/* Warm apothecary wall: ochre plaster above, vertical timber battens below */}
    <mesh position={[0, 1.05, -0.82]} castShadow><boxGeometry args={[3.3, 2.0, 0.08]} /><meshStandardMaterial color="#c9a27a" roughness={0.95} /></mesh>
    {Array.from({ length: 22 }, (_, i) => <mesh key={`bt${i}`} position={[-1.575 + i * 0.15, 0.5, -0.775]}><boxGeometry args={[0.1, 0.9, 0.02]} /><meshStandardMaterial color={i % 2 ? '#8a6542' : '#7d5a3a'} roughness={0.85} /></mesh>)}
    <mesh position={[0, 0.97, -0.77]}><boxGeometry args={[3.3, 0.04, 0.04]} /><meshStandardMaterial color="#6b4c33" /></mesh>
    {[0.75, 1.15, 1.55].map(y => <mesh key={y} position={[-0.85, y, -0.68]}><boxGeometry args={[1.3, 0.04, 0.2]} /><meshStandardMaterial color="#6b4c33" /></mesh>)}
    {/* Bath bombs */}
    {Array.from({ length: 6 }, (_, i) => <mesh key={`b${i}`} position={[-1.35 + i * 0.2, 1.62, -0.66]}><sphereGeometry args={[0.065, 14, 10]} /><meshStandardMaterial color={BOMBS[i]} roughness={0.85} /></mesh>)}
    {/* Black pots with white labels */}
    {Array.from({ length: 5 }, (_, i) => <group key={`p${i}`} position={[-1.3 + i * 0.24, 1.22, -0.66]}>
      <mesh><cylinderGeometry args={[0.06, 0.06, 0.1, 14]} /><meshStandardMaterial color="#111" roughness={0.4} /></mesh>
      <mesh position={[0, 0.055, 0]}><cylinderGeometry args={[0.062, 0.062, 0.02, 14]} /><meshStandardMaterial color="#1c1c1c" /></mesh>
      <mesh position={[0, 0, 0.061]}><planeGeometry args={[0.07, 0.04]} /><meshStandardMaterial color="#ffffff" /></mesh>
    </group>)}
    {/* Soap blocks and bottles */}
    {['#f6d1e0', '#d6f0c6', '#fff1b8', '#cbe7ff'].map((c, i) => <mesh key={c} position={[-1.3 + i * 0.3, 0.82, -0.66]} rotation={[0, i * 0.3, 0]}><boxGeometry args={[0.16, 0.09, 0.11]} /><meshStandardMaterial color={c} roughness={0.7} /></mesh>)}
    {/* Vanity: stone basin counter, round mirror, amber apothecary bottles */}
    <group position={[0.3, 0, -0.6]}>
      <mesh position={[0, 0.78, 0]} castShadow><boxGeometry args={[0.9, 0.06, 0.36]} /><meshStandardMaterial color="#e8e1d4" roughness={0.6} /></mesh>
      <mesh position={[0, 0.4, 0]}><boxGeometry args={[0.8, 0.72, 0.3]} /><meshStandardMaterial color="#7d5a3a" roughness={0.85} /></mesh>
      <mesh position={[0, 0.82, 0.02]}><cylinderGeometry args={[0.15, 0.12, 0.06, 20]} /><meshStandardMaterial color="#f7f4ee" roughness={0.4} /></mesh>
      <mesh position={[0, 0.94, -0.12]} rotation={[0.6, 0, 0]}><cylinderGeometry args={[0.012, 0.012, 0.18, 8]} /><meshStandardMaterial color="#b08d57" metalness={0.8} roughness={0.3} /></mesh>
      <mesh position={[0, 1.42, -0.13]}><torusGeometry args={[0.3, 0.025, 8, 32]} /><meshStandardMaterial color="#b08d57" metalness={0.8} roughness={0.3} /></mesh>
      <mesh position={[0, 1.42, -0.135]}><circleGeometry args={[0.29, 32]} /><meshStandardMaterial color="#d6e6ec" emissive="#bcd3db" emissiveIntensity={0.35} metalness={0.1} roughness={0.1} /></mesh>
      {[-0.32, -0.22, 0.25, 0.34].map((x, i) => <group key={x} position={[x, 0.81, -0.04]}>
        <mesh position={[0, 0.09, 0]}><cylinderGeometry args={[0.04, 0.04, 0.18, 12]} /><meshStandardMaterial color="#7a3f12" transparent opacity={0.9} roughness={0.15} /></mesh>
        <mesh position={[0, 0.1, 0.041]}><planeGeometry args={[0.05, 0.07]} /><meshStandardMaterial color="#f2ead8" /></mesh>
        <mesh position={[0, 0.2, 0]}><cylinderGeometry args={[i % 2 ? 0.012 : 0.02, 0.02, i % 2 ? 0.06 : 0.03, 8]} /><meshStandardMaterial color={i % 2 ? '#1c1c1c' : '#b08d57'} metalness={i % 2 ? 0 : 0.7} /></mesh>
      </group>)}
    </group>
    {/* Wall sconces */}
    {[-0.15, 0.75].map(x => <mesh key={x} position={[x, 1.5, -0.74]}><sphereGeometry args={[0.06, 12, 8]} /><meshStandardMaterial color="#fff1d6" emissive="#ffcf8a" emissiveIntensity={0.8} /></mesh>)}

    {/* Clawfoot tub */}
    <group position={[SELFCARE_TUB[0], 0.08, SELFCARE_TUB[1]]} scale={TUB_SCALE}>
      <mesh position={[0, 0.3, 0]} scale={[1, 0.55, 0.52]} castShadow><sphereGeometry args={[0.62, 24, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} /><meshStandardMaterial color="#fbfbf8" roughness={0.3} side={THREE.DoubleSide} /></mesh>
      <mesh position={[0, 0.3, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.52, 1]}><torusGeometry args={[0.62, 0.03, 8, 32]} /><meshStandardMaterial color="#fbfbf8" roughness={0.3} /></mesh>
      {[[-0.38, -0.18], [0.38, -0.18], [-0.38, 0.18], [0.38, 0.18]].map(([x, z]) => <mesh key={`${x}${z}`} position={[x, 0.03, z]}><sphereGeometry args={[0.045, 10, 8]} /><meshStandardMaterial color="#d4af37" metalness={0.8} roughness={0.3} /></mesh>)}
      {/* Water + foam mounds */}
      <mesh position={[0, 0.27, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 0.5, 1]}><circleGeometry args={[0.6, 28]} /><meshStandardMaterial color={bathing ? tint : '#cfeef5'} transparent opacity={0.85} roughness={0.15} /></mesh>
      {Array.from({ length: 9 }, (_, i) => <mesh key={`f${i}`} position={[Math.cos(i * 0.7) * 0.42, 0.3, Math.sin(i * 0.7) * 0.18]} scale={[1, 0.6, 1]}><sphereGeometry args={[0.09 + (i % 3) * 0.02, 10, 8]} /><meshStandardMaterial ref={i === 0 ? foamMat : undefined} color={bathing ? '#ffffff' : '#f4f7f8'} emissive={tint} emissiveIntensity={0} roughness={1} /></mesh>)}
      {/* Gold tap */}
      <mesh position={[-0.6, 0.45, 0]} rotation={[0, 0, -0.6]}><cylinderGeometry args={[0.02, 0.02, 0.22, 8]} /><meshStandardMaterial color="#d4af37" metalness={0.8} roughness={0.3} /></mesh>
    </group>
    {seeds.map((_, i) => <mesh key={`z${i}`} ref={el => { if (el) fizz.current[i] = el; }} visible={false}><sphereGeometry args={[0.03, 8, 6]} /><meshStandardMaterial color={tint} transparent opacity={0.7} /></mesh>)}

    {/* Rain shower */}
    <group position={[SELFCARE_SHOWER[0], 0, SELFCARE_SHOWER[1]]}>
      <mesh position={[0.05, 1.1, -0.72]}><cylinderGeometry args={[0.025, 0.025, 2.1, 8]} /><meshStandardMaterial color="#d8d8d8" metalness={0.8} roughness={0.25} /></mesh>
      <mesh position={[0.05, 2.12, -0.36]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.02, 0.02, 0.72, 8]} /><meshStandardMaterial color="#d8d8d8" metalness={0.8} roughness={0.25} /></mesh>
      <mesh position={[0, 2.08, 0]}><cylinderGeometry args={[0.2, 0.2, 0.03, 24]} /><meshStandardMaterial color="#d8d8d8" metalness={0.8} roughness={0.25} /></mesh>
      {/* Little stone tray with river pebbles under the shower */}
      <mesh position={[0, 0.09, 0]}><cylinderGeometry args={[0.38, 0.38, 0.02, 24]} /><meshStandardMaterial color="#9aa39a" /></mesh>
    </group>

    {/* Towel rail with fluffy towels */}
    <group position={[1.55, 0, 0.45]}>
      {[-0.25, 0.25].map(z => <mesh key={z} position={[0, 0.5, z]}><cylinderGeometry args={[0.02, 0.02, 1.0, 6]} /><meshStandardMaterial color="#8a6544" /></mesh>)}
      <mesh position={[0, 0.95, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.02, 0.02, 0.5, 6]} /><meshStandardMaterial color="#8a6544" /></mesh>
      <mesh position={[0.02, 0.78, 0]}><boxGeometry args={[0.04, 0.36, 0.44]} /><meshStandardMaterial color="#f7d4e0" roughness={1} /></mesh>
    </group>
    {/* Plants */}
    {[[-1.5, 0.7], [1.5, -0.5]].map(([x, z], i) => <group key={i} position={[x, 0.08, z]}>
      <mesh position={[0, 0.12, 0]}><cylinderGeometry args={[0.12, 0.1, 0.24, 12]} /><meshStandardMaterial color="#f2efe8" /></mesh>
      {Array.from({ length: 6 }, (_, k) => <mesh key={k} position={[Math.cos(k) * 0.08, 0.36, Math.sin(k) * 0.08]} rotation={[Math.cos(k) * 0.5, 0, Math.sin(k) * 0.5]} scale={[0.09, 0.2, 0.02]}><sphereGeometry args={[1, 8, 6]} /><meshStandardMaterial color="#4f9a45" /></mesh>)}
    </group>)}
  </group>;
}
