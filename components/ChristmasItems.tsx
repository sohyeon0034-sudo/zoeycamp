import { Text } from '@react-three/drei';
import DecorLight from './DecorLight';
import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

/** Christmas edition props (and upgraded versions of the original mini tree, snowman and snow pile). */
export const CHRISTMAS_ITEM_IDS = ['photo_zone', 'photo_zone_flower', 'mini_tree', 'snowman', 'snow_pile', 'xmas_tree', 'xmas_gifts', 'xmas_wreath', 'candy_cane_lights', 'xmas_reindeer', 'xmas_sleigh', 'gingerbread_house', 'snow_globe'];

const RED = '#d63b3b', GREEN = '#2f7d4c', GOLD = '#f2c14e', WHITE = '#fbfbf7';

/** Bulbs that twinkle out of phase. */
function TwinkleBulbs({ points, colors = ['#ff5a5a', '#ffd34a', '#5ab4ff', '#7dff9a'], size = 0.035 }: { points: Array<[number, number, number]>; colors?: string[]; size?: number }) {
  const mats = useRef<THREE.MeshStandardMaterial[]>([]);
  useFrame(({ clock }) => mats.current.forEach((m, i) => { if (m) m.emissiveIntensity = 0.6 + Math.max(0, Math.sin(clock.elapsedTime * 2.5 + i * 1.3)) * 1.6; }));
  return <>{points.map((p, i) => <mesh key={i} position={p}><sphereGeometry args={[size, 8, 6]} /><meshStandardMaterial ref={el => { if (el) mats.current[i] = el; }} color={colors[i % colors.length]} emissive={colors[i % colors.length]} emissiveIntensity={1} /></mesh>)}</>;
}

function Star({ position, size = 0.12 }: { position: [number, number, number]; size?: number }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => { if (ref.current) ref.current.rotation.y = clock.elapsedTime * 0.8; });
  const shape = useMemo(() => {
    const s = new THREE.Shape();
    for (let i = 0; i < 10; i++) { const r = i % 2 ? size * 0.45 : size; const a = (i / 10) * Math.PI * 2 + Math.PI / 2; const x = Math.cos(a) * r, y = Math.sin(a) * r; if (i) s.lineTo(x, y); else s.moveTo(x, y); }
    s.closePath(); return s;
  }, [size]);
  return <group ref={ref} position={position}>
    <mesh position={[0, 0, -0.015]}><extrudeGeometry args={[shape, { depth: 0.03, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2 }]} /><meshStandardMaterial color={GOLD} emissive="#ffcc33" emissiveIntensity={0.9} metalness={0.5} roughness={0.3} /></mesh>
    <DecorLight color="#ffd77a" intensity={0.8} distance={2.5} />
  </group>;
}

function Gift({ position, size, color, ribbon, rot = 0 }: { position: [number, number, number]; size: [number, number, number]; color: string; ribbon: string; rot?: number }) {
  const [w, h, d] = size;
  return <group position={[position[0], position[1] + h / 2, position[2]]} rotation={[0, rot, 0]}>
    <mesh castShadow><boxGeometry args={size} /><meshStandardMaterial color={color} roughness={0.6} /></mesh>
    <mesh><boxGeometry args={[w + 0.004, h + 0.004, d * 0.18]} /><meshStandardMaterial color={ribbon} /></mesh>
    <mesh><boxGeometry args={[w * 0.18, h + 0.004, d + 0.004]} /><meshStandardMaterial color={ribbon} /></mesh>
    {[-1, 1].map(s => <mesh key={s} position={[s * w * 0.12, h / 2 + 0.03, 0]} rotation={[0, 0, s * -0.6]} scale={[1, 1, 0.5]}><torusGeometry args={[0.035, 0.012, 6, 12]} /><meshStandardMaterial color={ribbon} /></mesh>)}
  </group>;
}

