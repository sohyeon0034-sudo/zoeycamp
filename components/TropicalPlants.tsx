import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import PalmTree from './PalmTree';

export const TROPICAL_PLANT_IDS = ['tree_banana', 'tree_monstera', 'tree_plumeria', 'tree_bird_paradise', 'tree_traveler', 'tree_twin_palm', 'tree_hibiscus'];

/** A broad, slightly drooping paddle leaf (banana, traveller's palm, bird of paradise). */
function PaddleLeaf({ length, width, color, droop = 0.4 }: { length: number; width: number; color: string; droop?: number }) {
  return <group>
    <mesh position={[0, length * 0.25, 0]}><cylinderGeometry args={[0.02, 0.03, length * 0.5, 6]} /><meshStandardMaterial color="#6f9a45" /></mesh>
    <group position={[0, length * 0.5, 0]} rotation={[droop, 0, 0]}>
      <mesh position={[0, length * 0.3, 0]} scale={[width, length * 0.32, 0.02]}><sphereGeometry args={[1, 14, 8]} /><meshStandardMaterial color={color} side={THREE.DoubleSide} roughness={0.75} /></mesh>
      <mesh position={[0, length * 0.3, 0.012]}><boxGeometry args={[0.015, length * 0.6, 0.005]} /><meshStandardMaterial color="#c8d98a" /></mesh>
    </group>
  </group>;
}

function useSway(speed = 0.8, amount = 0.04) {
  const ref = useRef<THREE.Group>(null);
  const phase = useMemo(() => Math.random() * 6, []);
  useFrame(({ clock }) => { if (ref.current) ref.current.rotation.z = Math.sin(clock.elapsedTime * speed + phase) * amount; });
  return ref;
}

function Banana() {
  const sway = useSway();
  return <group>
    <mesh position={[0, 0.9, 0]} castShadow><cylinderGeometry args={[0.12, 0.17, 1.8, 10]} /><meshStandardMaterial color="#9bb06a" roughness={0.9} /></mesh>
    <group ref={sway} position={[0, 1.7, 0]}>
      {Array.from({ length: 7 }, (_, i) => <group key={i} rotation={[0, (i / 7) * Math.PI * 2, 0]}>
        <group rotation={[0.55 + (i % 2) * 0.2, 0, 0]}><PaddleLeaf length={1.6} width={0.28} color={i % 2 ? '#5fae4f' : '#4f9a45'} droop={0.5} /></group>
      </group>)}
      {/* Banana bunch and purple flower bud */}
      <group position={[0.15, -0.2, 0.1]}>
        {Array.from({ length: 10 }, (_, i) => <mesh key={i} position={[Math.cos(i * 1.3) * 0.09, -i * 0.035, Math.sin(i * 1.3) * 0.09]} rotation={[0.3, i * 1.3, 0.9]}><capsuleGeometry args={[0.025, 0.12, 4, 8]} /><meshStandardMaterial color={i < 5 ? '#c9d94a' : '#f2d64b'} /></mesh>)}
        <mesh position={[0, -0.45, 0]} scale={[1, 1.6, 1]}><sphereGeometry args={[0.07, 10, 8]} /><meshStandardMaterial color="#7a2f5a" /></mesh>
      </group>
    </group>
  </group>;
}

function Monstera() {
  const leaves = useMemo(() => Array.from({ length: 9 }, (_, i) => ({ yaw: i * 0.7, tilt: 0.5 + (i % 3) * 0.25, len: 0.7 + (i % 3) * 0.18 })), []);
  return <group>
    {leaves.map((l, i) => <group key={i} rotation={[0, l.yaw, 0]}>
      <group rotation={[l.tilt, 0, 0]}>
        <mesh position={[0, l.len * 0.5, 0]}><cylinderGeometry args={[0.012, 0.018, l.len, 5]} /><meshStandardMaterial color="#3f7a3a" /></mesh>
        <group position={[0, l.len, 0]} rotation={[0.9, 0, 0]}>
          {/* Heart-shaped split leaf: two lobes with cut-out slits */}
          {[-1, 1].map(s => <mesh key={s} position={[s * 0.1, 0.12, 0]} scale={[0.15, 0.2, 0.015]}><sphereGeometry args={[1, 12, 8]} /><meshStandardMaterial color={i % 2 ? '#2f7d3c' : '#3a8c45'} side={THREE.DoubleSide} /></mesh>)}
          {[0.05, 0.14, 0.23].map(y => [-1, 1].map(s => <mesh key={`${y}${s}`} position={[s * 0.17, y, 0.012]} rotation={[0, 0, s * 0.5]}><boxGeometry args={[0.09, 0.012, 0.004]} /><meshBasicMaterial color="#c9a86a" /></mesh>))}
        </group>
      </group>
    </group>)}
  </group>;
}

