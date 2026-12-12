import React from 'react';
import * as THREE from 'three';
import { Text } from '@react-three/drei';

/** Bottled fruit sodas (Mexican-market style glass bottles, no brand). */
export const SODAS = [
  { id: 'mango', name: '망고 소다', icon: '🥭', color: '#ffb52e' },
  { id: 'tamarind', name: '타마린드 소다', icon: '🟤', color: '#9a5a2c' },
  { id: 'lime', name: '라임 소다', icon: '🍈', color: '#9fdc4a' },
  { id: 'pineapple', name: '파인애플 소다', icon: '🍍', color: '#ffe066' },
  { id: 'guava', name: '구아바 소다', icon: '🩷', color: '#ff8fa8' },
  { id: 'watermelon', name: '수박 소다', icon: '🍉', color: '#ff5468' },
  { id: 'grapefruit', name: '자몽 소다', icon: '🍊', color: '#ff9a7a' },
  { id: 'mandarin', name: '귤 소다', icon: '🍊', color: '#ff8a1e' },
];
export const sodaColor = (id?: string) => SODAS.find(s => s.id === id)?.color ?? '#ffb52e';

/** A tall ribbed glass soda bottle (≈0.3 tall, base at y 0). */
export function SodaBottle({ color, scale = 1 }: { color: string; scale?: number }) {
  return <group scale={scale}>
    <mesh position={[0, 0.09, 0]}><cylinderGeometry args={[0.04, 0.042, 0.18, 16]} /><meshStandardMaterial color={color} transparent opacity={0.82} roughness={0.08} /></mesh>
    {[0.03, 0.06, 0.12, 0.15].map(y => <mesh key={y} position={[0, y, 0]}><torusGeometry args={[0.042, 0.004, 6, 18]} /><meshStandardMaterial color={color} transparent opacity={0.9} roughness={0.1} /></mesh>)}
    {/* Painted wrap label band */}
    <mesh position={[0, 0.095, 0]}><cylinderGeometry args={[0.0425, 0.0425, 0.035, 16, 1, true]} /><meshStandardMaterial color="#fffaf0" side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, 0.2, 0]}><cylinderGeometry args={[0.016, 0.04, 0.05, 14]} /><meshStandardMaterial color={color} transparent opacity={0.85} roughness={0.08} /></mesh>
    <mesh position={[0, 0.255, 0]}><cylinderGeometry args={[0.015, 0.016, 0.06, 12]} /><meshStandardMaterial color={color} transparent opacity={0.85} roughness={0.08} /></mesh>
    <mesh position={[0, 0.29, 0]}><cylinderGeometry args={[0.019, 0.019, 0.014, 12]} /><meshStandardMaterial color="#d8d8dc" metalness={0.7} roughness={0.3} /></mesh>
  </group>;
}

/** Galvanised ice tub on a little wooden stand, full of bottles, with a hand-painted "SODA" sign. */
export default function SodaCooler({ active }: { active: boolean }) {
  return <group>
    {[[-0.32, -0.22], [0.32, -0.22], [-0.32, 0.22], [0.32, 0.22]].map(([x, z]) => <mesh key={`${x}${z}`} position={[x, 0.2, z]}><cylinderGeometry args={[0.03, 0.03, 0.4, 8]} /><meshStandardMaterial color="#a87c4f" /></mesh>)}
    <mesh position={[0, 0.4, 0]}><boxGeometry args={[0.76, 0.04, 0.56]} /><meshStandardMaterial color="#c99f68" /></mesh>
    {/* Oval metal tub */}
    <mesh position={[0, 0.55, 0]} scale={[1.35, 1, 1]}><cylinderGeometry args={[0.27, 0.23, 0.26, 28, 1, true]} /><meshStandardMaterial color="#b9c3c9" metalness={0.6} roughness={0.35} side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, 0.68, 0]} scale={[1.35, 1, 1]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.27, 0.012, 6, 28]} /><meshStandardMaterial color="#d7dee2" metalness={0.7} roughness={0.25} /></mesh>
    {[-1, 1].map(s => <mesh key={s} position={[s * 0.38, 0.62, 0]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.05, 0.01, 6, 12, Math.PI]} /><meshStandardMaterial color="#d7dee2" metalness={0.7} /></mesh>)}
    {/* Crushed ice */}
    <mesh position={[0, 0.64, 0]} scale={[1.33, 1, 1]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.26, 24]} /><meshStandardMaterial color="#eaf8ff" roughness={0.2} /></mesh>
    {Array.from({ length: 14 }, (_, i) => <mesh key={i} position={[Math.cos(i * 2.3) * 0.25 * (0.4 + (i % 3) * 0.25), 0.65, Math.sin(i * 2.3) * 0.17 * (0.4 + (i % 3) * 0.25)]} rotation={[i, i * 2, 0]}><boxGeometry args={[0.04, 0.03, 0.04]} /><meshStandardMaterial color="#f4fcff" transparent opacity={0.85} roughness={0.1} /></mesh>)}
    {/* Bottles poking out of the ice at little angles (one fewer while someone is drinking) */}
    {SODAS.slice(0, active ? 7 : 8).map((s, i) => { const a = i / 8 * Math.PI * 2; return <group key={s.id} position={[Math.cos(a) * 0.22, 0.52, Math.sin(a) * 0.13]} rotation={[Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25]}><SodaBottle color={s.color} /></group>; })}
    {/* Sign */}
    <group position={[0, 0.98, -0.26]}>
      {[-0.22, 0.22].map(x => <mesh key={x} position={[x, -0.2, 0]}><cylinderGeometry args={[0.012, 0.012, 0.42, 6]} /><meshStandardMaterial color="#8a6544" /></mesh>)}
      <mesh><boxGeometry args={[0.56, 0.16, 0.02]} /><meshStandardMaterial color="#ff7f6b" /></mesh>
      <Text position={[0, 0, 0.012]} fontSize={0.09} color="#fff6e6" anchorX="center" anchorY="middle">SODA</Text>
      {['#ffe066', '#9fdc4a', '#ff8fa8', '#7cc6f2'].map((c, i) => <mesh key={c} position={[-0.24 + i * 0.16, -0.095, 0.011]}><circleGeometry args={[0.018, 10]} /><meshStandardMaterial color={c} /></mesh>)}
    </group>
  </group>;
}