/** Big decorated fir: three tiers, garland, twinkling lights, baubles, gold star and presents. */
function XmasTree({ scale = 1 }: { scale?: number }) {
  const tiers = [{ y: 0.75, r: 0.95, h: 1.0 }, { y: 1.35, r: 0.75, h: 0.9 }, { y: 1.9, r: 0.52, h: 0.8 }, { y: 2.35, r: 0.3, h: 0.55 }];
  const lights = useMemo(() => Array.from({ length: 34 }, (_, i) => {
    const t = i / 34; const y = 0.45 + t * 2.0; const r = 0.92 * (1 - t * 0.82) + 0.03; const a = t * Math.PI * 9;
    return [Math.cos(a) * r, y, Math.sin(a) * r] as [number, number, number];
  }), []);
  const baubles = useMemo(() => Array.from({ length: 14 }, (_, i) => {
    const t = ((i * 0.37) % 1) * 0.85; const y = 0.5 + t * 1.9; const r = 0.9 * (1 - t * 0.85); const a = i * 2.4;
    return { p: [Math.cos(a) * r, y - 0.05, Math.sin(a) * r] as [number, number, number], c: [RED, GOLD, '#5a8fd6', WHITE][i % 4] };
  }), []);
  return <group scale={scale}>
    <mesh position={[0, 0.12, 0]}><cylinderGeometry args={[0.32, 0.36, 0.24, 16]} /><meshStandardMaterial color="#b5442e" /></mesh>
    <mesh position={[0, 0.25, 0]}><torusGeometry args={[0.33, 0.025, 6, 20]} /><meshStandardMaterial color={GOLD} /></mesh>
    <mesh position={[0, 0.35, 0]}><cylinderGeometry args={[0.09, 0.11, 0.3, 8]} /><meshStandardMaterial color="#6b4a2b" /></mesh>
    {tiers.map((t, i) => <mesh key={i} position={[0, t.y, 0]} castShadow><coneGeometry args={[t.r, t.h, 14]} /><meshStandardMaterial color={i % 2 ? '#2f7d4c' : '#2a6f43'} roughness={0.85} /></mesh>)}
    {/* Snow dusting on the tier edges */}
    {tiers.slice(0, 3).map((t, i) => <mesh key={`s${i}`} position={[0, t.y - t.h / 2 + 0.04, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[t.r * 0.92, 0.035, 6, 24]} /><meshStandardMaterial color={WHITE} /></mesh>)}
    <TwinkleBulbs points={lights} />
    {baubles.map((b, i) => <mesh key={i} position={b.p}><sphereGeometry args={[0.06, 12, 10]} /><meshStandardMaterial color={b.c} metalness={0.6} roughness={0.25} /></mesh>)}
    <Star position={[0, 2.72, 0]} size={0.16} />
    <Gift position={[0.55, 0, 0.45]} size={[0.32, 0.24, 0.32]} color={RED} ribbon={GOLD} rot={0.3} />
    <Gift position={[-0.5, 0, 0.5]} size={[0.26, 0.3, 0.26]} color="#3f7dd6" ribbon={WHITE} rot={-0.4} />
    <Gift position={[0.1, 0, 0.72]} size={[0.22, 0.16, 0.22]} color={GREEN} ribbon={RED} rot={0.8} />
  </group>;
}

function Snowman() {
  const scarfEnd = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => { if (scarfEnd.current) scarfEnd.current.rotation.z = 0.25 + Math.sin(clock.elapsedTime * 2) * 0.12; });
  return <group>
    <mesh position={[0, 0.32, 0]} castShadow><sphereGeometry args={[0.36, 20, 16]} /><meshStandardMaterial color={WHITE} roughness={0.9} /></mesh>
    <mesh position={[0, 0.82, 0]} castShadow><sphereGeometry args={[0.26, 20, 16]} /><meshStandardMaterial color={WHITE} roughness={0.9} /></mesh>
    <mesh position={[0, 1.2, 0]} castShadow><sphereGeometry args={[0.19, 20, 16]} /><meshStandardMaterial color={WHITE} roughness={0.9} /></mesh>
    {[-1, 1].map(s => <mesh key={s} position={[s * 0.065, 1.24, 0.17]}><sphereGeometry args={[0.022, 8, 6]} /><meshBasicMaterial color="#1b1b1b" /></mesh>)}
    {[-1, 1].map(s => <mesh key={`c${s}`} position={[s * 0.11, 1.17, 0.15]} scale={[1, 0.6, 0.4]}><sphereGeometry args={[0.03, 8, 6]} /><meshBasicMaterial color="#ffb3c1" /></mesh>)}
    <mesh position={[0, 1.19, 0.25]} rotation={[Math.PI / 2, 0, 0]}><coneGeometry args={[0.03, 0.16, 10]} /><meshStandardMaterial color="#f28c28" /></mesh>
    {[-2, -1, 0, 1, 2].map(i => <mesh key={`m${i}`} position={[i * 0.035, 1.1 - Math.abs(i) * -0.008 - 0.012 * (2 - Math.abs(i)), 0.17]}><sphereGeometry args={[0.012, 6, 4]} /><meshBasicMaterial color="#1b1b1b" /></mesh>)}
    {[0.88, 0.76, 0.6, 0.42].map(y => <mesh key={y} position={[0, y, y > 0.7 ? 0.255 : 0.35]}><sphereGeometry args={[0.025, 8, 6]} /><meshStandardMaterial color="#2b2b2b" /></mesh>)}
    {/* Knitted scarf with a fluttering end */}
    <mesh position={[0, 1.03, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.18, 0.045, 8, 20]} /><meshStandardMaterial color={RED} /></mesh>
    <mesh ref={scarfEnd} position={[0.12, 0.9, 0.12]}><boxGeometry args={[0.08, 0.24, 0.035]} /><meshStandardMaterial color={RED} /></mesh>
    {/* Beanie with a pompom */}
    <mesh position={[0, 1.33, 0]}><sphereGeometry args={[0.17, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color={GREEN} /></mesh>
    <mesh position={[0, 1.33, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.165, 0.03, 8, 20]} /><meshStandardMaterial color={WHITE} /></mesh>
    <mesh position={[0, 1.52, 0]}><sphereGeometry args={[0.05, 10, 8]} /><meshStandardMaterial color={WHITE} /></mesh>
    {[-1, 1].map(s => <group key={`a${s}`} position={[s * 0.25, 0.86, 0]} rotation={[0, 0, s * -0.9]}>
      <mesh position={[0, 0.17, 0]}><cylinderGeometry args={[0.012, 0.018, 0.34, 5]} /><meshStandardMaterial color="#6b4a2b" /></mesh>
      <mesh position={[s * -0.03, 0.3, 0]} rotation={[0, 0, s * 0.7]}><cylinderGeometry args={[0.008, 0.01, 0.1, 4]} /><meshStandardMaterial color="#6b4a2b" /></mesh>
    </group>)}
  </group>;
}

function SnowPile() {
  return <group>
    {[[0, 0.12, 0, 0.32], [0.28, 0.08, 0.1, 0.22], [-0.25, 0.07, -0.08, 0.2], [0.05, 0.06, 0.3, 0.18]].map(([x, y, z, r], i) => <mesh key={i} position={[x, y, z]} scale={[1, 0.55, 1]}><sphereGeometry args={[r, 16, 10]} /><meshStandardMaterial color={WHITE} roughness={0.95} /></mesh>)}
    {[[0.1, 0.2, 0.05], [-0.12, 0.13, 0.12]].map((p, i) => <mesh key={`b${i}`} position={p as [number, number, number]}><sphereGeometry args={[0.07, 12, 10]} /><meshStandardMaterial color="#ffffff" /></mesh>)}
    <mesh position={[0.2, 0.25, -0.05]} rotation={[0, 0, 0.6]}><cylinderGeometry args={[0.008, 0.008, 0.3, 4]} /><meshStandardMaterial color="#6b4a2b" /></mesh>
  </group>;
}

function MiniTree() {
  const lights = useMemo(() => Array.from({ length: 14 }, (_, i) => { const t = i / 14; const r = 0.36 * (1 - t * 0.8); const a = t * Math.PI * 6; return [Math.cos(a) * r, 0.3 + t * 0.9, Math.sin(a) * r] as [number, number, number]; }), []);
  return <group>
    <mesh position={[0, 0.09, 0]}><cylinderGeometry args={[0.15, 0.13, 0.18, 12]} /><meshStandardMaterial color="#c9a879" /></mesh>
    <mesh position={[0, 0.18, 0]}><torusGeometry args={[0.15, 0.015, 6, 16]} /><meshStandardMaterial color={RED} /></mesh>
    <mesh position={[0, 0.55, 0]}><coneGeometry args={[0.4, 0.8, 12]} /><meshStandardMaterial color="#2f7d4c" /></mesh>
    <mesh position={[0, 0.95, 0]}><coneGeometry args={[0.29, 0.6, 12]} /><meshStandardMaterial color="#2a6f43" /></mesh>
    <TwinkleBulbs points={lights} size={0.028} />
    <Star position={[0, 1.33, 0]} size={0.09} />
  </group>;
}

function GiftStack() {
  return <group>
    <Gift position={[0, 0, 0]} size={[0.5, 0.36, 0.45]} color={RED} ribbon={GOLD} />
    <Gift position={[0.05, 0.36, 0]} size={[0.32, 0.26, 0.3]} color="#3f7dd6" ribbon={WHITE} rot={0.4} />
    <Gift position={[0, 0.62, 0]} size={[0.2, 0.16, 0.2]} color={GREEN} ribbon={RED} rot={-0.3} />
    <Gift position={[0.42, 0, 0.25]} size={[0.24, 0.2, 0.24]} color="#f2e6c9" ribbon={RED} rot={0.7} />
  </group>;
}

function Wreath() {
  return <group>
    {[-0.3, 0.3].map(x => <mesh key={x} position={[x, 0.55, -0.15]} rotation={[0.25 * (x > 0 ? 1 : 1), 0, 0]}><cylinderGeometry args={[0.02, 0.02, 1.1, 6]} /><meshStandardMaterial color="#8a6544" /></mesh>)}
    <group position={[0, 0.9, 0]}>
      <mesh><torusGeometry args={[0.32, 0.1, 12, 28]} /><meshStandardMaterial color="#2f7d4c" roughness={0.9} /></mesh>
      {Array.from({ length: 16 }, (_, i) => { const a = i / 16 * Math.PI * 2; return <mesh key={i} position={[Math.cos(a) * 0.32, Math.sin(a) * 0.32, 0.06]}><sphereGeometry args={[0.04, 8, 6]} /><meshStandardMaterial color={i % 3 ? '#3a8c55' : RED} /></mesh>; })}
      <group position={[0, -0.3, 0.1]}>
        {[-1, 1].map(s => <mesh key={s} position={[s * 0.07, 0, 0]} rotation={[0, 0, s * -Math.PI / 2]} scale={[1, 1, 0.4]}><coneGeometry args={[0.07, 0.13, 12]} /><meshStandardMaterial color={RED} /></mesh>)}
        {[-1, 1].map(s => <mesh key={`t${s}`} position={[s * 0.04, -0.1, 0]} rotation={[0, 0, s * 0.3]}><boxGeometry args={[0.04, 0.15, 0.01]} /><meshStandardMaterial color={RED} /></mesh>)}
      </group>
    </group>
  </group>;
}

function CandyCaneLights() {
  return <group>
    {[-0.6, 0.6].map(x => <group key={x} position={[x, 0, 0]}>
      {Array.from({ length: 10 }, (_, i) => <mesh key={i} position={[0, 0.06 + i * 0.1, 0]}><cylinderGeometry args={[0.04, 0.04, 0.1, 10]} /><meshStandardMaterial color={i % 2 ? RED : WHITE} /></mesh>)}
      <mesh position={[x > 0 ? -0.1 : 0.1, 1.05, 0]} rotation={[0, 0, x > 0 ? 0 : Math.PI]}><torusGeometry args={[0.1, 0.04, 8, 14, Math.PI]} /><meshStandardMaterial color={RED} /></mesh>
    </group>)}
    <TwinkleBulbs points={Array.from({ length: 9 }, (_, i) => [-0.5 + i * 0.125, 0.95 - Math.sin((i / 8) * Math.PI) * 0.15, 0] as [number, number, number])} size={0.03} />
  </group>;
}

function Reindeer() {
  const head = useRef<THREE.Group>(null);
  const nose = useRef<THREE.MeshStandardMaterial>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (head.current) head.current.rotation.x = Math.max(0, Math.sin(t * 0.5)) * 0.5;
    if (nose.current) nose.current.emissiveIntensity = 1 + Math.sin(t * 3) * 0.8;
  });
  const fur = '#9a6a44';
  return <group>
    <mesh position={[0, 0.62, 0]} rotation={[Math.PI / 2, 0, 0]}><capsuleGeometry args={[0.18, 0.45, 8, 14]} /><meshToonMaterial color={fur} /></mesh>
    <mesh position={[0, 0.58, 0.18]} scale={[0.7, 0.8, 0.6]}><sphereGeometry args={[0.16, 12, 10]} /><meshToonMaterial color="#e9d5bd" /></mesh>
    {[[0.1, 0.25], [-0.1, 0.25], [0.1, -0.25], [-0.1, -0.25]].map(([x, z], i) => <mesh key={i} position={[x, 0.24, z]}><capsuleGeometry args={[0.04, 0.38, 6, 8]} /><meshToonMaterial color={fur} /></mesh>)}
    <mesh position={[0, 0.72, -0.4]} scale={[1, 1, 0.6]}><sphereGeometry args={[0.06, 8, 6]} /><meshToonMaterial color="#f5eee4" /></mesh>
    <group ref={head} position={[0, 0.85, 0.38]}>
      <mesh position={[0, 0.1, 0]}><cylinderGeometry args={[0.07, 0.1, 0.25, 10]} /><meshToonMaterial color={fur} /></mesh>
      <group position={[0, 0.28, 0.05]}>
        <mesh scale={[1, 0.9, 1.2]}><sphereGeometry args={[0.12, 14, 12]} /><meshToonMaterial color={fur} /></mesh>
        <mesh position={[0, -0.03, 0.14]}><sphereGeometry args={[0.04, 10, 8]} /><meshStandardMaterial ref={nose} color="#ff3b3b" emissive="#ff2020" emissiveIntensity={1.2} /></mesh>
        {[-1, 1].map(s => <mesh key={s} position={[s * 0.06, 0.04, 0.1]}><sphereGeometry args={[0.018, 8, 6]} /><meshBasicMaterial color="#1b1b1b" /></mesh>)}
        {[-1, 1].map(s => <group key={`a${s}`} position={[s * 0.07, 0.1, -0.02]} rotation={[0, 0, s * -0.5]}>
          <mesh position={[0, 0.12, 0]}><cylinderGeometry args={[0.012, 0.018, 0.24, 5]} /><meshStandardMaterial color="#e8d3a6" /></mesh>
          {[0.08, 0.16].map(y => <mesh key={y} position={[s * 0.04, y + 0.03, 0]} rotation={[0, 0, s * -0.9]}><cylinderGeometry args={[0.008, 0.012, 0.1, 4]} /><meshStandardMaterial color="#e8d3a6" /></mesh>)}
        </group>)}
        <mesh position={[0, -0.12, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.1, 0.02, 6, 16]} /><meshStandardMaterial color={RED} /></mesh>
        <mesh position={[0, -0.16, 0.08]}><sphereGeometry args={[0.03, 8, 6]} /><meshStandardMaterial color={GOLD} metalness={0.7} /></mesh>
      </group>
    </group>
  </group>;
}

