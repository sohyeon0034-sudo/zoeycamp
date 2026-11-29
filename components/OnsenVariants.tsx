import React, { useMemo, useRef } from 'react';
import DecorLight from './DecorLight';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Steam } from './RetreatModels';

/** Japanese open-air bath variants, all usable for soaking. Bathers sit at the centre (footbath: on the bench). */
export const ONSEN_VARIANT_IDS = ['onsen_hinoki', 'onsen_rock_pool', 'onsen_milky', 'onsen_yuzu', 'onsen_foot', 'onsen_greentea', 'onsen_sakura', 'onsen_lavender', 'onsen_rose'];

const Rocks = ({ radius, count, y = 0.12, colors = ['#7d8579', '#8f9688', '#6d7469'] }: { radius: number; count: number; y?: number; colors?: string[] }) => {
  const rocks = useMemo(() => Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2 + (i % 2) * 0.1;
    return { p: [Math.cos(a) * radius, y, Math.sin(a) * radius] as [number, number, number], s: 0.22 + (i % 3) * 0.06, r: i * 1.7 };
  }), [radius, count, y]);
  return <>{rocks.map((r, i) => <mesh key={i} position={r.p} rotation={[0.2, r.r, 0.1]} scale={[r.s * 1.4, r.s * 0.8, r.s]} castShadow><dodecahedronGeometry args={[1, 0]} /><meshStandardMaterial color={colors[i % colors.length]} flatShading roughness={0.95} /></mesh>)}</>;
};

/** Water pouring from a bamboo pipe or rock lip: a falling sheet plus a little splash ring. */
function Pour({ from, to }: { from: [number, number, number]; to: [number, number, number] }) {
  const ring = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => { if (ring.current) { const p = (clock.elapsedTime * 1.2) % 1; ring.current.scale.setScalar(0.5 + p); (ring.current.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.6; } });
  const h = from[1] - to[1];
  return <group>
    <mesh position={[from[0], from[1] - h / 2, from[2]]}><cylinderGeometry args={[0.025, 0.035, h, 8]} /><meshStandardMaterial color="#d9f2f5" transparent opacity={0.7} /></mesh>
    <mesh ref={ring} position={[to[0], to[1] + 0.005, to[2]]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.05, 0.08, 20]} /><meshBasicMaterial color="#ffffff" transparent depthWrite={false} /></mesh>
  </group>;
}

function StoneLantern({ position }: { position: [number, number, number] }) {
  return <group position={position}>
    <mesh position={[0, 0.15, 0]}><cylinderGeometry args={[0.1, 0.14, 0.3, 6]} /><meshStandardMaterial color="#9a9f95" flatShading /></mesh>
    <mesh position={[0, 0.38, 0]}><boxGeometry args={[0.24, 0.16, 0.24]} /><meshStandardMaterial color="#9a9f95" flatShading /></mesh>
    <mesh position={[0, 0.38, 0.121]}><boxGeometry args={[0.1, 0.08, 0.005]} /><meshStandardMaterial color="#ffd27a" emissive="#ffb347" emissiveIntensity={1.2} /></mesh>
    <mesh position={[0, 0.53, 0]}><coneGeometry args={[0.22, 0.16, 4]} /><meshStandardMaterial color="#868b81" flatShading /></mesh>
    <DecorLight position={[0, 0.4, 0.2]} color="#ffc66d" intensity={0.6} distance={2} />
  </group>;
}