function Plumeria() {
  const sway = useSway(0.6, 0.02);
  const branches = [[-0.4, 0.5], [0.45, -0.4], [0.1, 0.9], [-0.2, -0.8]];
  return <group>
    <mesh position={[0, 0.6, 0]} castShadow><cylinderGeometry args={[0.1, 0.14, 1.2, 8]} /><meshStandardMaterial color="#8a7a6a" /></mesh>
    <group ref={sway} position={[0, 1.15, 0]}>
      {branches.map(([x, z], i) => <group key={i}>
        <mesh position={[x / 2, 0.3, z / 2]} rotation={[z * 0.5, 0, -x * 0.6]}><cylinderGeometry args={[0.05, 0.07, 0.75, 7]} /><meshStandardMaterial color="#8a7a6a" /></mesh>
        <group position={[x, 0.65, z]}>
          {Array.from({ length: 6 }, (_, j) => <mesh key={j} rotation={[0, j * 1.05, 0.9]} position={[Math.cos(j * 1.05) * 0.14, 0, Math.sin(j * 1.05) * 0.14]} scale={[0.07, 0.24, 0.02]}><sphereGeometry args={[1, 8, 6]} /><meshStandardMaterial color="#4c8f3f" side={THREE.DoubleSide} /></mesh>)}
          {Array.from({ length: 4 }, (_, j) => <group key={`f${j}`} position={[Math.cos(j * 1.6) * 0.07, 0.07, Math.sin(j * 1.6) * 0.07]}>
            {Array.from({ length: 5 }, (_, k) => <mesh key={k} position={[Math.cos(k * 1.257) * 0.03, 0, Math.sin(k * 1.257) * 0.03]} rotation={[0, -k * 1.257, 0]} scale={[0.035, 0.008, 0.02]}><sphereGeometry args={[1, 8, 6]} /><meshStandardMaterial color="#fffaf0" /></mesh>)}
            <mesh position={[0, 0.006, 0]}><sphereGeometry args={[0.012, 6, 4]} /><meshStandardMaterial color="#ffd54a" /></mesh>
          </group>)}
        </group>
      </group>)}
    </group>
  </group>;
}

function BirdOfParadise() {
  const flowers = [[0.12, 0.95, 0.4], [-0.15, 0.85, 2.4], [0.02, 1.05, 4.3]];
  return <group>
    {Array.from({ length: 7 }, (_, i) => <group key={i} rotation={[0, i * 0.9, 0]}><group rotation={[0.25 + (i % 3) * 0.12, 0, 0]}><PaddleLeaf length={0.9} width={0.13} color={i % 2 ? '#2f7d4c' : '#3d8f58'} droop={0.2} /></group></group>)}
    {flowers.map(([x, y, yaw], i) => <group key={i} position={[x, 0, 0]} rotation={[0, yaw, 0]}>
      <mesh position={[0, y / 2, 0]}><cylinderGeometry args={[0.012, 0.015, y, 5]} /><meshStandardMaterial color="#5f8a4a" /></mesh>
      <group position={[0, y, 0]} rotation={[0, 0, Math.PI / 2.3]}>
        <mesh scale={[0.03, 0.17, 0.03]} position={[0, 0.1, 0]}><sphereGeometry args={[1, 8, 6]} /><meshStandardMaterial color="#4a6b8a" /></mesh>
        {[-0.3, 0, 0.3].map(r => <mesh key={r} position={[0.06, 0.12, 0]} rotation={[r, 0, -0.9]} scale={[0.02, 0.11, 0.012]}><sphereGeometry args={[1, 6, 6]} /><meshStandardMaterial color="#ff8a1f" /></mesh>)}
        <mesh position={[0.05, 0.15, 0]} rotation={[0, 0, -0.6]} scale={[0.012, 0.08, 0.012]}><sphereGeometry args={[1, 6, 6]} /><meshStandardMaterial color="#3a54c9" /></mesh>
      </group>
    </group>)}
  </group>;
}

