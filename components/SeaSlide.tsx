import React, { useMemo } from 'react';
import * as THREE from 'three';

/**
 * Sea slide in its own frame: tower at the origin, ladder on the -z side, and a curving
 * half-pipe chute that runs along +z (toward the sea) and ends just under the water.
 */
export const SLIDE_TOP = 1.75;
const P0 = new THREE.Vector3(0, SLIDE_TOP, 0.45);
const P1 = new THREE.Vector3(0.7, 0.3, 1.9);
const P2 = new THREE.Vector3(0, -0.42, 4.5);
const curve = new THREE.QuadraticBezierCurve3(P0, P1, P2);

/** Point and direction along the chute, u in 0..1 (local frame). */
export const slidePoint = (u: number) => ({ pos: curve.getPoint(u), dir: curve.getTangent(u) });

function chuteGeometry() {
  const N = 40, K = 12, r = 0.3;
  const pos: number[] = [];
  const idx: number[] = [];
  const up = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const c = curve.getPoint(u);
    const f = curve.getTangent(u);
    const right = new THREE.Vector3().crossVectors(f, up).normalize();
    const n = new THREE.Vector3().crossVectors(right, f).normalize();
    for (let k = 0; k <= K; k++) {
      const a = (k / K) * Math.PI;
      // U-shaped cross-section opening upward, sides a bit taller than the radius.
      const p = c.clone().addScaledVector(right, Math.cos(a) * r).addScaledVector(n, -Math.sin(a) * r * 0.75 + 0.18);
      pos.push(p.x, p.y, p.z);
    }
  }
  for (let i = 0; i < N; i++) for (let k = 0; k < K; k++) {
    const a = i * (K + 1) + k, b = a + K + 1;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

const WOOD = '#f4ede0';
const POST = '#e9dcc4';

export default function SeaSlide() {
  const chute = useMemo(chuteGeometry, []);
  const supports = useMemo(() => [0.3, 0.55].map(u => curve.getPoint(u)), []);
  return <group>
    {/* Tower: four posts, deck, railings, striped canopy */}
    {[[-0.45, -0.45], [0.45, -0.45], [-0.45, 0.45], [0.45, 0.45]].map(([x, z], i) =>
      <mesh key={i} position={[x, (SLIDE_TOP + 1.1) / 2 - 0.05, z]} castShadow><boxGeometry args={[0.1, SLIDE_TOP + 1.1, 0.1]} /><meshStandardMaterial color={POST} roughness={0.8} /></mesh>)}
    <mesh position={[0, SLIDE_TOP - 0.05, 0]} castShadow receiveShadow><boxGeometry args={[1.0, 0.08, 1.0]} /><meshStandardMaterial color={WOOD} roughness={0.85} /></mesh>
    {[-0.47, 0.47].map(x => <mesh key={x} position={[x, SLIDE_TOP + 0.3, 0]}><boxGeometry args={[0.05, 0.05, 0.95]} /><meshStandardMaterial color="#5ec8d8" /></mesh>)}
    <group position={[0, SLIDE_TOP + 1.08, 0]}>
      <mesh castShadow><coneGeometry args={[0.85, 0.45, 8]} /><meshStandardMaterial color="#ff8a7a" roughness={0.7} /></mesh>
      <mesh position={[0, -0.12, 0]}><cylinderGeometry args={[0.72, 0.8, 0.08, 8]} /><meshStandardMaterial color="#ffffff" /></mesh>
      <mesh position={[0, 0.28, 0]}><sphereGeometry args={[0.06, 10, 8]} /><meshStandardMaterial color="#ffd86b" /></mesh>
    </group>
    {/* Ladder on the back */}
    <group position={[0, 0, -0.62]} rotation={[-0.1, 0, 0]}>
      {[-0.22, 0.22].map(x => <mesh key={x} position={[x, SLIDE_TOP / 2, 0]}><boxGeometry args={[0.05, SLIDE_TOP + 0.1, 0.05]} /><meshStandardMaterial color="#5ec8d8" /></mesh>)}
      {Array.from({ length: 6 }, (_, i) => <mesh key={i} position={[0, 0.2 + i * 0.27, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.025, 0.025, 0.44, 8]} /><meshStandardMaterial color="#ffffff" /></mesh>)}
    </group>
    {/* Chute */}
    <mesh geometry={chute} castShadow receiveShadow><meshStandardMaterial color="#3fc1d9" roughness={0.35} metalness={0.05} side={THREE.DoubleSide} /></mesh>
    {supports.map((p, i) => <mesh key={i} position={[p.x, (p.y + 0.0) / 2 - 0.3, p.z]}><cylinderGeometry args={[0.05, 0.06, p.y + 0.6, 8]} /><meshStandardMaterial color={POST} /></mesh>)}
    {/* Little splash foam where the chute meets the water */}
    <mesh position={[P2.x, -0.46, P2.z + 0.35]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.25, 0.55, 24]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.55} /></mesh>
  </group>;
}