/** Square hinoki-cypress tub with a bamboo spout and a wooden bucket. */
function Hinoki() {
  return <group>
    <mesh position={[0, 0.02, 0]}><boxGeometry args={[2.4, 0.04, 2.4]} /><meshStandardMaterial color="#cbb894" /></mesh>
    {[[0, -0.8, 1.7, 0.12], [0, 0.8, 1.7, 0.12]].map(([x, z, w, d], i) => <mesh key={i} position={[x, 0.3, z]}><boxGeometry args={[w, 0.56, d]} /><meshStandardMaterial color="#e8cfa0" /></mesh>)}
    {[-0.8, 0.8].map(x => <mesh key={x} position={[x, 0.3, 0]}><boxGeometry args={[0.12, 0.56, 1.72]} /><meshStandardMaterial color="#e8cfa0" /></mesh>)}
    {[0.12, 0.32, 0.52].map(y => <mesh key={y} position={[0, y, 0.865]}><boxGeometry args={[1.74, 0.008, 0.005]} /><meshStandardMaterial color="#cdb185" /></mesh>)}
    <mesh position={[0, 0.48, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[1.5, 1.5]} /><meshStandardMaterial color="#9fd8d2" roughness={0.1} transparent opacity={0.85} /></mesh>
    {/* Bamboo spout */}
    <mesh position={[0.55, 0.9, -0.95]} rotation={[0.4, 0, 0]}><cylinderGeometry args={[0.035, 0.035, 0.6, 8]} /><meshStandardMaterial color="#8db85a" /></mesh>
    <mesh position={[0.55, 0.55, -1.05]}><cylinderGeometry args={[0.04, 0.04, 0.7, 8]} /><meshStandardMaterial color="#7aa54a" /></mesh>
    <Pour from={[0.55, 0.78, -0.72]} to={[0.55, 0.48, -0.6]} />
    {/* Wooden bucket and stool */}
    <group position={[-1.05, 0.04, 1.0]}>
      <mesh position={[0, 0.1, 0]}><cylinderGeometry args={[0.13, 0.11, 0.2, 14]} /><meshStandardMaterial color="#d9b98a" /></mesh>
      {[0.04, 0.16].map(y => <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.125, 0.008, 4, 16]} /><meshStandardMaterial color="#8a6544" /></mesh>)}
    </group>
    <Steam y={0.55} />
  </group>;
}

/** Large natural rock pool with a stone waterfall and a lantern. */
function RockPool() {
  return <group>
    <mesh position={[0, 0.15, 0]} scale={[1.25, 1, 1]}><cylinderGeometry args={[1.6, 1.7, 0.3, 28]} /><meshStandardMaterial color="#5f6a60" /></mesh>
    <mesh position={[0, 0.31, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.25, 1, 1]}><circleGeometry args={[1.45, 32]} /><meshStandardMaterial color="#6fc3b8" roughness={0.1} /></mesh>
    <group scale={[1.25, 1, 1]}><Rocks radius={1.6} count={18} y={0.33} /></group>
    {/* Stone waterfall at the back */}
    <mesh position={[0, 0.7, -1.75]} scale={[1.3, 1.4, 0.7]}><dodecahedronGeometry args={[0.6, 0]} /><meshStandardMaterial color="#737b70" flatShading /></mesh>
    <Pour from={[0, 1.15, -1.3]} to={[0, 0.31, -1.1]} />
    <StoneLantern position={[1.9, 0, -1.2]} />
    {[[-1.6, -1.3], [-1.9, -0.6]].map(([x, z], i) => <mesh key={i} position={[x, 0.45, z]}><sphereGeometry args={[0.3 - i * 0.06, 10, 8]} /><meshStandardMaterial color={i ? '#5fae4f' : '#4f9a45'} /></mesh>)}
    <Steam y={0.4} />
  </group>;
}

