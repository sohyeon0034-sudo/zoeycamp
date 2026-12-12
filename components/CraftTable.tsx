import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';

/**
 * Handicraft table (chair on the -z side, like the nomad desk): a little sewing machine,
 * fabric stack, tomato pincushion, yarn basket with knitting needles, and a bunting garland.
 * When someone is crafting, the matching tool comes alive (needle bobs, yarn ball rolls).
 */
export default function CraftTable({ active, kind }: { active: boolean; kind?: string }) {
  const needle = useRef<THREE.Mesh>(null);
  const yarn = useRef<THREE.Mesh>(null);
  const thread = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (needle.current) needle.current.position.y = 0.93 + (active && kind === 'machine' ? Math.abs(Math.sin(t * 18)) * -0.025 : 0);
    if (yarn.current) yarn.current.rotation.x = active && kind === 'knit' ? t * 2 : 0;
    if (thread.current) thread.current.visible = active && kind === 'hand';
  });
  return <group>
    {/* Table: rounded oak top, a mint drawer with a brass knob, tapered cream legs, and a woven rug underneath */}
    <mesh position={[0, 0.012, -0.15]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.25, 0.85, 1]}><circleGeometry args={[0.9, 32]} /><meshStandardMaterial color="#f3d9c9" roughness={1} /></mesh>
    <mesh position={[0, 0.013, -0.15]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.25, 0.85, 1]}><ringGeometry args={[0.72, 0.78, 32]} /><meshStandardMaterial color="#ffffff" roughness={1} /></mesh>
    <RoundedBox args={[1.34, 0.06, 0.7]} radius={0.025} smoothness={3} position={[0, 0.66, 0]} castShadow receiveShadow><meshStandardMaterial color="#e9cf9f" roughness={0.75} /></RoundedBox>
    <RoundedBox args={[0.5, 0.1, 0.5]} radius={0.02} smoothness={2} position={[0.3, 0.58, 0]}><meshStandardMaterial color="#a9dccb" roughness={0.6} /></RoundedBox>
    <mesh position={[0.3, 0.58, -0.255]}><sphereGeometry args={[0.018, 10, 8]} /><meshStandardMaterial color="#d9b25a" metalness={0.7} roughness={0.3} /></mesh>
    {[[-0.58, -0.27], [0.58, -0.27], [-0.58, 0.27], [0.58, 0.27]].map(([x, z]) => <mesh key={`${x}${z}`} position={[x, 0.32, z]} rotation={[z > 0 ? 0.05 : -0.05, 0, x > 0 ? -0.05 : 0.05]}><cylinderGeometry args={[0.035, 0.022, 0.64, 10]} /><meshStandardMaterial color="#fbf1df" roughness={0.6} /></mesh>)}
    {/* Cutting mat */}
    <mesh position={[0, 0.687, -0.06]}><boxGeometry args={[0.5, 0.004, 0.32]} /><meshStandardMaterial color="#5fae8f" /></mesh>

    {/* Sewing machine (right side) */}
    <group position={[0.38, 0.685, 0.05]}>
      <mesh position={[0, 0.04, 0]}><boxGeometry args={[0.36, 0.08, 0.16]} /><meshStandardMaterial color="#fbf8f2" roughness={0.4} /></mesh>
      <mesh position={[0.13, 0.15, 0]}><boxGeometry args={[0.09, 0.16, 0.14]} /><meshStandardMaterial color="#fbf8f2" roughness={0.4} /></mesh>
      <mesh position={[0.0, 0.25, 0]}><boxGeometry args={[0.36, 0.07, 0.14]} /><meshStandardMaterial color="#8fd6c6" roughness={0.4} /></mesh>
      <mesh position={[0.19, 0.2, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.05, 0.05, 0.02, 16]} /><meshStandardMaterial color="#d8d8d8" metalness={0.6} roughness={0.3} /></mesh>
      <mesh position={[-0.05, 0.3, 0]}><cylinderGeometry args={[0.02, 0.02, 0.05, 10]} /><meshStandardMaterial color="#ff8a9a" /></mesh>
    </group>
    <mesh ref={needle} position={[0.24, 0.93, 0.05]}><cylinderGeometry args={[0.004, 0.004, 0.06, 4]} /><meshStandardMaterial color="#cfd3d6" metalness={0.8} /></mesh>
    {/* Fabric under the needle */}
    <mesh position={[0.25, 0.69, 0.05]} rotation={[0, 0.2, 0]}><boxGeometry args={[0.28, 0.006, 0.22]} /><meshStandardMaterial color="#ffd3dc" /></mesh>

    {/* Purple polka fabric roll with a sheet unrolled across the table (back left) */}
    <group position={[-0.36, 0.69, 0.17]}>
      <mesh position={[0.02, 0.003, -0.02]} rotation={[0, 0.1, 0]}><boxGeometry args={[0.34, 0.006, 0.22]} /><meshStandardMaterial color="#b49cf0" roughness={0.9} /></mesh>
      <mesh position={[-0.16, 0.045, 0]} rotation={[0.1, 0, 0]}><cylinderGeometry args={[0.045, 0.045, 0.28, 18]} /><meshStandardMaterial color="#a183e8" roughness={0.9} /></mesh>
      {[-0.1, 0.1].map(z => <mesh key={z} position={[-0.16, 0.045, z * 1.42]} rotation={[Math.PI / 2 + 0.1, 0, 0]}><cylinderGeometry args={[0.018, 0.018, 0.01, 12]} /><meshStandardMaterial color="#d9b77a" /></mesh>)}
      {[[-0.05, -0.06], [0.08, 0.04], [0.12, -0.08], [-0.02, 0.07]].map(([x, z], i) => <mesh key={i} position={[x, 0.007, z]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.018, 12]} /><meshStandardMaterial color="#c9b6f7" /></mesh>)}
    </group>
    {/* Green dome pincushion on a wooden base with colourful pins */}
    <group position={[-0.08, 0.69, 0.2]}>
      <mesh position={[0, 0.015, 0]}><cylinderGeometry args={[0.065, 0.07, 0.03, 20]} /><meshStandardMaterial color="#f0d7a8" /></mesh>
      <mesh position={[0, 0.03, 0]} scale={[1, 0.75, 1]}><sphereGeometry args={[0.062, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#2f8a6c" roughness={0.9} /></mesh>
      {['#ff6b8a', '#ffd84a', '#7cc7ff', '#b98cff', '#ff9a4a'].map((c, i) => { const a = i * 1.256; return <group key={c} position={[Math.cos(a) * 0.025, 0.06, Math.sin(a) * 0.025]} rotation={[Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35]}>
        <mesh position={[0, 0.03, 0]}><cylinderGeometry args={[0.002, 0.002, 0.06, 4]} /><meshStandardMaterial color="#dfe3e6" metalness={0.7} /></mesh>
        <mesh position={[0, 0.065, 0]}><boxGeometry args={[0.016, 0.016, 0.016]} /><meshStandardMaterial color={c} roughness={0.35} /></mesh>
      </group>; })}
    </group>
    {/* Wooden box of thread spools */}
    <group position={[0.06, 0.69, 0.2]} rotation={[0, -0.15, 0]}>
      <mesh position={[0, 0.008, 0]}><boxGeometry args={[0.2, 0.016, 0.13]} /><meshStandardMaterial color="#e7c48b" /></mesh>
      {[[-0.1, 0, 0.006, 0.13], [0.1, 0, 0.006, 0.13], [0, -0.062, 0.2, 0.006], [0, 0.062, 0.2, 0.006]].map(([x, z, w, d], i) => <mesh key={i} position={[x, 0.03, z]}><boxGeometry args={[w as number, 0.045, d as number]} /><meshStandardMaterial color="#e7c48b" /></mesh>)}
      {['#4fb3c8', '#e5568a', '#4a5fc4', '#f0a63c', '#8bc34a', '#9a6ad6'].map((c, i) => <group key={c} position={[-0.06 + (i % 3) * 0.06, 0.04, i < 3 ? -0.03 : 0.03]}>
        <mesh><cylinderGeometry args={[0.022, 0.022, 0.04, 14]} /><meshStandardMaterial color={c} roughness={0.7} /></mesh>
        {[-0.022, 0.022].map(y => <mesh key={y} position={[0, y, 0]}><cylinderGeometry args={[0.027, 0.027, 0.006, 6]} /><meshStandardMaterial color="#f3dcae" /></mesh>)}
      </group>)}
    </group>
    {/* Hand-stitching hoop with thread (visible while hand sewing) */}
    <group position={[-0.08, 0.692, -0.1]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.09, 0.008, 6, 24]} /><meshStandardMaterial color="#c99a64" /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.085, 20]} /><meshStandardMaterial color="#fffaf0" /></mesh>
      <group ref={thread}><mesh position={[0.02, 0.06, 0]} rotation={[0, 0, 0.4]}><cylinderGeometry args={[0.002, 0.002, 0.13, 4]} /><meshStandardMaterial color="#e5484d" /></mesh></group>
    </group>
    {/* Black dressmaking scissors */}
    <group position={[-0.2, 0.696, -0.02]} rotation={[0, 0.7, 0]}>
      {[-0.12, 0.12].map(a => <group key={a} rotation={[0, a, 0]}>
        <mesh position={[0.07, 0, 0]} rotation={[0, 0, -Math.PI / 2]} scale={[1, 1, 0.5]}><coneGeometry args={[0.012, 0.13, 8]} /><meshStandardMaterial color="#3a3a46" metalness={0.4} roughness={0.35} /></mesh>
      </group>)}
      {[-0.02, 0.02].map(z => <mesh key={z} position={[-0.045, 0, z]} rotation={[Math.PI / 2, 0, 0]} scale={[1.3, 1, 1]}><torusGeometry args={[0.016, 0.006, 8, 16]} /><meshStandardMaterial color="#2a2a33" roughness={0.4} /></mesh>)}
      <mesh position={[0, 0.006, 0]}><cylinderGeometry args={[0.006, 0.006, 0.01, 8]} /><meshStandardMaterial color="#c0c4c8" metalness={0.8} /></mesh>
    </group>
    {/* Bead tray with little compartments of colourful beads */}
    <group position={[-0.42, 0.69, -0.12]}>
      <mesh><boxGeometry args={[0.3, 0.02, 0.16]} /><meshStandardMaterial color="#ffffff" /></mesh>
      {['#ff9fb4', '#7fd3ff', '#ffd86b', '#b89cff', '#7fe0a8', '#ffffff'].map((c, i) => <group key={c} position={[-0.1 + (i % 3) * 0.1, 0.015, i < 3 ? -0.04 : 0.04]}>
        {[0, 1, 2, 3].map(k => <mesh key={k} position={[Math.cos(k * 1.7) * 0.02, 0, Math.sin(k * 1.7) * 0.015]}><sphereGeometry args={[0.011, 6, 5]} /><meshStandardMaterial color={c} roughness={0.3} /></mesh>)}
      </group>)}
    </group>
    {/* Cross-stitch hoop on a little stand (shown while stitching) */}
    {active && kind === 'stitch' && <group position={[-0.05, 0.88, -0.18]} rotation={[-0.5, 0, 0]}><CraftGoodModel id="stitch" /></group>}
    {/* Yarn basket on the floor beside the chair */}
    <group position={[-0.7, 0, -0.45]}>
      <mesh position={[0, 0.12, 0]}><cylinderGeometry args={[0.2, 0.16, 0.24, 16, 1, true]} /><meshStandardMaterial color="#c9a46a" side={THREE.DoubleSide} roughness={0.95} /></mesh>
      <mesh position={[0, 0.01, 0]}><cylinderGeometry args={[0.16, 0.16, 0.02, 16]} /><meshStandardMaterial color="#b28a52" /></mesh>
      {[['#ff9fb4', -0.07, 0.04], ['#a7d3f2', 0.07, -0.03], ['#fff1b8', 0, 0.08]].map(([c, x, z], i) => <mesh key={i} ref={i === 0 ? yarn : undefined} position={[x as number, 0.24, z as number]}><sphereGeometry args={[0.075, 14, 10]} /><meshStandardMaterial color={c as string} roughness={1} /></mesh>)}
      {[-0.03, 0.03].map(x => <mesh key={x} position={[x, 0.33, 0]} rotation={[0.2, 0, x * 6]}><cylinderGeometry args={[0.005, 0.005, 0.3, 5]} /><meshStandardMaterial color="#e8c99a" /></mesh>)}
    </group>

    {/* Chair: rounded cream frame, pink gingham seat cushion and a scalloped back */}
    <group position={[0, 0, -0.55]}>
      <RoundedBox args={[0.48, 0.05, 0.44]} radius={0.02} smoothness={2} position={[0, 0.42, 0]}><meshStandardMaterial color="#fbf1df" /></RoundedBox>
      <RoundedBox args={[0.42, 0.06, 0.38]} radius={0.03} smoothness={3} position={[0, 0.465, 0]}><meshStandardMaterial color="#ffc2cf" roughness={1} /></RoundedBox>
      <mesh position={[0, 0.74, -0.2]} rotation={[-0.08, 0, 0]}><cylinderGeometry args={[0.24, 0.24, 0.04, 24, 1, false, -Math.PI / 2, Math.PI]} /><meshStandardMaterial color="#fbf1df" /></mesh>
      <mesh position={[0, 0.62, -0.2]} rotation={[-0.08, 0, 0]}><boxGeometry args={[0.48, 0.2, 0.04]} /><meshStandardMaterial color="#fbf1df" /></mesh>
      <mesh position={[0, 0.7, -0.175]} rotation={[-0.08, 0, 0]}><circleGeometry args={[0.07, 16]} /><meshStandardMaterial color="#ffc2cf" /></mesh>
      {[[-0.2, -0.18], [0.2, -0.18], [-0.2, 0.18], [0.2, 0.18]].map(([x, z]) => <mesh key={`${x}${z}`} position={[x, 0.2, z]}><cylinderGeometry args={[0.022, 0.018, 0.4, 8]} /><meshStandardMaterial color="#e9cf9f" /></mesh>)}
    </group>
    {/* Pegboard of tools and a pendant lamp behind the table */}
    <group position={[0, 0, 0.36]}>
      <RoundedBox args={[1.2, 0.7, 0.03]} radius={0.015} smoothness={2} position={[0, 1.95, 0]}><meshStandardMaterial color="#fff6e6" /></RoundedBox>
      {Array.from({ length: 24 }, (_, i) => <mesh key={i} position={[-0.5 + (i % 8) * 0.143, 1.75 + Math.floor(i / 8) * 0.2, -0.016]}><circleGeometry args={[0.012, 8]} /><meshStandardMaterial color="#e5d6bd" side={THREE.DoubleSide} /></mesh>)}
      {/* ruler, scissors outline, ribbon spools */}
      <mesh position={[-0.35, 2.0, -0.03]}><boxGeometry args={[0.05, 0.4, 0.01]} /><meshStandardMaterial color="#ffd86b" /></mesh>
      {['#ff9fb4', '#8fd6c6', '#b49cf0'].map((c, i) => <mesh key={c} position={[0.1 + i * 0.14, 2.05, -0.05]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.05, 0.05, 0.05, 16]} /><meshStandardMaterial color={c} roughness={0.9} /></mesh>)}
      <mesh position={[-0.12, 1.82, -0.03]} rotation={[0, 0, 0.4]}><torusGeometry args={[0.05, 0.01, 6, 16]} /><meshStandardMaterial color="#3a3a46" /></mesh>
    </group>
    {/* Little display rack with finished goods + bunting */}
    {[-0.62, 0.62].map(x => <mesh key={x} position={[x, 0.85, 0.3]}><cylinderGeometry args={[0.015, 0.015, 1.7, 6]} /><meshStandardMaterial color="#9a7350" /></mesh>)}
    <mesh position={[0, 1.62, 0.3]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.006, 0.006, 1.24, 4]} /><meshStandardMaterial color="#ffffff" /></mesh>
    {Array.from({ length: 7 }, (_, i) => <mesh key={i} position={[-0.51 + i * 0.17, 1.56, 0.3]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[0.06, 0.12, 3]} /><meshStandardMaterial color={['#ff9fb4', '#ffe08a', '#8fd6c6', '#a7d3f2', '#c8b6ff'][i % 5]} /></mesh>)}
    {/* Hanging beanie, tote and scarf */}
    <group position={[-0.32, 1.3, 0.3]}>
      <mesh scale={[1, 0.8, 1]}><sphereGeometry args={[0.09, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#ff9fb4" roughness={1} /></mesh>
      <mesh position={[0, 0.08, 0]}><sphereGeometry args={[0.035, 10, 8]} /><meshStandardMaterial color="#ffffff" roughness={1} /></mesh>
    </group>
    <group position={[0.05, 1.25, 0.3]}>
      <mesh><boxGeometry args={[0.2, 0.22, 0.02]} /><meshStandardMaterial color="#f3ead6" /></mesh>
      <mesh position={[0, 0.15, 0]} rotation={[0, 0, 0]}><torusGeometry args={[0.06, 0.008, 5, 14, Math.PI]} /><meshStandardMaterial color="#f3ead6" /></mesh>
    </group>
    <mesh position={[0.4, 1.2, 0.3]}><boxGeometry args={[0.08, 0.4, 0.02]} /><meshStandardMaterial color="#8fd6c6" roughness={1} /></mesh>
  </group>;
}

/** Small 3D versions of every handmade good (about hand size, centred on the origin, facing +z). */
export function CraftGoodModel({ id }: { id: string }) {
  switch (id) {
    case 'scrunchie': return <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.06, 0.03, 10, 20]} /><meshStandardMaterial color="#ff9fb4" roughness={1} /></mesh>;
    case 'pouch': return <group>
      <mesh scale={[1, 0.7, 0.35]}><sphereGeometry args={[0.1, 14, 10]} /><meshStandardMaterial color="#e9dcc0" roughness={1} /></mesh>
      <mesh position={[0, 0.065, 0]}><boxGeometry args={[0.17, 0.01, 0.02]} /><meshStandardMaterial color="#c9a46a" /></mesh>
      <mesh position={[0.08, 0.06, 0.02]}><sphereGeometry args={[0.012, 6, 5]} /><meshStandardMaterial color="#ff8a9a" /></mesh>
    </group>;
    case 'coaster': return <group rotation={[Math.PI / 2, 0, 0]}>
      <mesh><cylinderGeometry args={[0.08, 0.08, 0.015, 20]} /><meshStandardMaterial color="#fff1b8" roughness={1} /></mesh>
      <mesh position={[0, 0.009, 0]}><torusGeometry args={[0.05, 0.008, 6, 20]} /><meshStandardMaterial color="#ff9fb4" /></mesh>
    </group>;
    case 'ecobag': return <group>
      <mesh><boxGeometry args={[0.2, 0.22, 0.04]} /><meshStandardMaterial color="#f3ead6" roughness={1} /></mesh>
      {[-0.05, 0, 0.05].map((x, i) => <mesh key={x} position={[x, -0.02 + (i % 2) * 0.04, 0.021]}><circleGeometry args={[0.022, 10]} /><meshStandardMaterial color={['#ff9fb4', '#ffd86b', '#7fd3ff'][i]} /></mesh>)}
      <mesh position={[0, 0.14, 0]}><torusGeometry args={[0.06, 0.008, 5, 14, Math.PI]} /><meshStandardMaterial color="#f3ead6" /></mesh>
    </group>;
    case 'beanie': return <group>
      <mesh><sphereGeometry args={[0.1, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#ff9fb4" roughness={1} /></mesh>
      <mesh position={[0, 0.005, 0]}><cylinderGeometry args={[0.102, 0.102, 0.03, 16]} /><meshStandardMaterial color="#f06d8f" roughness={1} /></mesh>
      <mesh position={[0, 0.11, 0]}><sphereGeometry args={[0.035, 10, 8]} /><meshStandardMaterial color="#ffffff" roughness={1} /></mesh>
    </group>;
    case 'apron': return <group>
      <mesh><boxGeometry args={[0.18, 0.24, 0.015]} /><meshStandardMaterial color="#c8e6b0" roughness={1} /></mesh>
      <mesh position={[0, -0.04, 0.009]}><boxGeometry args={[0.1, 0.06, 0.004]} /><meshStandardMaterial color="#9fd08a" /></mesh>
      {[-0.08, 0.08].map(x => <mesh key={x} position={[x, 0.14, 0]} rotation={[0, 0, x > 0 ? -0.4 : 0.4]}><boxGeometry args={[0.01, 0.08, 0.004]} /><meshStandardMaterial color="#ffffff" /></mesh>)}
    </group>;
    case 'scarf': return <group>
      {Array.from({ length: 6 }, (_, i) => <mesh key={i} position={[0, 0.12 - i * 0.045, 0]}><boxGeometry args={[0.07, 0.045, 0.02]} /><meshStandardMaterial color={i % 2 ? '#a7d3f2' : '#ffffff'} roughness={1} /></mesh>)}
      {[-0.02, 0, 0.02].map(x => <mesh key={x} position={[x, -0.15, 0]}><boxGeometry args={[0.008, 0.04, 0.008]} /><meshStandardMaterial color="#a7d3f2" /></mesh>)}
    </group>;
    case 'bracelet': return <group rotation={[Math.PI / 2, 0, 0]}>
      {Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * Math.PI * 2; return <mesh key={i} position={[Math.cos(a) * 0.06, 0, Math.sin(a) * 0.06]}><sphereGeometry args={[0.013, 8, 6]} /><meshStandardMaterial color={['#ff9fb4', '#ffffff', '#7fd3ff', '#ffd86b', '#b89cff'][i % 5]} roughness={0.25} /></mesh>; })}
    </group>;
    case 'keyring': return <group>
      <mesh position={[0, 0.1, 0]}><torusGeometry args={[0.025, 0.004, 6, 16]} /><meshStandardMaterial color="#c0c4c8" metalness={0.8} /></mesh>
      {[0, 1, 2, 3].map(i => <mesh key={i} position={[0, 0.065 - i * 0.025, 0]}><sphereGeometry args={[0.012, 8, 6]} /><meshStandardMaterial color={['#7fe0a8', '#ffffff', '#ff9fb4', '#7fd3ff'][i]} roughness={0.25} /></mesh>)}
      <mesh position={[0, -0.05, 0]} rotation={[0, 0, Math.PI]} scale={[1, 1, 0.4]}><coneGeometry args={[0.035, 0.05, 8]} /><meshStandardMaterial color="#ffd3dc" /></mesh>
    </group>;
    case 'stitch': return <group>
      <mesh><torusGeometry args={[0.1, 0.01, 6, 24]} /><meshStandardMaterial color="#c99a64" /></mesh>
      <mesh><circleGeometry args={[0.095, 20]} /><meshStandardMaterial color="#fffaf0" side={THREE.DoubleSide} /></mesh>
      {/* Pixel heart in cross stitches */}
      {[[-2, 1], [-1, 2], [1, 2], [2, 1], [-2, 0], [-1, 1], [0, 1], [1, 1], [2, 0], [-1, 0], [0, 0], [1, 0], [-1, -1], [0, -1], [1, -1], [0, -2]].map(([x, y], i) => <mesh key={i} position={[x * 0.018, y * 0.018, 0.002]}><planeGeometry args={[0.015, 0.015]} /><meshStandardMaterial color="#e5484d" side={THREE.DoubleSide} /></mesh>)}
      <mesh position={[0.1, 0.1, 0]} rotation={[0, 0, -0.8]}><cylinderGeometry args={[0.003, 0.003, 0.07, 4]} /><meshStandardMaterial color="#cfd3d6" metalness={0.8} /></mesh>
    </group>;
    default: return null;
  }
}