function Sleigh() {
  return <group>
    {[-0.35, 0.35].map(x => <group key={x} position={[x, 0, 0]}>
      <mesh position={[0, 0.04, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.025, 0.025, 1.4, 8]} /><meshStandardMaterial color={GOLD} metalness={0.7} roughness={0.3} /></mesh>
      <mesh position={[0, 0.2, 0.72]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.16, 0.025, 8, 16, Math.PI]} /><meshStandardMaterial color={GOLD} metalness={0.7} roughness={0.3} /></mesh>
      {[-0.4, 0.3].map(z => <mesh key={z} position={[0, 0.15, z]}><cylinderGeometry args={[0.02, 0.02, 0.22, 6]} /><meshStandardMaterial color={GOLD} metalness={0.7} /></mesh>)}
    </group>)}
    <mesh position={[0, 0.4, -0.05]}><boxGeometry args={[0.85, 0.32, 1.1]} /><meshStandardMaterial color={RED} /></mesh>
    <mesh position={[0, 0.7, -0.5]} rotation={[-0.3, 0, 0]}><boxGeometry args={[0.85, 0.5, 0.12]} /><meshStandardMaterial color={RED} /></mesh>
    <mesh position={[0, 0.58, -0.05]}><boxGeometry args={[0.87, 0.04, 1.12]} /><meshStandardMaterial color={GOLD} /></mesh>
    <mesh position={[0, 0.6, 0.05]}><boxGeometry args={[0.7, 0.06, 0.5]} /><meshStandardMaterial color="#7a1f2b" /></mesh>
    <group position={[0, 0.57, -0.2]}><GiftStack /></group>
  </group>;
}