/** Milky-white sulfur spring (nigori-yu) in a ring of dark rocks. */
function Milky() {
  return <group>
    <mesh position={[0, 0.2, 0]}><cylinderGeometry args={[1.3, 1.35, 0.4, 24]} /><meshStandardMaterial color="#545a55" /></mesh>
    <mesh position={[0, 0.41, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[1.12, 30]} /><meshStandardMaterial color="#eef1ec" roughness={0.3} /></mesh>
    <mesh position={[0, 0.412, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.95, 1.12, 30]} /><meshStandardMaterial color="#dfe8d6" transparent opacity={0.8} /></mesh>
    <Rocks radius={1.28} count={14} y={0.44} colors={['#4a4f4b', '#5a605b', '#3f4440']} />
    <Steam y={0.5} /><group rotation={[0, 2, 0]}><Steam y={0.55} /></group>
  </group>;
}

type Floater = 'fruit' | 'leaf' | 'petal' | 'sprig';
/** Round cedar barrel bath with something lovely floating on the water (yuzu, tea leaves, petals…). */
function Barrel({ water, float, colors, count = 9, size = 0.07, steps = '#b98a57', extra }: { water: string; float: Floater; colors: string[]; count?: number; size?: number; steps?: string; extra?: React.ReactNode }) {
  const drift = useRef<THREE.Group>(null);
  useFrame(({ clock }) => { if (drift.current) drift.current.rotation.y = clock.elapsedTime * 0.12; });
  const bits = useMemo(() => Array.from({ length: count }, (_, i) => {
    const a = i * 2.4, r = 0.18 + ((i * 7) % 5) * 0.15;
    return { x: Math.cos(a) * r, z: Math.sin(a) * r, rot: i * 1.3, color: colors[i % colors.length] };
  }), [count, colors]);
  return <group>
    <mesh position={[0, 0.3, 0]}><cylinderGeometry args={[1.0, 0.95, 0.6, 28, 1, true]} /><meshStandardMaterial color="#c99a64" side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.95, 0.95, 0.04, 28]} /><meshStandardMaterial color="#b98a57" /></mesh>
    {[0.1, 0.5].map(y => <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.99, 0.02, 6, 32]} /><meshStandardMaterial color="#3f3a33" metalness={0.5} /></mesh>)}
    <mesh position={[0, 0.5, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.95, 28]} /><meshStandardMaterial color={water} roughness={0.15} transparent opacity={0.86} /></mesh>
    <group ref={drift}>{bits.map((f, i) => <group key={i} position={[f.x, 0.52, f.z]} rotation={[0, f.rot, 0]}>
      {float === 'fruit' && <mesh position={[0, 0.01, 0]}><sphereGeometry args={[size, 12, 10]} /><meshStandardMaterial color={f.color} roughness={0.6} /></mesh>}
      {float === 'leaf' && <mesh scale={[size, 0.008, size * 0.45]}><sphereGeometry args={[1, 10, 6]} /><meshStandardMaterial color={f.color} roughness={0.7} /></mesh>}
      {float === 'petal' && <mesh scale={[size * 0.6, 0.006, size * 0.5]}><sphereGeometry args={[1, 10, 6]} /><meshStandardMaterial color={f.color} roughness={0.6} /></mesh>}
      {float === 'sprig' && <group rotation={[0, 0, Math.PI / 2]}>
        <mesh><cylinderGeometry args={[0.006, 0.006, 0.22, 5]} /><meshStandardMaterial color="#6c8a4a" /></mesh>
        {[0, 1, 2, 3, 4].map(k => <mesh key={k} position={[0, 0.04 + k * 0.016, 0]}><sphereGeometry args={[0.014, 6, 5]} /><meshStandardMaterial color={f.color} /></mesh>)}
      </group>}
    </group>)}</group>
    {/* Wooden steps */}
    <mesh position={[0, 0.12, 1.15]}><boxGeometry args={[0.6, 0.24, 0.3]} /><meshStandardMaterial color={steps} /></mesh>
    {extra}
    <Steam y={0.55} />
  </group>;
}

const YUZU = ['#f7c728'];
const TEA = ['#5f8f3a', '#77a84a', '#4b7a2e'];
const SAKURA = ['#ffc9da', '#ffb3cb', '#fff0f5'];
const LAVENDER = ['#9b7fd6', '#b49ae6'];
const ROSE = ['#e0374f', '#ff6f86', '#c21d3a'];

const Yuzu = () => <Barrel water="#f2e29a" float="fruit" colors={YUZU} />;
/** Green-tea bath: matcha-tinted water, tea leaves, and a little tea pouch tied to the rim. */
const GreenTea = () => <Barrel water="#b7d38a" float="leaf" colors={TEA} count={16} size={0.06} extra={<group position={[0.82, 0.55, 0.3]}>
  <mesh><boxGeometry args={[0.16, 0.12, 0.05]} /><meshStandardMaterial color="#f3ead6" /></mesh>
  <mesh position={[0.05, 0.1, 0]}><cylinderGeometry args={[0.005, 0.005, 0.12, 4]} /><meshStandardMaterial color="#8a6544" /></mesh>
  <mesh position={[0.24, 0.02, 0]}><cylinderGeometry args={[0.07, 0.06, 0.1, 14]} /><meshStandardMaterial color="#4f6f3a" /></mesh>
</group>} />;
/** Cherry-blossom bath: soft pink water and petals drifting around. */
const Sakura = () => <Barrel water="#ffd9e4" float="petal" colors={SAKURA} count={22} size={0.06} steps="#c99a7a" />;
const Lavender = () => <Barrel water="#d9cdf2" float="sprig" colors={LAVENDER} count={10} />;
const Rose = () => <Barrel water="#ffe6e8" float="petal" colors={ROSE} count={24} size={0.065} extra={<group position={[-0.85, 0.56, -0.35]}>
  <mesh><cylinderGeometry args={[0.05, 0.05, 0.08, 10]} /><meshStandardMaterial color="#ffffff" transparent opacity={0.6} /></mesh>
  <mesh position={[0, 0.06, 0]}><sphereGeometry args={[0.025, 8, 6]} /><meshStandardMaterial color="#ffd38a" emissive="#ffb347" emissiveIntensity={1.2} /></mesh>
</group>} />;