/** Traveller's palm: a flat fan of paddle leaves on a short trunk. */
function Traveler() {
  const sway = useSway(0.5, 0.025);
  return <group>
    <mesh position={[0, 0.6, 0]} castShadow><cylinderGeometry args={[0.13, 0.17, 1.2, 10]} /><meshStandardMaterial color="#9a8a72" /></mesh>
    <group ref={sway} position={[0, 1.15, 0]}>
      {Array.from({ length: 11 }, (_, i) => {
        const a = -1.25 + (i / 10) * 2.5;
        return <group key={i} rotation={[0, 0, a]}><PaddleLeaf length={1.7} width={0.17} color={i % 2 ? '#4f9a45' : '#5fae4f'} droop={0.08} /></group>;
      })}
    </group>
  </group>;
}

function Hibiscus() {
  const blooms = useMemo(() => Array.from({ length: 9 }, (_, i) => {
    const a = i * 2.4, e = (i % 3) * 0.35 - 0.2;
    return [Math.cos(a) * Math.cos(e) * 0.74, 0.75 + Math.sin(e) * 0.58, Math.sin(a) * Math.cos(e) * 0.74] as [number, number, number];
  }), []);
  return <group>
    <mesh position={[0, 0.3, 0]}><cylinderGeometry args={[0.04, 0.06, 0.6, 6]} /><meshStandardMaterial color="#6b4c33" /></mesh>
    {/* Bushy crown: darker core under many small leaf puffs, lighter toward the top */}
    <mesh position={[0, 0.75, 0]} scale={[0.9, 0.76, 0.9]} castShadow><sphereGeometry args={[0.6, 16, 12]} /><meshStandardMaterial color="#4fae52" /></mesh>
    {Array.from({ length: 24 }, (_, i) => {
      const y = 1 - (i / 23) * 1.7, rad = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.39996;
      return <mesh key={`l${i}`} position={[Math.cos(a) * rad * 0.58, 0.75 + y * 0.5, Math.sin(a) * rad * 0.58]}><sphereGeometry args={[0.15 + ((i * 13) % 7) / 90, 10, 8]} /><meshStandardMaterial color={y > 0.3 ? '#9ade88' : y > -0.3 ? '#78cf6c' : '#5cbf5c'} roughness={0.8} /></mesh>;
    })}
    {blooms.map((p, i) => <group key={i} position={p}>
      {Array.from({ length: 5 }, (_, k) => <mesh key={k} position={[Math.cos(k * 1.257) * 0.045, 0, Math.sin(k * 1.257) * 0.045]} scale={[0.055, 0.012, 0.04]}><sphereGeometry args={[1, 8, 6]} /><meshStandardMaterial color={i % 2 ? '#ff4f6d' : '#ff7a3d'} /></mesh>)}
      <mesh position={[0, 0.03, 0]}><cylinderGeometry args={[0.006, 0.006, 0.07, 4]} /><meshStandardMaterial color="#ffe27a" /></mesh>
    </group>)}
  </group>;
}

export function TropicalPlant({ kind }: { kind: string }) {
  switch (kind) {
    case 'tree_banana': return <Banana />;
    case 'tree_monstera': return <Monstera />;
    case 'tree_plumeria': return <Plumeria />;
    case 'tree_bird_paradise': return <BirdOfParadise />;
    case 'tree_traveler': return <Traveler />;
    case 'tree_hibiscus': return <Hibiscus />;
    case 'tree_twin_palm': return <group>
      <group position={[-0.3, 0, 0]} rotation={[0, 0, 0]}><PalmTree height={3.3} lean={0.45} seed={1} /></group>
      <group position={[0.3, 0, 0]} rotation={[0, Math.PI, 0]}><PalmTree height={2.6} lean={0.4} seed={2} /></group>
    </group>;
    default: return null;
  }
}