function GingerbreadHouse() {
  return <group>
    <mesh position={[0, 0.3, 0]}><boxGeometry args={[0.9, 0.6, 0.7]} /><meshStandardMaterial color="#b9773f" roughness={0.8} /></mesh>
    {[-1, 1].map(s => <mesh key={s} position={[s * 0.24, 0.78, 0]} rotation={[0, 0, s * -0.75]}><boxGeometry args={[0.66, 0.06, 0.82]} /><meshStandardMaterial color="#9e6230" /></mesh>)}
    {/* Icing along the roof edges and snow on the roof */}
    {[-1, 1].map(s => <mesh key={`i${s}`} position={[s * 0.47, 0.57, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.03, 0.03, 0.84, 8]} /><meshStandardMaterial color={WHITE} /></mesh>)}
    {[-1, 1].map(s => <mesh key={`r${s}`} position={[s * 0.22, 0.82, 0]} rotation={[0, 0, s * -0.75]}><boxGeometry args={[0.62, 0.02, 0.8]} /><meshStandardMaterial color={WHITE} /></mesh>)}
    {[-0.25, -0.08, 0.08, 0.25].map((z, i) => [-1, 1].map(s => <mesh key={`g${z}${s}`} position={[s * 0.28, 0.86, z]}><sphereGeometry args={[0.03, 8, 6]} /><meshStandardMaterial color={['#ff5a8a', '#5ab4ff', '#7dff9a', '#ffd34a'][i]} /></mesh>))}
    <mesh position={[0, 0.2, 0.355]}><boxGeometry args={[0.2, 0.32, 0.01]} /><meshStandardMaterial color="#7a3f1d" /></mesh>
    {[-0.3, 0.3].map(x => <group key={x} position={[x, 0.36, 0.355]}>
      <mesh><boxGeometry args={[0.16, 0.16, 0.01]} /><meshStandardMaterial color="#ffe08a" emissive="#ffc04a" emissiveIntensity={0.9} /></mesh>
      <mesh position={[0, 0, 0.006]}><boxGeometry args={[0.16, 0.015, 0.005]} /><meshStandardMaterial color={WHITE} /></mesh>
      <mesh position={[0, 0, 0.006]}><boxGeometry args={[0.015, 0.16, 0.005]} /><meshStandardMaterial color={WHITE} /></mesh>
    </group>)}
    {[-0.35, -0.15, 0.15, 0.35].map(x => <group key={x} position={[x, 0.02, 0.48]}>
      {Array.from({ length: 3 }, (_, i) => <mesh key={i} position={[0, 0.05 + i * 0.07, 0]}><cylinderGeometry args={[0.025, 0.025, 0.07, 8]} /><meshStandardMaterial color={i % 2 ? WHITE : RED} /></mesh>)}
    </group>)}
    <DecorLight position={[0, 0.35, 0.6]} color="#ffc04a" intensity={0.6} distance={2} />
  </group>;
}

