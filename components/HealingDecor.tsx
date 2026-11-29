import React, { useMemo, useRef } from 'react';
import DecorLight from './DecorLight';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

/** Small toggleable lights (tap to switch on/off) and calm decor for the healing corner. */
export const SMALL_LIGHT_IDS = ['fairy_jar', 'tea_lights', 'glow_mushrooms', 'solar_stake', 'paper_lantern_mini', 'shell_lamp'];
export const HEALING_DECOR_IDS = ['zen_garden', 'stepping_stones', 'shishi_odoshi', 'herb_planter'];

const Glow = ({ lit, color = '#ffd27a', intensity = 0.5, distance = 1.6, y = 0.2 }: { lit: boolean; color?: string; intensity?: number; distance?: number; y?: number }) =>
  lit ? <DecorLight position={[0, y, 0]} color={color} intensity={intensity} distance={distance} /> : null;

/** Warm flicker shared by candle-like lights. */
function useFlicker(lit: boolean) {
  const mats = useRef<THREE.MeshStandardMaterial[]>([]);
  useFrame(({ clock }) => mats.current.forEach((m, i) => { if (m) m.emissiveIntensity = lit ? 1.1 + Math.sin(clock.elapsedTime * 9 + i * 2) * 0.25 + Math.sin(clock.elapsedTime * 23 + i) * 0.1 : 0; }));
  return mats;
}

function FairyJar({ lit }: { lit: boolean }) {
  const mats = useFlicker(lit);
  const dots = useMemo(() => Array.from({ length: 12 }, (_, i) => [Math.cos(i * 2.4) * 0.05, 0.05 + (i / 12) * 0.16, Math.sin(i * 2.4) * 0.05] as [number, number, number]), []);
  return <group>
    <mesh position={[0, 0.12, 0]}><cylinderGeometry args={[0.08, 0.075, 0.22, 16, 1, true]} /><meshStandardMaterial color="#e8f6ff" transparent opacity={0.3} side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, 0.01, 0]}><cylinderGeometry args={[0.075, 0.075, 0.02, 16]} /><meshStandardMaterial color="#e8f6ff" transparent opacity={0.4} /></mesh>
    <mesh position={[0, 0.245, 0]}><cylinderGeometry args={[0.07, 0.07, 0.03, 16]} /><meshStandardMaterial color="#c9a14e" metalness={0.7} roughness={0.3} /></mesh>
    {dots.map((p, i) => <mesh key={i} position={p}><sphereGeometry args={[0.009, 6, 4]} /><meshStandardMaterial ref={el => { if (el) mats.current[i] = el; }} color="#fff3c4" emissive="#ffd27a" /></mesh>)}
    <Glow lit={lit} y={0.12} intensity={0.4} distance={1.2} />
  </group>;
}

function TeaLights({ lit }: { lit: boolean }) {
  const mats = useFlicker(lit);
  return <group>
    <mesh position={[0, 0.01, 0]}><cylinderGeometry args={[0.2, 0.2, 0.02, 20]} /><meshStandardMaterial color="#d9c8a8" /></mesh>
    {[[-0.09, -0.04], [0.08, -0.06], [0, 0.09]].map(([x, z], i) => <group key={i} position={[x, 0.02, z]}>
      <mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.04, 0.04, 0.04, 14]} /><meshStandardMaterial color="#d9dde1" metalness={0.6} /></mesh>
      <mesh position={[0, 0.041, 0]}><cylinderGeometry args={[0.036, 0.036, 0.004, 14]} /><meshStandardMaterial color="#fffaf0" /></mesh>
      {lit && <mesh position={[0, 0.065, 0]}><coneGeometry args={[0.009, 0.035, 8]} /><meshStandardMaterial ref={el => { if (el) mats.current[i] = el; }} color="#ffd27a" emissive="#ffb347" /></mesh>}
    </group>)}
    <Glow lit={lit} y={0.1} intensity={0.45} distance={1.4} />
  </group>;
}

