import React from 'react';
import * as THREE from 'three';
import { Text } from '@react-three/drei';
import { TABLE_SEATS } from '../services/tourism';
import { BikeRental, DiningTable, KioskShell, SnackBar, SouvenirShop } from './Tourists';

/**
 * 3D models for the tourism items: themed food stalls, dining tables, sunbeds and small guest tents.
 * <TourismProp itemId> draws the right one (or nothing for other items).
 */

const M = ({ c, r = 0.6, ...rest }: { c: string; r?: number; [k: string]: any }) => <meshStandardMaterial color={c} roughness={r} {...rest} />;
const WOOD = '#b98a57', DARK = '#8a6544', CREAM = '#fff6ea';

// ================================================================= food stalls

function Topper({ kind }: { kind: string }) {
  switch (kind) {
    case 'coconut_stand': return <group>
      <mesh><sphereGeometry args={[0.32, 18, 14]} /><M c="#7a4e2d" r={0.9} /></mesh>
      <mesh position={[0, 0.28, 0]}><cylinderGeometry args={[0.2, 0.2, 0.04, 16]} /><M c="#f6f0e0" /></mesh>
      <mesh position={[0.08, 0.5, 0]} rotation={[0, 0, -0.3]}><cylinderGeometry args={[0.02, 0.02, 0.5, 6]} /><M c="#ff8a7a" /></mesh>
    </group>;
    case 'mango_juice': return <group>
      <mesh scale={[1, 0.8, 0.75]}><sphereGeometry args={[0.32, 18, 14]} /><M c="#ffb020" r={0.4} /></mesh>
      <mesh position={[0.12, 0.2, 0]} scale={[1, 0.5, 0.75]}><sphereGeometry args={[0.18, 14, 10]} /><M c="#ff7a2f" r={0.4} /></mesh>
      <mesh position={[-0.05, 0.3, 0]} rotation={[0, 0, 0.6]}><boxGeometry args={[0.22, 0.03, 0.1]} /><M c="#4caf50" /></mesh>
    </group>;
    case 'bingsu_shop': return <group>
      <mesh position={[0, -0.05, 0]}><cylinderGeometry args={[0.36, 0.22, 0.22, 20]} /><M c="#7fd3ff" r={0.3} /></mesh>
      <mesh position={[0, 0.12, 0]}><sphereGeometry args={[0.33, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><M c="#ffffff" /></mesh>
      {[[0.12, 0.3, 0.1, '#ffb020'], [-0.12, 0.3, 0.05, '#ffb020'], [0, 0.4, -0.05, '#e8384f']].map(([x, y, z, c], i) => <mesh key={i} position={[x as number, y as number, z as number]}><boxGeometry args={[0.1, 0.1, 0.1]} /><M c={c as string} /></mesh>)}
    </group>;
    case 'chicken_skewer': return <group rotation={[0, 0, 0.5]}>
      <mesh><cylinderGeometry args={[0.02, 0.02, 0.9, 6]} /><M c="#e0c49a" /></mesh>
      {[-0.15, 0.05, 0.25].map(y => <mesh key={y} position={[0, y, 0]} scale={[1, 0.8, 1]}><sphereGeometry args={[0.13, 12, 10]} /><M c="#b5542c" r={0.5} /></mesh>)}
    </group>;
    case 'burger_shop': return <group>
      <mesh position={[0, -0.12, 0]}><cylinderGeometry args={[0.3, 0.28, 0.1, 20]} /><M c="#e0a15a" /></mesh>
      <mesh position={[0, -0.03, 0]}><cylinderGeometry args={[0.32, 0.32, 0.08, 20]} /><M c="#6b3a24" /></mesh>
      <mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.34, 0.34, 0.03, 20]} /><M c="#ffd23f" /></mesh>
      <mesh position={[0, 0.05, 0]}><cylinderGeometry args={[0.35, 0.35, 0.03, 20]} /><M c="#6ccf5a" /></mesh>
      <mesh position={[0, 0.08, 0]}><sphereGeometry args={[0.31, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><M c="#e0a15a" /></mesh>
    </group>;
    case 'padthai_shop': return <group>
      <mesh rotation={[Math.PI, 0, 0]}><sphereGeometry args={[0.36, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /><M c="#2b2f33" r={0.3} side={THREE.DoubleSide} /></mesh>
      <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.33, 20]} /><M c="#e8b45a" /></mesh>
      {[[0.1, 0.06], [-0.12, -0.05], [0.02, -0.12]].map(([x, z], i) => <mesh key={i} position={[x, 0.02, z]}><sphereGeometry args={[0.05, 8, 6]} /><M c="#ff8a7a" /></mesh>)}
      <mesh position={[0.28, 0.05, 0]} rotation={[0, 0, -0.4]}><boxGeometry args={[0.04, 0.04, 0.4]} /><M c="#c99a66" /></mesh>
    </group>;
    default: return null;
  }
}

const STALL_STYLE: Record<string, { sign: string; wall: string; signColor: string; awning: string[] }> = {
  coconut_stand: { sign: 'COCONUT', wall: '#c9e8c0', signColor: '#5c4934', awning: ['#6bbf59', '#fff6ea'] },
  mango_juice: { sign: 'MANGO JUICE', wall: '#ffe2a8', signColor: '#e07a1f', awning: ['#ffb020', '#fff6ea'] },
  bingsu_shop: { sign: 'BINGSU', wall: '#d6f0ff', signColor: '#4a8fc2', awning: ['#7fd3ff', '#ffffff'] },
  chicken_skewer: { sign: 'SATAY', wall: '#f6d1b0', signColor: '#a3402a', awning: ['#e0573c', '#fff6ea'] },
  burger_shop: { sign: 'BURGER', wall: '#ffe7a3', signColor: '#c0392b', awning: ['#e74c3c', '#ffd23f'] },
  padthai_shop: { sign: 'PAD THAI', wall: '#d9f2e6', signColor: '#2f7f73', awning: ['#2f7f73', '#ffd166'] },
};

export function FoodStall({ kind }: { kind: string }) {
  const style = STALL_STYLE[kind];
  if (!style) return null;
  return <group>
    <KioskShell {...style} />
    <group position={[0, 2.75, 0.1]}><Topper kind={kind} /></group>
    <group position={[-0.55, 1.15, 0.3]} scale={0.35}><Topper kind={kind} /></group>
  </group>;
}

// ================================================================= dining tables

function Stool({ y, c = '#6bbfae', r = 0.17 }: { y: number; c?: string; r?: number }) {
  return <group>
    <mesh position={[0, y - 0.03, 0]} castShadow><cylinderGeometry args={[r, r, 0.06, 14]} /><M c={c} /></mesh>
    <mesh position={[0, (y - 0.06) / 2, 0]}><cylinderGeometry args={[0.03, 0.03, Math.max(0.01, y - 0.06), 6]} /><M c={DARK} /></mesh>
  </group>;
}
const seatsOf = (kind: string) => TABLE_SEATS[kind] ?? [];
function SeatStools({ kind, c, r }: { kind: string; c?: string; r?: number }) {
  return <>{seatsOf(kind).map(([x, y, z], i) => <group key={i} position={[x, 0, z]}><Stool y={y} c={c} r={r} /></group>)}</>;
}
function Bench({ x = 0, z, w, y, c = WOOD }: { x?: number; z: number; w: number; y: number; c?: string }) {
  return <group position={[x, 0, z]}>
    <mesh position={[0, y - 0.03, 0]} castShadow><boxGeometry args={[w, 0.06, 0.28]} /><M c={c} /></mesh>
    {[-w / 2 + 0.1, w / 2 - 0.1].map(lx => <mesh key={lx} position={[lx, (y - 0.06) / 2, 0]}><boxGeometry args={[0.06, y - 0.06, 0.22]} /><M c={DARK} /></mesh>)}
  </group>;
}
function Parasol({ colors, h = 1.8, r = 0.95, thatch = false }: { colors: string[]; h?: number; r?: number; thatch?: boolean }) {
  return <group>
    <mesh position={[0, h / 2 + 0.3, 0]}><cylinderGeometry args={[0.025, 0.025, h, 6]} /><M c={thatch ? DARK : CREAM} /></mesh>
    {thatch
      ? <mesh position={[0, h + 0.25, 0]} castShadow><coneGeometry args={[r, 0.5, 12]} /><M c="#c9a86a" r={1} /></mesh>
      : Array.from({ length: 8 }, (_, i) => <mesh key={i} position={[0, h + 0.15, 0]} rotation={[0, (i * Math.PI) / 4, 0]} castShadow><coneGeometry args={[r, 0.35, 8, 1, true, 0, Math.PI / 4]} /><M c={colors[i % colors.length]} side={THREE.DoubleSide} /></mesh>)}
  </group>;
}
function Food({ y }: { y: number }) {
  return <group position={[0, y, 0]}>
    <mesh position={[0, 0.03, 0]}><cylinderGeometry args={[0.06, 0.07, 0.06, 10]} /><M c="#8fd3c7" /></mesh>
    <mesh position={[0, 0.09, 0]}><sphereGeometry args={[0.05, 8, 6]} /><M c="#ff8a7a" /></mesh>
  </group>;
}

export function TableModel({ kind }: { kind: string }) {
  switch (kind) {
    case 'table_bistro': return <group>
      <mesh position={[0, 0.7, 0]} castShadow><cylinderGeometry args={[0.32, 0.32, 0.04, 20]} /><M c="#f2f2f2" r={0.3} /></mesh>
      <mesh position={[0, 0.35, 0]}><cylinderGeometry args={[0.03, 0.03, 0.7, 6]} /><M c="#2b2f33" /></mesh>
      <mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.18, 0.18, 0.03, 12]} /><M c="#2b2f33" /></mesh>
      <SeatStools kind={kind} c="#2b2f33" r={0.15} />
      <Food y={0.72} />
    </group>;
    case 'table_long_picnic': return <group>
      <mesh position={[0, 0.7, 0]} castShadow><boxGeometry args={[2.0, 0.06, 0.7]} /><M c={WOOD} /></mesh>
      {[-0.85, 0.85].map(x => <mesh key={x} position={[x, 0.35, 0]}><boxGeometry args={[0.06, 0.7, 0.5]} /><M c={DARK} /></mesh>)}
      <Bench z={-0.6} w={2.0} y={0.42} /><Bench z={0.6} w={2.0} y={0.42} />
      <Food y={0.73} />
    </group>;
    case 'table_bamboo': return <group>
      <mesh position={[0, 0.66, 0]} castShadow><boxGeometry args={[0.95, 0.05, 0.95]} /><M c="#d8c27a" /></mesh>
      {Array.from({ length: 7 }, (_, i) => <mesh key={i} position={[-0.42 + i * 0.14, 0.695, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.025, 0.025, 0.95, 6]} /><M c="#b9a050" /></mesh>)}
      {[[-0.4, -0.4], [0.4, -0.4], [-0.4, 0.4], [0.4, 0.4]].map(([x, z]) => <mesh key={`${x}${z}`} position={[x, 0.33, z]}><cylinderGeometry args={[0.035, 0.035, 0.66, 6]} /><M c="#b9a050" /></mesh>)}
      <SeatStools kind={kind} c="#d8c27a" />
      <Food y={0.72} />
    </group>;
    case 'table_low_korean': return <group>
      {/* Pyeongsang platform with a low table and floor cushions */}
      <mesh position={[0, 0.13, 0]} castShadow receiveShadow><boxGeometry args={[1.8, 0.26, 1.8]} /><M c="#c99a66" /></mesh>
      <mesh position={[0, 0.27, 0]}><boxGeometry args={[1.85, 0.02, 1.85]} /><M c="#e8d3a6" /></mesh>
      <mesh position={[0, 0.48, 0]} castShadow><boxGeometry args={[0.7, 0.05, 0.7]} /><M c="#8a4f2d" /></mesh>
      {[[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]].map(([x, z]) => <mesh key={`${x}${z}`} position={[x, 0.37, z]}><boxGeometry args={[0.05, 0.18, 0.05]} /><M c="#6b3a24" /></mesh>)}
      {seatsOf(kind).map(([x, , z], i) => <mesh key={i} position={[x, 0.3, z]}><boxGeometry args={[0.34, 0.05, 0.34]} /><M c={['#e05a5a', '#5a8fe0', '#e0b85a', '#5ab37a'][i % 4]} /></mesh>)}
      <Food y={0.5} />
    </group>;
    case 'table_bar_high': return <group>
      <mesh position={[0, 1.08, 0]} castShadow><boxGeometry args={[1.8, 0.06, 0.4]} /><M c={WOOD} /></mesh>
      {[-0.8, 0.8].map(x => <mesh key={x} position={[x, 0.54, 0]}><boxGeometry args={[0.08, 1.08, 0.3]} /><M c={DARK} /></mesh>)}
      <SeatStools kind={kind} c="#2f7f73" r={0.14} />
      {[-0.6, 0, 0.6].map(x => <mesh key={x} position={[x, 1.17, -0.05]}><cylinderGeometry args={[0.04, 0.03, 0.12, 10]} /><M c="#ffb020" transparent opacity={0.8} /></mesh>)}
    </group>;
    case 'table_spool': return <group>
      <mesh position={[0, 0.62, 0]} castShadow><cylinderGeometry args={[0.55, 0.55, 0.08, 20]} /><M c={WOOD} /></mesh>
      <mesh position={[0, 0.33, 0]}><cylinderGeometry args={[0.22, 0.22, 0.5, 14]} /><M c="#c9a07a" /></mesh>
      <mesh position={[0, 0.04, 0]}><cylinderGeometry args={[0.55, 0.55, 0.08, 20]} /><M c={WOOD} /></mesh>
      {seatsOf(kind).map(([x, y, z], i) => <mesh key={i} position={[x, y / 2, z]} castShadow><cylinderGeometry args={[0.17, 0.19, y, 12]} /><M c="#a0764e" r={0.9} /></mesh>)}
      <Food y={0.66} />
    </group>;
    case 'table_thatch': return <group>
      <mesh position={[0, 0.64, 0]} castShadow><cylinderGeometry args={[0.5, 0.5, 0.06, 20]} /><M c={WOOD} /></mesh>
      <SeatStools kind={kind} c={WOOD} />
      <Parasol colors={[]} thatch h={1.9} r={1.1} />
      <Food y={0.67} />
    </group>;
    case 'table_family': return <group>
      <mesh position={[0, 0.7, 0]} castShadow><boxGeometry args={[2.5, 0.06, 0.85]} /><M c="#f6efe2" /></mesh>
      <mesh position={[0, 0.735, 0]}><boxGeometry args={[2.5, 0.01, 0.3]} /><M c="#7fd3c7" /></mesh>
      {[[-1.1, -0.3], [1.1, -0.3], [-1.1, 0.3], [1.1, 0.3]].map(([x, z]) => <mesh key={`${x}${z}`} position={[x, 0.35, z]}><boxGeometry args={[0.06, 0.7, 0.06]} /><M c={DARK} /></mesh>)}
      <Bench z={-0.65} w={2.4} y={0.42} c="#9fd6c9" /><Bench z={0.65} w={2.4} y={0.42} c="#9fd6c9" />
      {[-0.6, 0.6].map(x => <group key={x} position={[x, 0, 0]}><Food y={0.73} /></group>)}
    </group>;
    case 'table_heart': return <group>
      <group position={[0, 0.66, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <mesh castShadow>
          <extrudeGeometry args={[(() => { const s = new THREE.Shape(); s.moveTo(0, -0.38); s.bezierCurveTo(-0.55, 0.0, -0.3, 0.42, 0, 0.18); s.bezierCurveTo(0.3, 0.42, 0.55, 0.0, 0, -0.38); return s; })(), { depth: 0.05, bevelEnabled: false }]} />
          <M c="#ff9eb8" />
        </mesh>
      </group>
      <mesh position={[0, 0.33, 0]}><cylinderGeometry args={[0.04, 0.04, 0.66, 6]} /><M c={CREAM} /></mesh>
      <SeatStools kind={kind} c="#ff9eb8" />
      <mesh position={[0, 0.74, 0]}><cylinderGeometry args={[0.03, 0.03, 0.12, 8]} /><M c="#fff6ea" emissive="#ffcc80" emissiveIntensity={0.6} /></mesh>
    </group>;
    default: return null;
  }
}

// ================================================================= sunbeds

function Lounger({ frame, cushion, back = 0.55, w = 0.7, y = 0.28 }: { frame: string; cushion: string; back?: number; w?: number; y?: number }) {
  return <group>
    <mesh position={[0, y - 0.04, 0.15]} castShadow><boxGeometry args={[w, 0.06, 1.0]} /><M c={frame} /></mesh>
    <mesh position={[0, y, 0.15]}><boxGeometry args={[w - 0.08, 0.05, 0.95]} /><M c={cushion} /></mesh>
    <group position={[0, y, -0.35]} rotation={[back, 0, 0]}>
      <mesh position={[0, 0, -0.35]} castShadow><boxGeometry args={[w, 0.06, 0.7]} /><M c={frame} /></mesh>
      <mesh position={[0, 0.04, -0.35]}><boxGeometry args={[w - 0.08, 0.05, 0.65]} /><M c={cushion} /></mesh>
    </group>
    {[[-w / 2 + 0.05, 0.55], [w / 2 - 0.05, 0.55], [-w / 2 + 0.05, -0.3], [w / 2 - 0.05, -0.3]].map(([x, z]) => <mesh key={`${x}${z}`} position={[x, (y - 0.07) / 2, z]}><boxGeometry args={[0.05, y - 0.07, 0.05]} /><M c={frame} /></mesh>)}
  </group>;
}

export function SunbedModel({ kind }: { kind: string }) {
  switch (kind) {
    case 'sunbed_teak': return <Lounger frame="#9c6b3f" cushion="#f6efe2" />;
    case 'sunbed_stripe': return <group>
      {/* Folding wooden deck chair with striped canvas */}
      {[-0.32, 0.32].map(x => <group key={x}>
        <mesh position={[x, 0.35, 0.05]} rotation={[0.9, 0, 0]}><boxGeometry args={[0.04, 0.04, 1.0]} /><M c={WOOD} /></mesh>
        <mesh position={[x, 0.25, 0.1]} rotation={[-0.6, 0, 0]}><boxGeometry args={[0.04, 0.04, 0.7]} /><M c={WOOD} /></mesh>
      </group>)}
      {Array.from({ length: 5 }, (_, i) => <mesh key={i} position={[-0.24 + i * 0.12, 0.33, 0]} rotation={[0.9, 0, 0]}><boxGeometry args={[0.12, 0.01, 0.9]} /><M c={i % 2 ? '#ffffff' : '#4a8fc2'} side={THREE.DoubleSide} /></mesh>)}
    </group>;
    case 'sunbed_rattan': return <group>
      <Lounger frame="#c9a06a" cushion="#e9e2d0" y={0.32} />
      <mesh position={[0, 0.16, 0.15]}><boxGeometry args={[0.72, 0.28, 1.0]} /><M c="#c9a06a" r={1} /></mesh>
    </group>;
    case 'sunbed_double': return <group>
      {[-0.42, 0.42].map(x => <group key={x} position={[x, 0, 0]}><Lounger frame="#f6f6f6" cushion={x < 0 ? '#7fd3c7' : '#ffb3c7'} y={0.3} /></group>)}
      <mesh position={[0, 0.25, 0.4]}><cylinderGeometry args={[0.14, 0.14, 0.04, 14]} /><M c={WOOD} /></mesh>
    </group>;
    case 'sunbed_canopy': return <group>
      <Lounger frame="#f6f6f6" cushion="#ffffff" y={0.35} w={0.9} />
      {[[-0.5, -0.55], [0.5, -0.55], [-0.5, 0.7], [0.5, 0.7]].map(([x, z]) => <mesh key={`${x}${z}`} position={[x, 0.95, z]}><cylinderGeometry args={[0.025, 0.025, 1.9, 6]} /><M c={WOOD} /></mesh>)}
      <mesh position={[0, 1.9, 0.07]} castShadow><boxGeometry args={[1.1, 0.04, 1.35]} /><M c="#f6efe2" /></mesh>
      {[-0.52, 0.52].map(x => <mesh key={x} position={[x, 1.4, 0.07]}><planeGeometry args={[0.02, 1.0]} /><M c="#ffffff" transparent opacity={0.7} side={THREE.DoubleSide} /></mesh>)}
      {[-0.55, 0.55].map(x => <mesh key={`c${x}`} position={[x, 1.35, 0.07]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[1.3, 1.0]} /><M c="#ffffff" transparent opacity={0.45} side={THREE.DoubleSide} /></mesh>)}
    </group>;
    default: return null;
  }
}

// ================================================================= small guest tents

export function GuestTent({ kind }: { kind: string }) {
  switch (kind) {
    case 'tent_dome': return <group>
      <mesh position={[0, 0, 0]} scale={[1, 0.75, 1]} castShadow><sphereGeometry args={[0.9, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><M c="#ff9e57" side={THREE.DoubleSide} /></mesh>
      <mesh position={[0, 0.3, 0.86]}><circleGeometry args={[0.32, 16, 0, Math.PI]} /><M c="#8a4a20" /></mesh>
      {[0, Math.PI / 2].map(r => <mesh key={r} rotation={[0, r, 0]} scale={[1, 0.75, 1]}><torusGeometry args={[0.9, 0.015, 6, 24, Math.PI]} /><M c="#2b2f33" /></mesh>)}
    </group>;
    case 'tent_aframe': return <group>
      {[-1, 1].map(side => <mesh key={side} position={[side * 0.4, 0.55, 0]} rotation={[0, 0, side * -0.62]} castShadow><boxGeometry args={[0.03, 1.35, 1.6]} /><M c="#7fbf8a" side={THREE.DoubleSide} /></mesh>)}
      <mesh position={[0, 0.5, -0.8]}><coneGeometry args={[0.8, 1.1, 3]} /><M c="#6aa877" /></mesh>
      <mesh position={[0, 0.35, 0.8]} rotation={[0, Math.PI, 0]}><coneGeometry args={[0.45, 0.7, 3]} /><M c="#3f6b48" /></mesh>
    </group>;
    case 'tent_teepee': return <group>
      <mesh position={[0, 1.0, 0]} castShadow><coneGeometry args={[0.85, 2.0, 10, 1, true]} /><M c="#f3e6cc" side={THREE.DoubleSide} /></mesh>
      {[0.5, 0.75].map(y => <mesh key={y} position={[0, y, 0]}><cylinderGeometry args={[0.85 * (1 - y / 2) + 0.005, 0.85 * (1 - y / 2) + 0.005 + 0.06, 0.06, 10, 1, true]} /><M c="#e0573c" side={THREE.DoubleSide} /></mesh>)}
      {Array.from({ length: 5 }, (_, i) => <mesh key={i} position={[Math.sin(i * 1.26) * 0.08, 2.1, Math.cos(i * 1.26) * 0.08]} rotation={[Math.cos(i * 1.26) * 0.2, 0, -Math.sin(i * 1.26) * 0.2]}><cylinderGeometry args={[0.02, 0.02, 0.4, 5]} /><M c={DARK} /></mesh>)}
      <mesh position={[0, 0.35, 0.68]} rotation={[-0.4, 0, 0]}><circleGeometry args={[0.28, 3]} /><M c="#8a6544" /></mesh>
    </group>;
    case 'tent_safari': return <group>
      <mesh position={[0, 0.02, 0.1]} receiveShadow><boxGeometry args={[1.8, 0.04, 2.0]} /><M c={WOOD} /></mesh>
      <mesh position={[0, 0.55, 0]} castShadow><boxGeometry args={[1.5, 1.0, 1.5]} /><M c="#d9c9a3" /></mesh>
      {[-1, 1].map(side => <mesh key={side} position={[side * 0.42, 1.25, 0]} rotation={[0, 0, side * -0.9]}><boxGeometry args={[0.03, 1.05, 1.7]} /><M c="#c4b182" /></mesh>)}
      <mesh position={[0, 0.5, 0.76]}><planeGeometry args={[0.6, 0.85]} /><M c="#6b5a3a" /></mesh>
      <mesh position={[0, 1.15, 1.0]} rotation={[0.45, 0, 0]}><boxGeometry args={[1.5, 0.03, 0.6]} /><M c="#c4b182" /></mesh>
    </group>;
    case 'tent_bell': return <group>
      <mesh position={[0, 0.4, 0]} castShadow><cylinderGeometry args={[1.05, 1.05, 0.8, 24, 1, true]} /><M c="#fbf6ec" side={THREE.DoubleSide} /></mesh>
      <mesh position={[0, 1.25, 0]} castShadow><coneGeometry args={[1.12, 0.95, 24, 1, true]} /><M c="#fbf6ec" side={THREE.DoubleSide} /></mesh>
      <mesh position={[0, 1.85, 0]}><cylinderGeometry args={[0.03, 0.03, 0.4, 6]} /><M c={DARK} /></mesh>
      <mesh position={[0, 0.45, 1.04]}><planeGeometry args={[0.6, 0.9]} /><M c="#ffe7b8" emissive="#ffcc80" emissiveIntensity={0.35} /></mesh>
      <Text position={[0, 0.98, 1.05]} fontSize={0.12} color="#b0563c">GLAMPING</Text>
    </group>;
    case 'tent_bubble': return <group>
      <mesh position={[0, 0.85, 0]}><sphereGeometry args={[0.95, 24, 16]} /><meshPhysicalMaterial color="#e8f7ff" transparent opacity={0.28} roughness={0.05} side={THREE.DoubleSide} /></mesh>
      <mesh position={[0, 0.12, 0]}><cylinderGeometry args={[0.9, 0.9, 0.24, 24]} /><M c="#f6efe2" /></mesh>
      <mesh position={[0, 0.3, 0]}><boxGeometry args={[1.1, 0.14, 0.75]} /><M c="#ffffff" /></mesh>
      <mesh position={[0, 0.4, -0.3]}><boxGeometry args={[0.5, 0.08, 0.18]} /><M c="#b89cff" /></mesh>
      <mesh position={[0.55, 0.85, 0.75]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.2, 0.2, 0.2, 12]} /><M c="#e8f7ff" transparent opacity={0.4} /></mesh>
    </group>;
    default: return null;
  }
}

const IDS = new Set<string>([
  'snack_bar', 'souvenir_shop', 'bike_rental', 'dining_table',
  ...Object.keys(STALL_STYLE),
  'table_bistro', 'table_long_picnic', 'table_bamboo', 'table_low_korean', 'table_bar_high', 'table_spool', 'table_thatch', 'table_family', 'table_heart',
  'sunbed_teak', 'sunbed_stripe', 'sunbed_rattan', 'sunbed_double', 'sunbed_canopy',
  'tent_dome', 'tent_aframe', 'tent_teepee', 'tent_safari', 'tent_bell', 'tent_bubble',
]);
export const isTourismProp = (itemId: string) => IDS.has(itemId);

export function TourismProp({ itemId }: { itemId: string }) {
  if (!IDS.has(itemId)) return null;
  if (itemId === 'snack_bar') return <SnackBar />;
  if (itemId === 'souvenir_shop') return <SouvenirShop />;
  if (itemId === 'bike_rental') return <BikeRental />;
  if (itemId === 'dining_table') return <DiningTable />;
  if (STALL_STYLE[itemId]) return <FoodStall kind={itemId} />;
  if (itemId.startsWith('table_')) return <TableModel kind={itemId} />;
  if (itemId.startsWith('sunbed_')) return <SunbedModel kind={itemId} />;
  return <GuestTent kind={itemId} />;
}