function SnowGlobe() {
  const flakes = useRef<THREE.Mesh[]>([]);
  const points = useMemo(() => Array.from({ length: 24 }, (_, i) => ({ x: Math.cos(i * 2.4) * 0.25 * ((i % 5) / 5 + 0.2), z: Math.sin(i * 2.4) * 0.25 * ((i % 5) / 5 + 0.2), speed: 0.15 + (i % 4) * 0.05, off: i / 24 })), []);
  useFrame(({ clock }) => flakes.current.forEach((m, i) => { if (!m) return; const p = points[i]; m.position.set(p.x + Math.sin(clock.elapsedTime + i) * 0.02, 0.78 - ((clock.elapsedTime * p.speed + p.off) % 1) * 0.5, p.z); }));
  return <group>
    <mesh position={[0, 0.12, 0]}><cylinderGeometry args={[0.33, 0.38, 0.24, 24]} /><meshStandardMaterial color="#7a1f2b" /></mesh>
    <mesh position={[0, 0.25, 0]}><torusGeometry args={[0.33, 0.025, 8, 24]} /><meshStandardMaterial color={GOLD} metalness={0.7} roughness={0.3} /></mesh>
    <mesh position={[0, 0.28, 0]}><cylinderGeometry args={[0.3, 0.3, 0.03, 24]} /><meshStandardMaterial color={WHITE} /></mesh>
    <group position={[0, 0.3, 0]} scale={0.32}><MiniTree /></group>
    {points.map((_, i) => <mesh key={i} ref={el => { if (el) flakes.current[i] = el; }}><sphereGeometry args={[0.012, 6, 4]} /><meshBasicMaterial color="#ffffff" /></mesh>)}
    <mesh position={[0, 0.58, 0]}><sphereGeometry args={[0.34, 24, 18]} /><meshStandardMaterial color="#e8f6ff" transparent opacity={0.18} roughness={0.05} metalness={0.1} depthWrite={false} /></mesh>
  </group>;
}