function GlowMushrooms({ lit }: { lit: boolean }) {
  const caps = [[0, 0.16, 0, 0.07, '#9ff0e0'], [0.09, 0.1, 0.05, 0.05, '#c6a8ff'], [-0.08, 0.08, 0.06, 0.04, '#9ff0e0'], [0.03, 0.06, -0.08, 0.035, '#ffd0f0']] as const;
  return <group>
    <mesh position={[0, 0.02, 0]} scale={[1, 0.3, 1]}><sphereGeometry args={[0.16, 12, 8]} /><meshStandardMaterial color="#5f8a4a" /></mesh>
    {caps.map(([x, h, z, r, c], i) => <group key={i} position={[x, 0, z]}>
      <mesh position={[0, h / 2, 0]}><cylinderGeometry args={[r * 0.25, r * 0.3, h, 8]} /><meshStandardMaterial color="#f4efe2" /></mesh>
      <mesh position={[0, h, 0]}><sphereGeometry args={[r, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color={c} emissive={c} emissiveIntensity={lit ? 0.9 : 0} /></mesh>
    </group>)}
    <Glow lit={lit} color="#9ff0e0" y={0.15} intensity={0.35} distance={1.2} />
  </group>;
}

function SolarStake({ lit }: { lit: boolean }) {
  return <group>
    <mesh position={[0, 0.18, 0]}><cylinderGeometry args={[0.012, 0.012, 0.36, 6]} /><meshStandardMaterial color="#2b2b2e" /></mesh>
    <mesh position={[0, 0.38, 0]}><sphereGeometry args={[0.055, 14, 10]} /><meshStandardMaterial color="#fff6d8" emissive="#ffd27a" emissiveIntensity={lit ? 1.2 : 0} transparent opacity={0.9} /></mesh>
    <mesh position={[0, 0.43, 0]}><cylinderGeometry args={[0.06, 0.06, 0.02, 12]} /><meshStandardMaterial color="#2b2b2e" /></mesh>
    <Glow lit={lit} y={0.38} intensity={0.35} distance={1.4} />
  </group>;
}

function PaperLanternMini({ lit }: { lit: boolean }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => { if (ref.current) ref.current.rotation.z = Math.sin(clock.elapsedTime * 1.2) * 0.05; });
  return <group>
    <mesh position={[0, 0.4, 0]}><cylinderGeometry args={[0.012, 0.015, 0.8, 6]} /><meshStandardMaterial color="#6b4c33" /></mesh>
    <mesh position={[0.1, 0.8, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.01, 0.01, 0.2, 6]} /><meshStandardMaterial color="#6b4c33" /></mesh>
    <group ref={ref} position={[0.2, 0.8, 0]}>
      <mesh position={[0, -0.03, 0]}><cylinderGeometry args={[0.003, 0.003, 0.06, 4]} /><meshStandardMaterial color="#3b2a1d" /></mesh>
      <mesh position={[0, -0.14, 0]} scale={[1, 1.15, 1]}><sphereGeometry args={[0.08, 14, 10]} /><meshStandardMaterial color="#fff1dc" emissive="#ffc46b" emissiveIntensity={lit ? 0.9 : 0} transparent opacity={0.92} /></mesh>
      {[-0.06, 0, 0.06].map(y => <mesh key={y} position={[0, -0.14 + y, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.08 * Math.cos(y * 6), 0.003, 4, 18]} /><meshStandardMaterial color="#c98a45" /></mesh>)}
      <Glow lit={lit} y={-0.14} intensity={0.4} distance={1.5} />
    </group>
  </group>;
}

function ShellLamp({ lit }: { lit: boolean }) {
  return <group>
    <mesh position={[0, 0.03, 0]}><cylinderGeometry args={[0.09, 0.1, 0.06, 16]} /><meshStandardMaterial color="#c9a879" /></mesh>
    <group position={[0, 0.06, 0]} rotation={[-0.3, 0, 0]}>
      {Array.from({ length: 7 }, (_, i) => <mesh key={i} position={[(i - 3) * 0.025, 0.06 - Math.abs(i - 3) * 0.008, 0]} rotation={[0, 0, (i - 3) * 0.25]} scale={[0.35, 1, 0.3]}><sphereGeometry args={[0.08, 10, 8]} /><meshStandardMaterial color={i % 2 ? '#ffd9c8' : '#fff2dc'} emissive="#ffc8a0" emissiveIntensity={lit ? 0.6 : 0} /></mesh>)}
    </group>
    <Glow lit={lit} color="#ffc8a0" y={0.12} intensity={0.35} distance={1.2} />
  </group>;
}

export function SmallLight({ kind, lit }: { kind: string; lit: boolean }) {
  switch (kind) {
    case 'fairy_jar': return <FairyJar lit={lit} />;
    case 'tea_lights': return <TeaLights lit={lit} />;
    case 'glow_mushrooms': return <GlowMushrooms lit={lit} />;
    case 'solar_stake': return <SolarStake lit={lit} />;
    case 'paper_lantern_mini': return <PaperLanternMini lit={lit} />;
    case 'shell_lamp': return <ShellLamp lit={lit} />;
    default: return null;
  }
}

/** Raked-sand rock garden with moss and three stones. */
function ZenGarden() {
  return <group>
    <mesh position={[0, 0.05, 0]}><boxGeometry args={[2.2, 0.1, 1.6]} /><meshStandardMaterial color="#8a6544" /></mesh>
    <mesh position={[0, 0.101, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[2.05, 1.45]} /><meshStandardMaterial color="#efe6d2" /></mesh>
    {Array.from({ length: 9 }, (_, i) => <mesh key={i} position={[0, 0.103, -0.6 + i * 0.15]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[2.0, 0.012]} /><meshBasicMaterial color="#d9ccb0" /></mesh>)}
    {[[-0.5, -0.2, 0.2], [0.35, 0.25, 0.15], [0.6, -0.35, 0.1]].map(([x, z, r], i) => <group key={i} position={[x, 0.1, z]}>
      <mesh scale={[1.3, 0.8, 1]}><dodecahedronGeometry args={[r, 0]} /><meshStandardMaterial color="#7d8579" flatShading /></mesh>
      {[1.4, 1.8, 2.2].map(k => <mesh key={k} position={[0, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[r * k, r * k + 0.012, 28]} /><meshBasicMaterial color="#d9ccb0" /></mesh>)}
    </group>)}
    <mesh position={[-0.85, 0.12, 0.55]} scale={[1.6, 0.3, 1]}><sphereGeometry args={[0.15, 12, 8]} /><meshStandardMaterial color="#6f9a4f" /></mesh>
  </group>;
}

function SteppingStones() {
  return <group>{Array.from({ length: 6 }, (_, i) => <mesh key={i} position={[Math.sin(i * 0.9) * 0.18, 0.025, -1.25 + i * 0.5]} rotation={[0, i * 0.7, 0]} scale={[1, 0.25, 0.8]}><cylinderGeometry args={[0.2, 0.22, 0.1, 9]} /><meshStandardMaterial color={i % 2 ? '#a9ad9f' : '#b8bcae'} flatShading /></mesh>)}</group>;
}

/** Bamboo deer-scarer: a tube slowly fills, tips, clacks on the stone and pours into the basin. */
function ShishiOdoshi() {
  const arm = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    // Slowly tilts as it fills (spout end rising), then tips down into the basin and clacks back.
    const p = (clock.elapsedTime % 5) / 5;
    if (arm.current) arm.current.rotation.z = p < 0.85 ? 0.22 - p * 0.1 : 0.22 - 0.085 - Math.sin(((p - 0.85) / 0.15) * Math.PI) * 0.6;
  });
  return <group>
    {/* Stone basin under the tipping end (+x) */}
    <mesh position={[0.5, 0.12, 0]}><cylinderGeometry args={[0.3, 0.34, 0.24, 18]} /><meshStandardMaterial color="#7d8579" flatShading /></mesh>
    <mesh position={[0.5, 0.245, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.25, 18]} /><meshStandardMaterial color="#8fd0c8" roughness={0.1} /></mesh>
    {/* Two posts holding the pivot */}
    {[-0.08, 0.08].map(z => <mesh key={z} position={[0, 0.3, z]}><cylinderGeometry args={[0.022, 0.022, 0.6, 8]} /><meshStandardMaterial color="#8db85a" /></mesh>)}
    <mesh position={[0, 0.58, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.012, 0.012, 0.2, 6]} /><meshStandardMaterial color="#6b4c33" /></mesh>
    {/* Rocking bamboo tube, pivoting between the posts */}
    <group ref={arm} position={[0, 0.58, 0]}>
      <mesh position={[0.12, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.045, 0.045, 0.62, 10]} /><meshStandardMaterial color="#9cc46a" /></mesh>
      <mesh position={[-0.19, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.047, 0.047, 0.02, 10]} /><meshStandardMaterial color="#7aa54a" /></mesh>
    </group>
    {/* Water feed: a tall post with a bamboo spout pointing at the open end of the tube */}
    <mesh position={[0.62, 0.55, 0.18]}><cylinderGeometry args={[0.03, 0.03, 1.1, 8]} /><meshStandardMaterial color="#7aa54a" /></mesh>
    <mesh position={[0.56, 1.0, 0.1]} rotation={[0.9, 0, 0.45]}><cylinderGeometry args={[0.022, 0.022, 0.24, 8]} /><meshStandardMaterial color="#8db85a" /></mesh>
  </group>;
}

function HerbPlanter() {
  return <group>
    <mesh position={[0, 0.14, 0]}><boxGeometry args={[0.9, 0.28, 0.35]} /><meshStandardMaterial color="#b98a57" /></mesh>
    <mesh position={[0, 0.27, 0]}><boxGeometry args={[0.84, 0.03, 0.3]} /><meshStandardMaterial color="#4a3526" /></mesh>
    {Array.from({ length: 6 }, (_, i) => <group key={i} position={[-0.33 + i * 0.13, 0.28, (i % 2 ? 0.05 : -0.05)]}>
      {i < 3
        ? Array.from({ length: 5 }, (_, k) => <mesh key={k} position={[Math.cos(k) * 0.025, 0.12, Math.sin(k) * 0.025]}><cylinderGeometry args={[0.006, 0.006, 0.24, 4]} /><meshStandardMaterial color={k % 2 ? '#9b7fd1' : '#6f9a4f'} /></mesh>)
        : <mesh position={[0, 0.07, 0]} scale={[1, 0.8, 1]}><sphereGeometry args={[0.06, 10, 8]} /><meshStandardMaterial color="#5f8a4a" /></mesh>}
    </group>)}
  </group>;
}

export function HealingDecorItem({ kind }: { kind: string }) {
  switch (kind) {
    case 'zen_garden': return <ZenGarden />;
    case 'stepping_stones': return <SteppingStones />;
    case 'shishi_odoshi': return <ShishiOdoshi />;
    case 'herb_planter': return <HerbPlanter />;
    default: return null;
  }
}