/**
 * Footbath (ashiyu), sized for the characters: a low stone trough right in front of a low bench, so a
 * seated bather's feet hang straight down into the warm water (bench on the -z side, facing +z).
 */
function FootBath() {
  return <group>
    {/* Stone trough: walls with warm water inside, floor pebbles */}
    <mesh position={[0, 0.015, -0.07]}><boxGeometry args={[1.5, 0.03, 0.5]} /><meshStandardMaterial color="#6f776b" /></mesh>
    {[[-0.07 - 0.25, 1.56, 0.06], [-0.07 + 0.25, 1.56, 0.06]].map(([z, w, d], i) => <mesh key={i} position={[0, 0.12, z]}><boxGeometry args={[w, 0.24, d]} /><meshStandardMaterial color="#8a9184" flatShading /></mesh>)}
    {[-0.75, 0.75].map(x => <mesh key={x} position={[x, 0.12, -0.07]}><boxGeometry args={[0.06, 0.24, 0.56]} /><meshStandardMaterial color="#8a9184" flatShading /></mesh>)}
    <mesh position={[0, 0.2, -0.07]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[1.44, 0.44]} /><meshStandardMaterial color="#8fd0c8" roughness={0.08} transparent opacity={0.75} /></mesh>
    {Array.from({ length: 9 }, (_, i) => <mesh key={i} position={[-0.64 + i * 0.16, 0.04, -0.07 + (i % 2 ? 0.1 : -0.1)]}><sphereGeometry args={[0.035, 8, 6]} /><meshStandardMaterial color="#c9c4b8" /></mesh>)}
    {/* Bamboo spout pouring in at one end */}
    <mesh position={[0.82, 0.32, -0.07]} rotation={[0, 0, Math.PI / 2 - 0.3]}><cylinderGeometry args={[0.03, 0.03, 0.3, 8]} /><meshStandardMaterial color="#8db45a" /></mesh>
    <mesh position={[0.68, 0.25, -0.07]}><cylinderGeometry args={[0.008, 0.008, 0.1, 5]} /><meshStandardMaterial color="#cfeeed" transparent opacity={0.6} /></mesh>
    {/* Low bench right behind the water */}
    <mesh position={[0, 0.34, -0.47]}><boxGeometry args={[1.5, 0.04, 0.28]} /><meshStandardMaterial color="#b98a57" /></mesh>
    {[-0.6, 0, 0.6].map(x => <mesh key={x} position={[x, 0.16, -0.47]}><boxGeometry args={[0.06, 0.32, 0.22]} /><meshStandardMaterial color="#8a6544" /></mesh>)}
    {/* Little roof */}
    {[-0.78, 0.78].map(x => <mesh key={`p${x}`} position={[x, 0.75, -0.6]}><cylinderGeometry args={[0.03, 0.03, 1.5, 8]} /><meshStandardMaterial color="#6b4c33" /></mesh>)}
    <mesh position={[0, 1.5, -0.35]} rotation={[0.3, 0, 0]}><boxGeometry args={[1.9, 0.06, 0.9]} /><meshStandardMaterial color="#4a5a4a" /></mesh>
    <group position={[0.4, 0, -0.07]}><Steam y={0.22} /></group>
  </group>;
}

export function OnsenVariant({ kind }: { kind: string }) {
  switch (kind) {
    case 'onsen_hinoki': return <Hinoki />;
    case 'onsen_rock_pool': return <RockPool />;
    case 'onsen_milky': return <Milky />;
    case 'onsen_yuzu': return <Yuzu />;
    case 'onsen_foot': return <FootBath />;
    case 'onsen_greentea': return <GreenTea />;
    case 'onsen_sakura': return <Sakura />;
    case 'onsen_lavender': return <Lavender />;
    case 'onsen_rose': return <Rose />;
    default: return null;
  }
}