function TripodLeg({ from, to }: { from: [number, number, number]; to: [number, number, number] }) {
  const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to), d = b.clone().sub(a);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  return <mesh position={a.clone().add(b).multiplyScalar(0.5)} quaternion={q}><cylinderGeometry args={[0.012, 0.015, d.length(), 6]} /><meshStandardMaterial color="#2b2b2e" /></mesh>;
}

/** Open Christmas arch for photos: garland, twinkle lights, a sign, and a camera on a tripod in front (+z). */
function PhotoZone({ theme = 'xmas' }: { theme?: 'xmas' | 'flower' }) {
  const flower = theme === 'flower';
  const arch = useMemo(() => Array.from({ length: 26 }, (_, i) => { const a = Math.PI * (i / 25); return [Math.cos(a) * 1.15, 0.9 + Math.sin(a) * 1.15, 0] as [number, number, number]; }), []);
  return <group>
    <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[1.25, 32]} /><meshStandardMaterial color="#f7f3ea" /></mesh>
    {[-1.15, 1.15].map(x => <mesh key={x} position={[x, 0.45, 0]}><cylinderGeometry args={[0.07, 0.08, 0.9, 10]} /><meshStandardMaterial color="#2f7d4c" /></mesh>)}
    {/* Garland arch made of fluffy fir puffs, with baubles and lights */}
    {arch.map((p, i) => <mesh key={i} position={p}><sphereGeometry args={[0.13, 10, 8]} /><meshStandardMaterial color={flower ? (i % 2 ? '#4f9a45' : '#5fae4f') : (i % 2 ? '#2f7d4c' : '#3a8c55')} roughness={0.9} /></mesh>)}
    {flower
      // Plumeria, hibiscus and bougainvillea blossoms woven through the greenery
      ? arch.map((p, i) => <group key={`f${i}`} position={[p[0] + Math.sin(i * 3) * 0.05, p[1] + Math.cos(i * 2) * 0.05, 0.11]}>
          {Array.from({ length: 5 }, (_, k) => <mesh key={k} position={[Math.cos(k * 1.257) * 0.035, Math.sin(k * 1.257) * 0.035, 0]} scale={[1, 1, 0.4]}><sphereGeometry args={[0.03, 8, 6]} /><meshStandardMaterial color={['#ffffff', '#ff8fb1', '#ffb347', '#e85d9a'][i % 4]} /></mesh>)}
          <mesh position={[0, 0, 0.012]}><sphereGeometry args={[0.014, 6, 4]} /><meshStandardMaterial color="#ffd54a" /></mesh>
        </group>)
      : arch.filter((_, i) => i % 3 === 1).map((p, i) => <mesh key={`b${i}`} position={[p[0], p[1] - 0.08, 0.1]}><sphereGeometry args={[0.05, 10, 8]} /><meshStandardMaterial color={[RED, GOLD, WHITE][i % 3]} metalness={0.5} roughness={0.3} /></mesh>)}
    {!flower && <TwinkleBulbs points={arch.filter((_, i) => i % 2 === 0).map(p => [p[0], p[1] + 0.05, 0.12] as [number, number, number])} size={0.03} />}
    {/* Sign at the top */}
    <group position={[0, 2.25, 0.05]}>
      <mesh><boxGeometry args={[1.3, 0.32, 0.05]} /><meshStandardMaterial color={flower ? '#c99a64' : RED} /></mesh>
      <mesh position={[0, 0, 0.03]}><boxGeometry args={[1.2, 0.24, 0.01]} /><meshStandardMaterial color={WHITE} /></mesh>
      <Text position={[0, 0, 0.04]} fontSize={0.13} color={flower ? '#2f7d4c' : RED} anchorX="center" anchorY="middle" fontWeight={800}>{flower ? '워커홀릭의 휴가' : 'Merry Christmas'}</Text>
    </group>
    {flower
      ? <>
          {/* Hibiscus pots on both sides of the arch */}
          {[-0.8, 0.8].map(x => <group key={x} position={[x, 0, -0.3]}>
            <mesh position={[0, 0.12, 0]}><cylinderGeometry args={[0.16, 0.12, 0.24, 14]} /><meshStandardMaterial color="#c98a45" /></mesh>
            <mesh position={[0, 0.38, 0]}><sphereGeometry args={[0.22, 12, 10]} /><meshStandardMaterial color="#4f9a45" /></mesh>
            {[0, 2.1, 4.2].map(a => <mesh key={a} position={[Math.cos(a) * 0.17, 0.45, Math.sin(a) * 0.17]}><sphereGeometry args={[0.05, 8, 6]} /><meshStandardMaterial color={x < 0 ? '#ff4f6d' : '#ffb347'} /></mesh>)}
          </group>)}
        </>
      : <>
          <Star position={[0, 2.55, 0.05]} size={0.12} />
          {/* Presents and a little tree inside the arch */}
          <Gift position={[-0.75, 0, -0.25]} size={[0.28, 0.22, 0.28]} color={RED} ribbon={GOLD} rot={0.4} />
          <Gift position={[0.78, 0, -0.2]} size={[0.24, 0.3, 0.24]} color="#3f7dd6" ribbon={WHITE} rot={-0.3} />
          <group position={[0.65, 0, -0.55]} scale={0.7}><MiniTree /></group>
        </>}
    {/* Camera on a tripod, facing the arch */}
    <group position={[0, 0, 3]} rotation={[0, Math.PI, 0]}>
      {[0, 2.1, 4.2].map(a => <TripodLeg key={a} from={[Math.sin(a) * 0.32, 0, Math.cos(a) * 0.32]} to={[0, 0.92, 0]} />)}
      <mesh position={[0, 0.92, 0]}><cylinderGeometry args={[0.04, 0.05, 0.05, 10]} /><meshStandardMaterial color="#2b2b2e" /></mesh>
      <mesh position={[0, 0.98, 0]}><boxGeometry args={[0.22, 0.14, 0.1]} /><meshStandardMaterial color="#2b2b2e" /></mesh>
      <mesh position={[0, 0.98, 0.08]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.045, 0.05, 0.08, 16]} /><meshStandardMaterial color="#1b1b1b" /></mesh>
      <mesh position={[0, 0.98, 0.121]} rotation={[Math.PI / 2, 0, 0]}><circleGeometry args={[0.035, 16]} /><meshStandardMaterial color="#5a7fd6" metalness={0.9} roughness={0.05} /></mesh>
      <mesh position={[0.07, 1.06, 0]}><boxGeometry args={[0.04, 0.02, 0.04]} /><meshStandardMaterial color="#d63b3b" /></mesh>
    </group>
  </group>;
}

export function ChristmasItem({ kind }: { kind: string }) {
  switch (kind) {
    case 'photo_zone': return <PhotoZone />;
    case 'photo_zone_flower': return <PhotoZone theme="flower" />;
    case 'mini_tree': return <MiniTree />;
    case 'snowman': return <Snowman />;
    case 'snow_pile': return <SnowPile />;
    case 'xmas_tree': return <XmasTree />;
    case 'xmas_gifts': return <GiftStack />;
    case 'xmas_wreath': return <Wreath />;
    case 'candy_cane_lights': return <CandyCaneLights />;
    case 'xmas_reindeer': return <Reindeer />;
    case 'xmas_sleigh': return <Sleigh />;
    case 'gingerbread_house': return <GingerbreadHouse />;
    case 'snow_globe': return <SnowGlobe />;
    default: return null;
  }
}
