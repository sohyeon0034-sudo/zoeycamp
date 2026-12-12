import React, { useMemo, useRef } from 'react';
import { gust, flutter } from '../services/wind';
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


/** Smooth curved leaf blade: tapered at both ends, folded slightly along the midrib, arching by `bend`. */
function useBlade(length: number, width: number, bend: number, fold = 0.25, tipSharp = 0.8) {
  return useMemo(() => {
    const L = 14, W = 4, pos: number[] = [], idx: number[] = [];
    for (let i = 0; i <= L; i++) {
      const t = i / L, w = Math.pow(Math.sin(Math.PI * Math.min(1, t * 0.95 + 0.03)), tipSharp) * width;
      const a = bend * t, y = Math.sin(a) / (bend || 1) * length, z = (1 - Math.cos(a)) / (bend || 1) * length;
      for (let j = 0; j <= W; j++) {
        const u = j / W * 2 - 1;
        pos.push(u * w, (bend ? y : t * length) - Math.abs(u) * w * 0, (bend ? z : 0) - Math.abs(u) * w * fold);
      }
    }
    for (let i = 0; i < L; i++) for (let j = 0; j < W; j++) { const a = i * (W + 1) + j, b = a + W + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    return g;
  }, [length, width, bend, fold, tipSharp]);
}
function Blade({ length, width, bend, color, fold, tipSharp }: { length: number; width: number; bend: number; color: string; fold?: number; tipSharp?: number }) {
  const g = useBlade(length, width, bend, fold, tipSharp);
  return <mesh geometry={g} castShadow><meshStandardMaterial color={color} side={THREE.DoubleSide} roughness={0.65} /></mesh>;
}

function useSway(speed = 0.8, amount = 0.04) {
  const ref = useRef<THREE.Group>(null);
  const phase = useMemo(() => Math.random() * 6, []);
  useFrame(({ clock }) => { if (!ref.current) return; const t = clock.elapsedTime; ref.current.rotation.z = Math.sin(t * speed + phase) * amount - gust(t + phase * 0.2) * 0.12 + flutter(t, phase) * 0.04; });
  return ref;
}

function Banana() {
  const sway = useSway(0.7, 0.03);
  return <group>
    {/* Soft layered trunk */}
    <mesh position={[0, 0.85, 0]} castShadow><cylinderGeometry args={[0.13, 0.19, 1.7, 16]} /><meshStandardMaterial color="#a9bf72" roughness={0.85} /></mesh>
    {[0.35, 0.8, 1.25].map(y => <mesh key={y} position={[0, y, 0]}><cylinderGeometry args={[0.15 - y * 0.02, 0.18 - y * 0.02, 0.12, 16]} /><meshStandardMaterial color="#93ad60" roughness={0.9} /></mesh>)}
    <group ref={sway} position={[0, 1.65, 0]}>
      {Array.from({ length: 7 }, (_, i) => <group key={i} rotation={[0, (i / 7) * Math.PI * 2 + (i % 2) * 0.3, 0]}>
        <group rotation={[-0.35 - (i % 3) * 0.12, 0, 0]}><Blade length={1.55 - (i % 3) * 0.12} width={0.3} bend={1.9} fold={0.18} tipSharp={0.55} color={i % 2 ? '#7cc95e' : '#5fb350'} /></group>
      </group>)}
      {/* Upright new leaf rolled in the middle */}
      <mesh position={[0, 0.25, 0]}><coneGeometry args={[0.06, 0.6, 10]} /><meshStandardMaterial color="#9ad67a" /></mesh>
      {/* Bunch of curved bananas and the purple bud */}
      <group position={[0.16, -0.15, 0.06]}>
        <mesh position={[0, -0.05, 0]}><cylinderGeometry args={[0.02, 0.02, 0.4, 8]} /><meshStandardMaterial color="#7d9a4e" /></mesh>
        {[0, 1, 2].map(r => Array.from({ length: 5 }, (_, i) => { const a = i * 1.257 + r * 0.6; return <group key={`${r}${i}`} position={[Math.cos(a) * 0.05, 0.05 - r * 0.1, Math.sin(a) * 0.05]} rotation={[0, -a, 0]}>
          <mesh position={[0.06, 0.03, 0]} rotation={[0, 0, -0.5]}><torusGeometry args={[0.09, 0.024, 8, 12, 1.1]} /><meshStandardMaterial color={r === 0 ? '#ffe066' : r === 1 ? '#f2e35a' : '#cfe063'} roughness={0.5} /></mesh>
        </group>; }))}
        <mesh position={[0, -0.4, 0]} scale={[1, 1.5, 1]}><sphereGeometry args={[0.065, 16, 12]} /><meshStandardMaterial color="#9b3d6e" roughness={0.5} /></mesh>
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

function PlumeriaFlower({ color = '#fffaf2', heart = '#ffd54a' }: { color?: string; heart?: string }) {
  return <group>
    {Array.from({ length: 5 }, (_, k) => <group key={k} rotation={[0, k * 1.2566, 0]}>
      <mesh position={[0.045, 0.01, 0.012]} rotation={[0.35, 0, 0.18]} scale={[0.05, 0.012, 0.03]}><sphereGeometry args={[1, 14, 10]} /><meshStandardMaterial color={color} roughness={0.5} /></mesh>
      <mesh position={[0.02, 0.016, 0.004]} rotation={[0.35, 0, 0.18]} scale={[0.022, 0.008, 0.016]}><sphereGeometry args={[1, 10, 8]} /><meshStandardMaterial color={heart} roughness={0.5} /></mesh>
    </group>)}
  </group>;
}

/** Frangipani: smooth grey candelabra branches, a rosette of long leaves on each tip, and creamy five-petal flowers. */
function Plumeria() {
  const sway = useSway(0.6, 0.02);
  const tips: [number, number, number][] = [[-0.42, 0.55, 0.3], [0.45, 0.6, -0.25], [0.12, 0.8, 0.45], [-0.15, 0.7, -0.45], [0.05, 0.95, 0]];
  return <group>
    <mesh position={[0, 0.55, 0]} castShadow><cylinderGeometry args={[0.09, 0.13, 1.1, 14]} /><meshStandardMaterial color="#a39484" roughness={0.8} /></mesh>
    <group ref={sway} position={[0, 1.05, 0]}>
      {tips.map(([x, y, z], i) => {
        const len = Math.hypot(x, y, z), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(x, y, z).normalize());
        return <group key={i}>
          <mesh position={[x / 2, y / 2, z / 2]} quaternion={q}><cylinderGeometry args={[0.045, 0.065, len, 12]} /><meshStandardMaterial color="#a39484" roughness={0.8} /></mesh>
          <mesh position={[x, y, z]}><sphereGeometry args={[0.048, 12, 10]} /><meshStandardMaterial color="#a39484" roughness={0.8} /></mesh>
          <group position={[x, y + 0.02, z]}>
            {Array.from({ length: 7 }, (_, j) => <group key={j} rotation={[0, j * 0.9 + i, 0]}><group rotation={[0.85, 0, 0]}><Blade length={0.45} width={0.085} bend={0.7} fold={0.25} color={j % 2 ? '#4f9e48' : '#5fb357'} /></group></group>)}
            {Array.from({ length: 4 }, (_, j) => <group key={`f${j}`} scale={1.7} position={[Math.cos(j * 1.57 + i) * 0.08, 0.06 + (j % 2) * 0.04, Math.sin(j * 1.57 + i) * 0.08]} rotation={[Math.sin(j) * 0.4, 0, Math.cos(j) * 0.4]}>
              <PlumeriaFlower color={i % 2 ? '#fffaf2' : '#ffe1ea'} heart={i % 2 ? '#ffd54a' : '#ffc84a'} />
            </group>)}
          </group>
        </group>;
      })}
    </group>
  </group>;
}

/** Bird of paradise: upright paddle leaves on long stalks, and a few "bird" flowers with an orange crest and blue tongue. */
function BirdOfParadise() {
  const leaves = useMemo(() => Array.from({ length: 7 }, (_, i) => ({ yaw: i * 0.9, tilt: -0.12 - (i % 3) * 0.12, stalk: 0.45 + (i % 3) * 0.12 })), []);
  const flowers: [number, number, number][] = [[0.1, 0.95, 0.4], [-0.12, 0.85, 2.5], [0.03, 1.05, 4.4]];
  return <group>
    {leaves.map((l, i) => <group key={i} rotation={[0, l.yaw, 0]}><group rotation={[l.tilt, 0, 0]}>
      <mesh position={[0, l.stalk / 2, 0]}><cylinderGeometry args={[0.014, 0.02, l.stalk, 8]} /><meshStandardMaterial color="#4f8a4a" /></mesh>
      <group position={[0, l.stalk, 0]}><Blade length={0.6} width={0.13} bend={-0.35} fold={0.12} tipSharp={0.6} color={i % 2 ? '#3f8f5a' : '#4ea366'} /></group>
    </group></group>)}
    {flowers.map(([x, y, yaw], i) => <group key={i} position={[x, 0, 0]} rotation={[0, yaw, 0]}>
      <mesh position={[0, y / 2, 0]}><cylinderGeometry args={[0.012, 0.016, y, 8]} /><meshStandardMaterial color="#5f8a4a" /></mesh>
      <group position={[0, y, 0]}>
        {/* Beak-like bract, lying sideways */}
        <mesh position={[0.08, 0.01, 0]} rotation={[0, 0, -Math.PI / 2 + 0.15]} scale={[1, 1, 0.6]}><coneGeometry args={[0.035, 0.22, 14]} /><meshStandardMaterial color="#4d7a6a" roughness={0.5} /></mesh>
        <mesh position={[0.08, 0.02, 0]} rotation={[0, 0, -Math.PI / 2 + 0.15]} scale={[0.9, 1, 0.5]}><coneGeometry args={[0.034, 0.2, 14]} /><meshStandardMaterial color="#c4526a" roughness={0.5} /></mesh>
        {/* Orange crest fanning up and back */}
        {[-0.35, -0.12, 0.1, 0.32].map((r, k) => <group key={k} position={[0.03, 0.04, (k - 1.5) * 0.012]} rotation={[r * 0.6, 0, 0.35 + r]}>
          <mesh position={[0, 0.07, 0]} scale={[0.018, 0.075, 0.01]}><sphereGeometry args={[1, 12, 8]} /><meshStandardMaterial color={k % 2 ? '#ff9a2e' : '#ffb347'} roughness={0.45} /></mesh>
        </group>)}
        <mesh position={[0.07, 0.07, 0]} rotation={[0, 0, 0.9]} scale={[0.012, 0.06, 0.01]}><sphereGeometry args={[1, 10, 8]} /><meshStandardMaterial color="#4b62d6" roughness={0.4} /></mesh>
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

/** Smooth clay hibiscus bush: one soft dome with a lighter top, and a few big tidy flowers on its surface. */
function Hibiscus() {
  const blooms = useMemo(() => {
    const up = new THREE.Vector3(0, 1, 0);
    return Array.from({ length: 6 }, (_, i) => {
      const a = i * 2.4 + 0.4, e = [0.25, 0.75, 0.45][i % 3];
      const n = new THREE.Vector3(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e));
      const pos: [number, number, number] = [n.x * 0.62, 0.62 + n.y * 0.5, n.z * 0.62];
      const q = new THREE.Quaternion().setFromUnitVectors(up, n.normalize());
      return { pos, q, color: i % 3 === 1 ? '#ff8fa8' : '#ff5a72' };
    });
  }, []);
  return <group>
    <mesh position={[0, 0.15, 0]}><cylinderGeometry args={[0.05, 0.07, 0.3, 10]} /><meshStandardMaterial color="#8a6544" /></mesh>
    <mesh position={[0, 0.62, 0]} scale={[1, 0.8, 1]} castShadow><sphereGeometry args={[0.62, 32, 24]} /><meshStandardMaterial color="#6cc35e" roughness={0.6} /></mesh>
    {blooms.map((b, i) => <group key={i} position={b.pos} quaternion={b.q}>
      {Array.from({ length: 5 }, (_, k) => <mesh key={k} position={[Math.cos(k * 1.2566) * 0.065, 0.015, Math.sin(k * 1.2566) * 0.065]} rotation={[0, -k * 1.2566, 0.25]} scale={[0.085, 0.022, 0.065]}><sphereGeometry args={[1, 16, 10]} /><meshStandardMaterial color={b.color} roughness={0.45} /></mesh>)}
      <mesh position={[0, 0.03, 0]}><sphereGeometry args={[0.03, 12, 10]} /><meshStandardMaterial color="#c8324a" /></mesh>
      <mesh position={[0, 0.07, 0]}><cylinderGeometry args={[0.007, 0.007, 0.08, 6]} /><meshStandardMaterial color="#ffe27a" /></mesh>
      <mesh position={[0, 0.112, 0]}><sphereGeometry args={[0.016, 10, 8]} /><meshStandardMaterial color="#ffe27a" /></mesh>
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
