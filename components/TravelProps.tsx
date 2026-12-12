import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { RoundedBox } from '@react-three/drei';
import DecorLight from './DecorLight';
import { ICEBOX_DRINKS } from '../services/iceboxDrinks';

/** Signature pieces for each travel island. Origin = ground, front = +z. */
export const TRAVEL_PROP_IDS = ['pony_cart', 'beach_beanbags', 'mosaic_lamps', 'tulip_tea_set', 'blue_door_wall', 'amphora_trio', 'dhoni_boat', 'sandbar_dinner', 'tiki_statue', 'shave_ice_cart', 'turf_house', 'seal_rock', 'tuk_tuk', 'camel_rest', 'ice_cave_arch', 'bbq_grill', 'ice_box'];
export const TRAVEL_LIGHT_IDS = ['mosaic_lamps', 'sandbar_dinner', 'bbq_grill'];

export const DEFAULT_ICEBOX = ['tamarind', 'beer', 'cola', 'coconut_water'];
const M = (c: string, r = 0.7, extra: Record<string, unknown> = {}) => <meshStandardMaterial color={c} roughness={r} {...extra} />;

/** Gili: a little pony cart with a striped canopy and bells (islands without cars use these). */
function PonyCart() {
  return <group>
    <group position={[0, 0, -0.6]}>
      <RoundedBox args={[1.2, 0.35, 1.3]} radius={0.06} smoothness={2} position={[0, 0.75, 0]}>{M('#2f7d6d')}</RoundedBox>
      <mesh position={[0, 1.0, -0.2]}><boxGeometry args={[1.1, 0.1, 0.8]} />{M('#ffe39a')}</mesh>
      {[-1, 1].map(s => <group key={s} position={[s * 0.68, 0.55, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[0.42, 0.04, 6, 20]} />{M('#8a5a34')}</mesh>
        {[0, 1, 2, 3].map(k => <mesh key={k} rotation={[k * Math.PI / 4, 0, 0]}><boxGeometry args={[0.03, 0.82, 0.03]} />{M('#8a5a34')}</mesh>)}
      </group>)}
      {[-1, 1].flatMap(sx => [-1, 1].map(sz => <mesh key={`${sx}${sz}`} position={[sx * 0.55, 1.35, sz * 0.55]}><cylinderGeometry args={[0.025, 0.025, 0.7, 5]} />{M('#d9c3a0')}</mesh>))}
      <mesh position={[0, 1.72, 0]} scale={[1, 0.35, 1]}><sphereGeometry args={[0.85, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2]} />{M('#ff7a6a', 0.8, { side: THREE.DoubleSide })}</mesh>
      {[-0.3, 0.3].map(x => <mesh key={x} position={[x, 0.85, 0.95]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.025, 0.025, 1.4, 5]} />{M('#8a5a34')}</mesh>)}
    </group>
    {/* Pony */}
    <group position={[0, 0, 1.1]}>
      <mesh position={[0, 0.85, 0]} scale={[0.75, 0.75, 1.3]}><sphereGeometry args={[0.38, 14, 10]} />{M('#c89a6a')}</mesh>
      {[-1, 1].flatMap(sx => [-1, 1].map(sz => <mesh key={`${sx}${sz}`} position={[sx * 0.16, 0.38, sz * 0.3]}><cylinderGeometry args={[0.055, 0.05, 0.7, 6]} />{M('#b5875a')}</mesh>))}
      <mesh position={[0, 1.25, 0.42]} rotation={[0.5, 0, 0]}><cylinderGeometry args={[0.12, 0.16, 0.5, 8]} />{M('#c89a6a')}</mesh>
      <mesh position={[0, 1.45, 0.62]} rotation={[1.2, 0, 0]} scale={[0.8, 1, 0.9]}><capsuleGeometry args={[0.12, 0.25, 4, 8]} />{M('#c89a6a')}</mesh>
      {[-1, 1].map(s => <mesh key={s} position={[s * 0.07, 1.62, 0.5]}><coneGeometry args={[0.04, 0.12, 5]} />{M('#b5875a')}</mesh>)}
      <mesh position={[0, 1.4, 0.35]} rotation={[0.5, 0, 0]} scale={[0.3, 1, 1]}><boxGeometry args={[0.15, 0.5, 0.35]} />{M('#5a3a24')}</mesh>
      <mesh position={[0, 1.38, 0.66]}><sphereGeometry args={[0.06, 8, 6]} />{M('#ff6f91')}</mesh>
      <mesh position={[0, 0.85, -0.55]} rotation={[-0.6, 0, 0]}><coneGeometry args={[0.08, 0.45, 6]} />{M('#5a3a24')}</mesh>
    </group>
  </group>;
}

function BeachBeanbags() {
  return <group>
    {[['#ff7a6a', -0.9, 0.2], ['#ffd45a', 0, -0.1], ['#7fd3c4', 0.9, 0.2]].map(([c, x, z], i) => <group key={i} position={[x as number, 0, z as number]} rotation={[0, (i - 1) * 0.3, 0]}>
      <mesh position={[0, 0.25, 0]} scale={[1, 0.55, 1.1]}><sphereGeometry args={[0.45, 16, 10]} />{M(c as string, 0.95)}</mesh>
      <mesh position={[0, 0.45, -0.3]} scale={[1, 0.8, 0.5]}><sphereGeometry args={[0.38, 14, 10]} />{M(c as string, 0.95)}</mesh>
    </group>)}
    <mesh position={[0, 0.01, 0.9]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.35, 16]} />{M('#d9b27a')}</mesh>
  </group>;
}

/** Antalya: a cluster of colourful mosaic glass lamps hanging from a brass stand. */
function MosaicLamps({ lit }: { lit: boolean }) {
  const lamps = [[-0.35, 1.5, '#e0338c'], [0.3, 1.65, '#2f6fd0'], [0, 1.25, '#ffb347'], [-0.15, 1.85, '#3fbf7f'], [0.4, 1.3, '#b58cff']] as const;
  return <group>
    <mesh position={[0, 0.06, 0]}><cylinderGeometry args={[0.3, 0.35, 0.1, 16]} />{M('#b8893a', 0.3, { metalness: 0.7 })}</mesh>
    <mesh position={[0, 1.05, 0]}><cylinderGeometry args={[0.03, 0.03, 2.0, 8]} />{M('#b8893a', 0.3, { metalness: 0.7 })}</mesh>
    {lamps.map(([x, y, c], i) => <group key={i} position={[x, y, (i % 2 ? 0.15 : -0.1)]}>
      <mesh position={[0, 0.2, 0]}><cylinderGeometry args={[0.004, 0.004, 0.3, 4]} />{M('#6b4a2c')}</mesh>
      <mesh scale={[1, 1.2, 1]}><sphereGeometry args={[0.13, 12, 10]} /><meshStandardMaterial color={c} emissive={c} emissiveIntensity={lit ? 1.1 : 0.05} roughness={0.3} /></mesh>
      {[0, 1, 2, 3, 4, 5].map(k => <mesh key={k} position={[Math.cos(k) * 0.12, (k % 3 - 1) * 0.06, Math.sin(k) * 0.12]}><sphereGeometry args={[0.022, 6, 4]} /><meshStandardMaterial color="#ffffff" emissive="#fff3c4" emissiveIntensity={lit ? 1.4 : 0} /></mesh>)}
      <mesh position={[0, 0.16, 0]}><coneGeometry args={[0.06, 0.08, 8]} />{M('#b8893a', 0.3, { metalness: 0.7 })}</mesh>
    </group>)}
    <mesh position={[0, 2.08, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.02, 0.02, 1.0, 6]} />{M('#b8893a', 0.3, { metalness: 0.7 })}</mesh>
    {lit && <DecorLight position={[0, 1.5, 0]} color="#ffb36b" intensity={1.0} distance={3.5} />}
  </group>;
}

/** Antalya: low brass tray table with tulip tea glasses and a double teapot. */
function TulipTeaSet() {
  return <group>
    <mesh position={[0, 0.3, 0]}><cylinderGeometry args={[0.45, 0.45, 0.03, 24]} />{M('#c9a050', 0.3, { metalness: 0.8 })}</mesh>
    {[0, 1, 2, 3, 4, 5].map(k => <mesh key={k} position={[Math.cos(k * 1.05) * 0.3, 0.15, Math.sin(k * 1.05) * 0.3]} rotation={[0, 0, 0.15]}><cylinderGeometry args={[0.015, 0.015, 0.3, 4]} />{M('#6b4a2c')}</mesh>)}
    {[0, 1, 2, 3].map(k => { const a = k * Math.PI / 2 + 0.4; return <group key={k} position={[Math.cos(a) * 0.28, 0.32, Math.sin(a) * 0.28]}>
      <mesh position={[0, 0.005, 0]}><cylinderGeometry args={[0.05, 0.05, 0.01, 12]} />{M('#ffffff')}</mesh>
      <mesh position={[0, 0.06, 0]} scale={[1, 1.4, 1]}><sphereGeometry args={[0.035, 10, 8]} /><meshStandardMaterial color="#c0392b" transparent opacity={0.85} roughness={0.1} /></mesh>
    </group>; })}
    <group position={[0, 0.32, 0]}>
      <mesh position={[0, 0.1, 0]}><cylinderGeometry args={[0.1, 0.12, 0.18, 14]} />{M('#d8dde2', 0.25, { metalness: 0.8 })}</mesh>
      <mesh position={[0, 0.27, 0]}><cylinderGeometry args={[0.07, 0.09, 0.14, 14]} />{M('#d8dde2', 0.25, { metalness: 0.8 })}</mesh>
      <mesh position={[0, 0.36, 0]}><sphereGeometry args={[0.025, 8, 6]} />{M('#d8dde2', 0.25, { metalness: 0.8 })}</mesh>
    </group>
    {[-0.75, 0.75].map(x => <mesh key={x} position={[x, 0.1, 0]} scale={[1, 0.5, 1]}><sphereGeometry args={[0.28, 14, 10]} />{M(x < 0 ? '#c0392b' : '#2f6fd0', 0.95)}</mesh>)}
  </group>;
}

/** Greece: a whitewashed wall with a blue arched door, shutters and bougainvillea spilling over the top. */
function BlueDoorWall() {
  return <group>
    <mesh position={[0, 1.1, 0]}><boxGeometry args={[2.6, 2.2, 0.3]} />{M('#fbfbf7', 0.95)}</mesh>
    <mesh position={[0, 0.85, 0.16]}><boxGeometry args={[0.8, 1.5, 0.04]} />{M('#2f6fd0')}</mesh>
    <mesh position={[0, 1.6, 0.16]} rotation={[0, 0, 0]}><cylinderGeometry args={[0.4, 0.4, 0.04, 20, 1, false, -Math.PI / 2, Math.PI]} />{M('#2f6fd0')}</mesh>
    <mesh position={[0.25, 0.85, 0.2]}><sphereGeometry args={[0.03, 8, 6]} />{M('#d9b25a', 0.3, { metalness: 0.7 })}</mesh>
    {[-0.9, 0.9].map(x => <group key={x} position={[x, 1.3, 0.16]}>
      <mesh><boxGeometry args={[0.5, 0.5, 0.03]} />{M('#4fa3e0')}</mesh>
      {[-0.1, 0, 0.1].map(y => <mesh key={y} position={[0, y, 0.02]}><boxGeometry args={[0.46, 0.02, 0.01]} />{M('#2f6fd0')}</mesh>)}
    </group>)}
    {Array.from({ length: 16 }, (_, i) => <mesh key={i} position={[-1.2 + i * 0.16, 2.2 + Math.sin(i * 1.3) * 0.1, 0.1 + (i % 2) * 0.1]} scale={[1, 0.8, 0.7]}><sphereGeometry args={[0.16, 8, 6]} />{M(i % 4 === 0 ? '#3f7d3a' : '#e0338c', 0.8)}</mesh>)}
    {[0, 1, 2].map(i => <mesh key={`d${i}`} position={[1.15, 1.9 - i * 0.3, 0.2]} scale={[0.7, 1, 0.6]}><sphereGeometry args={[0.13, 8, 6]} />{M('#e0338c', 0.8)}</mesh>)}
    <mesh position={[-0.8, 0.2, 0.4]}><cylinderGeometry args={[0.15, 0.12, 0.4, 12]} />{M('#2f6fd0')}</mesh>
    <mesh position={[-0.8, 0.5, 0.4]}><sphereGeometry args={[0.2, 10, 8]} />{M('#d9534f', 0.8)}</mesh>
  </group>;
}

function AmphoraTrio() {
  const vase = (h: number, c: string) => {
    const pts = [[0, 0], [0.12, 0.02], [0.22, 0.25], [0.24, 0.45], [0.16, 0.7], [0.08, 0.8], [0.1, 0.9]].map(([x, y]) => new THREE.Vector2(x, y * h));
    return <group>
      <mesh><latheGeometry args={[pts, 20]} /><meshStandardMaterial color={c} roughness={0.8} side={THREE.DoubleSide} /></mesh>
      {[-1, 1].map(s => <mesh key={s} position={[s * 0.15, 0.72 * h, 0]} rotation={[0, 0, s * 0.3]}><torusGeometry args={[0.07, 0.018, 6, 12, Math.PI]} /><meshStandardMaterial color={c} /></mesh>)}
      <mesh position={[0, 0.45 * h, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.235, 0.012, 4, 24]} /><meshStandardMaterial color="#2a2a2a" /></mesh>
    </group>;
  };
  return <group>
    <group position={[-0.5, 0, 0]}>{vase(1.1, '#c8693f')}</group>
    <group position={[0.15, 0, -0.2]}>{vase(1.4, '#d27a4a')}</group>
    <group position={[0.65, 0, 0.2]} rotation={[0, 0, 1.3]}><group position={[0, -0.2, 0]}>{vase(0.9, '#b85f39')}</group></group>
  </group>;
}

/** Maldives: a wooden dhoni boat with its tall curved prow, pulled up on the sand. */
function DhoniBoat() {
  return <group rotation={[0, Math.PI / 2, 0]}>
    <mesh position={[0, 0.35, 0]} scale={[1, 0.45, 0.32]}><sphereGeometry args={[2.2, 18, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />{M('#f6efe2', 0.7, { side: THREE.DoubleSide })}</mesh>
    <mesh position={[0, 0.3, 0]} scale={[1, 0.08, 0.33]}><sphereGeometry args={[2.2, 18, 6]} />{M('#2f6fd0')}</mesh>
    <mesh position={[0, 0.36, 0]}><boxGeometry args={[4.0, 0.05, 1.2]} />{M('#c99f68')}</mesh>
    <mesh position={[2.25, 1.1, 0]} rotation={[0, 0, -0.35]}><cylinderGeometry args={[0.07, 0.12, 1.7, 8]} />{M('#8a5a34')}</mesh>
    <mesh position={[2.55, 1.9, 0]} rotation={[0, 0, -1.1]}><torusGeometry args={[0.3, 0.06, 6, 12, Math.PI]} />{M('#8a5a34')}</mesh>
    <mesh position={[-0.6, 1.0, 0]}><boxGeometry args={[1.6, 0.06, 1.3]} />{M('#d9b27a')}</mesh>
    {[-1.35, 0.15].flatMap(x => [-0.55, 0.55].map(z => <mesh key={`${x}${z}`} position={[x, 0.7, z]}><cylinderGeometry args={[0.03, 0.03, 0.6, 5]} />{M('#8a5a34')}</mesh>))}
  </group>;
}

/** Maldives: a candle-lit dinner table for two on a little sandbar. */
function SandbarDinner({ lit }: { lit: boolean }) {
  return <group>
    <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.4, 1, 1]}><circleGeometry args={[1.5, 28]} />{M('#fffaf0', 1)}</mesh>
    {Array.from({ length: 14 }, (_, i) => { const a = i / 14 * Math.PI * 2; return <group key={i} position={[Math.cos(a) * 1.9, 0, Math.sin(a) * 1.3]}>
      <mesh position={[0, 0.06, 0]}><cylinderGeometry args={[0.04, 0.04, 0.12, 8]} /><meshStandardMaterial color="#fff3d6" emissive="#ffb347" emissiveIntensity={lit ? 1.2 : 0} /></mesh>
    </group>; })}
    <mesh position={[0, 0.72, 0]}><cylinderGeometry args={[0.5, 0.5, 0.04, 24]} />{M('#ffffff', 0.5)}</mesh>
    <mesh position={[0, 0.36, 0]}><cylinderGeometry args={[0.05, 0.08, 0.7, 8]} />{M('#d9c3a0')}</mesh>
    {[-1, 1].map(s => <group key={s} position={[s * 0.85, 0, 0]} rotation={[0, s * Math.PI / 2, 0]}>
      <mesh position={[0, 0.45, 0]}><boxGeometry args={[0.45, 0.06, 0.45]} />{M('#ffffff')}</mesh>
      <mesh position={[0, 0.75, -0.2]}><boxGeometry args={[0.45, 0.6, 0.05]} />{M('#ffffff')}</mesh>
      {[-0.18, 0.18].flatMap(x => [-0.18, 0.18].map(z => <mesh key={`${x}${z}`} position={[x, 0.22, z]}><cylinderGeometry args={[0.02, 0.02, 0.45, 5]} />{M('#d9c3a0')}</mesh>))}
    </group>)}
    <mesh position={[0, 0.84, 0]}><cylinderGeometry args={[0.03, 0.03, 0.2, 8]} /><meshStandardMaterial color="#fff3d6" emissive="#ffb347" emissiveIntensity={lit ? 1.5 : 0} /></mesh>
    {[-1, 1].map(s => <mesh key={`p${s}`} position={[s * 0.25, 0.745, 0]}><cylinderGeometry args={[0.14, 0.12, 0.015, 16]} />{M('#fdfaf3')}</mesh>)}
    {lit && <DecorLight position={[0, 1.0, 0]} color="#ffc27a" intensity={0.9} distance={3} />}
  </group>;
}

/** Hawaii: a friendly carved wooden tiki totem (generic, smiling) with a flower lei. */
function TikiStatue() {
  return <group>
    <mesh position={[0, 0.9, 0]}><cylinderGeometry args={[0.32, 0.38, 1.8, 12]} />{M('#8a5a34', 0.9)}</mesh>
    {[0.5, 1.0, 1.5].map(y => <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.36, 0.03, 4, 18]} />{M('#6b4226')}</mesh>)}
    {[-1, 1].map(s => <group key={s} position={[s * 0.13, 1.35, 0.3]}>
      <mesh scale={[1, 0.8, 0.4]}><sphereGeometry args={[0.09, 10, 8]} />{M('#f6efe2')}</mesh>
      <mesh position={[0, 0, 0.03]}><sphereGeometry args={[0.04, 8, 6]} />{M('#2a1a10')}</mesh>
    </group>)}
    <mesh position={[0, 1.18, 0.36]} rotation={[0, 0, 0]} scale={[1, 1.4, 0.6]}><coneGeometry args={[0.07, 0.15, 6]} />{M('#7a4a2b')}</mesh>
    <mesh position={[0, 0.98, 0.32]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.5]}><torusGeometry args={[0.13, 0.035, 6, 16, Math.PI]} />{M('#f6efe2')}</mesh>
    <mesh position={[0, 1.88, 0]} scale={[1, 0.4, 1]}><sphereGeometry args={[0.36, 12, 8]} />{M('#6b4226')}</mesh>
    {Array.from({ length: 14 }, (_, i) => { const a = i / 14 * Math.PI * 2; return <mesh key={i} position={[Math.cos(a) * 0.4, 0.78 + Math.sin(a) * 0.04 - (Math.sin(a) > 0 ? 0.08 : 0), Math.sin(a) * 0.4]}><sphereGeometry args={[0.06, 6, 5]} />{M(['#ff6f91', '#ffd45a', '#ffffff'][i % 3])}</mesh>; })}
    <mesh position={[0, 0.03, 0]}><cylinderGeometry args={[0.5, 0.55, 0.06, 16]} />{M('#6b6259', 1)}</mesh>
  </group>;
}

/** Hawaii: a pastel shave-ice cart with rainbow syrup bottles and a striped awning. */
function ShaveIceCart() {
  const stripe = useMemo(() => {
    const c = document.createElement('canvas'); c.width = 64; c.height = 8; const g = c.getContext('2d')!;
    ['#ff6b6b', '#ffffff', '#ffe066', '#ffffff', '#74c0fc', '#ffffff', '#8ce99a', '#ffffff'].forEach((col, i) => { g.fillStyle = col; g.fillRect(i * 8, 0, 8, 8); });
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }, []);
  return <group>
    <RoundedBox args={[1.4, 0.8, 0.7]} radius={0.08} smoothness={2} position={[0, 0.65, 0]}>{M('#a8e6e0')}</RoundedBox>
    {[-0.5, 0.5].map(x => <mesh key={x} position={[x, 0.2, 0.36]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.18, 0.18, 0.06, 14]} />{M('#ffffff')}</mesh>)}
    {[-0.6, 0.6].map(x => <mesh key={`p${x}`} position={[x, 1.4, -0.25]}><cylinderGeometry args={[0.025, 0.025, 1.3, 6]} />{M('#ffffff')}</mesh>)}
    <mesh position={[0, 2.05, 0]} rotation={[0.35, 0, 0]}><boxGeometry args={[1.6, 0.04, 0.95]} /><meshStandardMaterial map={stripe} /></mesh>
    {['#ff6b6b', '#ffa94d', '#ffe066', '#8ce99a', '#74c0fc', '#b197fc'].map((c, i) => <group key={c} position={[-0.5 + i * 0.2, 1.15, -0.15]}>
      <mesh><cylinderGeometry args={[0.05, 0.05, 0.2, 8]} /><meshStandardMaterial color={c} transparent opacity={0.85} /></mesh>
      <mesh position={[0, 0.13, 0]}><coneGeometry args={[0.03, 0.06, 6]} />{M('#ffffff')}</mesh>
    </group>)}
    <group position={[0.35, 1.05, 0.15]}>
      <mesh><cylinderGeometry args={[0.07, 0.05, 0.1, 10]} />{M('#ffffff')}</mesh>
      <mesh position={[0, 0.1, 0]}><sphereGeometry args={[0.09, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />{M('#ff8fab')}</mesh>
    </group>
  </group>;
}

/** Iceland: a grass-roofed turf house with a white gable and red door. */
function TurfHouse() {
  return <group>
    <mesh position={[0, 0.55, 0]}><boxGeometry args={[1.8, 1.1, 2.2]} />{M('#7a6a58', 1)}</mesh>
    <mesh position={[0, 1.25, 0]} rotation={[0, 0, Math.PI / 4]} scale={[1, 1, 1]}><boxGeometry args={[1.35, 1.35, 2.3]} />{M('#5f9a4a', 1)}</mesh>
    <mesh position={[0, 0.9, 1.11]}><boxGeometry args={[1.3, 1.6, 0.04]} />{M('#fbfbf7')}</mesh>
    <mesh position={[0, 1.8, 1.11]} rotation={[0, 0, Math.PI / 4]}><boxGeometry args={[0.9, 0.9, 0.04]} />{M('#fbfbf7')}</mesh>
    <mesh position={[0, 0.5, 1.14]}><boxGeometry args={[0.45, 0.85, 0.03]} />{M('#c0392b')}</mesh>
    <mesh position={[0, 1.4, 1.14]}><boxGeometry args={[0.3, 0.3, 0.03]} />{M('#9fd3e0', 0.2)}</mesh>
  </group>;
}

/** Kaikōura: a flat rock with lazy fur seals basking on it. */
function SealRock() {
  return <group>
    <mesh position={[0, 0.25, 0]} scale={[1.6, 0.5, 1.1]}><dodecahedronGeometry args={[0.9, 0]} />{M('#6f6a63', 1, { flatShading: true })}</mesh>
    {[[-0.5, 0.2, 0.3], [0.6, -0.1, -0.2]].map(([x, z, r], i) => <group key={i} position={[x, 0.62, z]} rotation={[0, r, 0]}>
      <mesh scale={[0.5, 0.35, 1.1]}><sphereGeometry args={[0.45, 14, 10]} />{M('#4a3f36', 0.6)}</mesh>
      <mesh position={[0, 0.15, 0.45]} rotation={[-0.5, 0, 0]}><sphereGeometry args={[0.16, 10, 8]} />{M('#4a3f36', 0.6)}</mesh>
      {[-1, 1].map(s => <mesh key={s} position={[s * 0.06, 0.2, 0.6]}><sphereGeometry args={[0.025, 6, 4]} />{M('#111')}</mesh>)}
      <mesh position={[0, -0.05, -0.5]} scale={[1.6, 0.2, 0.6]}><sphereGeometry args={[0.12, 8, 6]} />{M('#3a312a')}</mesh>
    </group>)}
  </group>;
}

/** Phuket: a cheerful three-wheeled tuk-tuk with a canopy. */
function TukTuk() {
  return <group rotation={[0, Math.PI / 2, 0]}>
    <RoundedBox args={[1.6, 0.5, 1.0]} radius={0.1} smoothness={2} position={[-0.1, 0.5, 0]}>{M('#2f8fd0')}</RoundedBox>
    <RoundedBox args={[0.5, 0.6, 0.5]} radius={0.1} smoothness={2} position={[0.75, 0.55, 0]}>{M('#2f8fd0')}</RoundedBox>
    <mesh position={[-0.1, 1.45, 0]}><boxGeometry args={[1.8, 0.1, 1.1]} />{M('#ffd45a')}</mesh>
    {[-0.9, 0.7].flatMap(x => [-0.5, 0.5].map(z => <mesh key={`${x}${z}`} position={[x, 1.05, z]}><cylinderGeometry args={[0.025, 0.025, 0.8, 5]} />{M('#cfd6dc', 0.3, { metalness: 0.7 })}</mesh>))}
    <RoundedBox args={[0.7, 0.4, 0.9]} radius={0.06} smoothness={2} position={[-0.45, 0.85, 0]}>{M('#ff7a6a')}</RoundedBox>
    {[[-0.6, -0.5], [-0.6, 0.5], [0.85, 0]].map(([x, z], i) => <mesh key={i} position={[x, 0.2, z]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.2, 0.2, 0.12, 14]} />{M('#2a2a2a')}</mesh>)}
    <mesh position={[1.02, 0.65, 0]}><sphereGeometry args={[0.09, 8, 6]} /><meshStandardMaterial color="#fff6c4" emissive="#ffe08a" emissiveIntensity={0.6} /></mesh>
  </group>;
}

/** Red Sea: a resting camel on a woven saddle blanket. */
function CamelRest() {
  return <group>
    <mesh position={[0, 0.45, 0]} scale={[0.7, 0.5, 1.3]}><sphereGeometry args={[0.6, 14, 10]} />{M('#c9995e')}</mesh>
    <mesh position={[0, 0.85, -0.1]} scale={[0.6, 0.6, 0.8]}><sphereGeometry args={[0.35, 12, 8]} />{M('#c9995e')}</mesh>
    <mesh position={[0, 0.75, -0.05]} scale={[0.75, 0.15, 0.9]}><sphereGeometry args={[0.5, 12, 6]} />{M('#c0392b', 0.9)}</mesh>
    <mesh position={[0, 0.85, 0.8]} rotation={[-0.9, 0, 0]}><cylinderGeometry args={[0.1, 0.14, 0.7, 8]} />{M('#c9995e')}</mesh>
    <mesh position={[0, 1.15, 1.05]} rotation={[0.3, 0, 0]} scale={[0.8, 0.8, 1.3]}><sphereGeometry args={[0.15, 10, 8]} />{M('#c9995e')}</mesh>
    {[-1, 1].map(s => <mesh key={s} position={[s * 0.06, 1.25, 1.12]}><sphereGeometry args={[0.02, 6, 4]} />{M('#111')}</mesh>)}
    {[-1, 1].flatMap(sx => [-0.4, 0.4].map(z => <mesh key={`${sx}${z}`} position={[sx * 0.35, 0.1, z]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 1]}><capsuleGeometry args={[0.07, 0.3, 4, 6]} />{M('#b5875a')}</mesh>))}
  </group>;
}

/** Iceland: a translucent blue ice-cave arch. */
function IceCaveArch() {
  return <group>
    <mesh position={[0, 0, 0]} scale={[1, 1.1, 1]}><torusGeometry args={[1.2, 0.45, 10, 20, Math.PI]} /><meshStandardMaterial color="#9fdcf0" transparent opacity={0.8} roughness={0.1} flatShading /></mesh>
    {[-1, 1].map(s => <mesh key={s} position={[s * 1.4, 0.3, 0.2]}><dodecahedronGeometry args={[0.4, 0]} /><meshStandardMaterial color="#cfeffa" transparent opacity={0.85} flatShading /></mesh>)}
  </group>;
}

/** Outdoor kettle-style BBQ on a wheeled cart: glowing coals, skewers, sausages and corn, a wisp of smoke. */
function BbqGrill({ lit, active }: { lit: boolean; active: boolean }) {
  const coals = useRef<THREE.MeshStandardMaterial>(null);
  const smoke = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (coals.current) coals.current.emissiveIntensity = (lit ? 1.0 : 0.2) + Math.sin(t * 5) * 0.2 + Math.sin(t * 13) * 0.1;
    if (smoke.current) smoke.current.children.forEach((c, i) => {
      const p = (t * 0.25 + i / 4) % 1;
      c.position.set(Math.sin(t + i) * 0.08, 1.15 + p * 1.4, p * 0.15);
      c.scale.setScalar(0.12 + p * 0.3);
      ((c as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = (1 - p) * (active ? 0.45 : 0.22);
    });
  });
  const metal = { metalness: 0.6, roughness: 0.4 };
  return <group>
    {/* Cart frame and side shelves */}
    {[-0.55, 0.55].flatMap(x => [-0.3, 0.3].map(z => <mesh key={`${x}${z}`} position={[x, 0.4, z]}><cylinderGeometry args={[0.025, 0.025, 0.8, 6]} /><meshStandardMaterial color="#2b2b2b" {...metal} /></mesh>))}
    {[-0.55, 0.55].map(x => <mesh key={`w${x}`} position={[x, 0.1, 0.3]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.1, 0.1, 0.05, 12]} /><meshStandardMaterial color="#1a1a1a" /></mesh>)}
    <mesh position={[0, 0.25, 0]}><boxGeometry args={[1.15, 0.03, 0.65]} />{M('#8a6544')}</mesh>
    {[-0.82, 0.82].map(x => <mesh key={`s${x}`} position={[x, 0.82, 0]}><boxGeometry args={[0.45, 0.04, 0.55]} />{M('#a8794e')}</mesh>)}
    {/* Firebox */}
    <mesh position={[0, 0.8, 0]}><boxGeometry args={[1.15, 0.28, 0.62]} /><meshStandardMaterial color="#2f2f2f" {...metal} /></mesh>
    <mesh position={[0, 0.95, 0]}><boxGeometry args={[1.05, 0.02, 0.52]} /><meshStandardMaterial ref={coals} color="#3a1a0e" emissive="#ff5a1f" emissiveIntensity={1} /></mesh>
    {Array.from({ length: 14 }, (_, i) => <mesh key={`c${i}`} position={[-0.45 + (i % 7) * 0.15, 0.97, (i < 7 ? -0.12 : 0.12)]}><dodecahedronGeometry args={[0.05, 0]} /><meshStandardMaterial color="#2a1a14" emissive="#ff7a2f" emissiveIntensity={lit ? 0.7 : 0.1} flatShading /></mesh>)}
    {/* Grate */}
    {Array.from({ length: 11 }, (_, i) => <mesh key={`g${i}`} position={[-0.5 + i * 0.1, 1.02, 0]}><boxGeometry args={[0.012, 0.012, 0.56]} /><meshStandardMaterial color="#9aa0a6" {...metal} /></mesh>)}
    {/* Open hood tipped back */}
    <mesh position={[0, 1.2, -0.38]} rotation={[-0.35, 0, 0]}><boxGeometry args={[1.15, 0.5, 0.04]} /><meshStandardMaterial color="#c0392b" {...metal} /></mesh>
    <mesh position={[0, 1.4, -0.35]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.02, 0.02, 0.5, 6]} /><meshStandardMaterial color="#d9d9d9" {...metal} /></mesh>
    {/* Food: skewers, sausages, corn */}
    {[-0.36, -0.2].map(x => <group key={`k${x}`} position={[x, 1.07, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.006, 0.006, 0.6, 4]} />{M('#d9c3a0')}</mesh>
      {['#8a3b22', '#e8c547', '#7a2f1c', '#3f9a3f', '#8a3b22'].map((c, i) => <mesh key={i} position={[0, 0, -0.2 + i * 0.1]}><boxGeometry args={[0.06, 0.05, 0.06]} />{M(c, 0.8)}</mesh>)}
    </group>)}
    {[0.0, 0.1].map(x => <mesh key={`sa${x}`} position={[x, 1.07, 0]} rotation={[Math.PI / 2, 0, 0]}><capsuleGeometry args={[0.035, 0.28, 4, 8]} />{M('#b4532a', 0.5)}</mesh>)}
    <group position={[0.32, 1.08, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}><capsuleGeometry args={[0.055, 0.25, 4, 10]} />{M('#f2c744', 0.6)}</mesh>
      {[-0.08, 0, 0.08].map(z => <mesh key={z} position={[0, 0.05, z]}><boxGeometry args={[0.08, 0.01, 0.015]} />{M('#4a2a14')}</mesh>)}
    </group>
    {/* Tongs and a plate on the side shelf */}
    <mesh position={[0.82, 0.86, 0]}><cylinderGeometry args={[0.16, 0.14, 0.03, 16]} />{M('#ffffff')}</mesh>
    <mesh position={[-0.82, 0.86, 0.05]} rotation={[0, 0.3, Math.PI / 2]}><boxGeometry args={[0.02, 0.4, 0.04]} /><meshStandardMaterial color="#cfd6dc" {...metal} /></mesh>
    <group ref={smoke}>{[0, 1, 2, 3].map(i => <mesh key={i}><sphereGeometry args={[1, 8, 6]} /><meshBasicMaterial color="#e8e8e8" transparent opacity={0.3} depthWrite={false} /></mesh>)}</group>
    {lit && <DecorLight position={[0, 1.2, 0]} color="#ff8a3d" intensity={0.8} distance={3} />}
  </group>;
}

const ICE_CUBES = (() => {
  const out: Array<{ p: [number, number, number]; r: [number, number, number]; s: number }> = [];
  const rnd = (n: number) => { const x = Math.sin(n * 91.7 + 13.1) * 43758.5; return x - Math.floor(x); };
  let n = 0;
  for (let layer = 0; layer < 3; layer++) for (let ix = 0; ix < 8; ix++) for (let iz = 0; iz < 5; iz++) {
    const x = -0.36 + ix * 0.103 + (rnd(n) - 0.5) * 0.03, z = -0.2 + iz * 0.1 + (rnd(n + 1) - 0.5) * 0.03;
    // Mound: higher layers only toward the middle.
    const mid = 1 - Math.min(1, Math.hypot(x / 0.42, z / 0.25));
    if (layer > 0 && mid < layer * 0.3) { n += 3; continue; }
    out.push({ p: [x, 0.52 + layer * 0.045 + mid * 0.03, z], r: [rnd(n + 2) * 3, rnd(n + 3) * 3, rnd(n + 4) * 3], s: 0.055 + rnd(n + 5) * 0.025 });
    n += 6;
  }
  return out;
})();

/** Picnic icebox: lid propped open, ice cubes, and the drinks you chose standing in the ice. */
function IceBox({ drinks }: { drinks: string[] }) {
  const list = drinks.filter(id => ICEBOX_DRINKS.some(d => d.id === id)).slice(0, 8);
  return <group>
    <mesh position={[0, 0.25, 0]}><boxGeometry args={[0.9, 0.5, 0.55]} />{M('#4fb3d9', 0.4)}</mesh>
    <mesh position={[0, 0.03, 0]}><boxGeometry args={[0.92, 0.06, 0.57]} />{M('#ffffff', 0.4)}</mesh>
    <mesh position={[0, 0.5, 0]}><boxGeometry args={[0.84, 0.02, 0.49]} />{M('#e9f6fb', 0.3)}</mesh>
    {/* Lid hinged open at the back */}
    <group position={[0, 0.52, -0.28]} rotation={[-1.9, 0, 0]}><mesh position={[0, 0, 0.28]}><boxGeometry args={[0.92, 0.07, 0.57]} />{M('#ffffff', 0.4)}</mesh></group>
    {[-1, 1].map(s => <mesh key={s} position={[s * 0.47, 0.38, 0]} rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[0.07, 0.015, 6, 12, Math.PI]} />{M('#ffffff')}</mesh>)}
    {/* Heaped with ice: a few layers of cubes mounding up above the rim, plus a pale icy fill underneath */}
    <mesh position={[0, 0.49, 0]}><boxGeometry args={[0.83, 0.05, 0.48]} /><meshStandardMaterial color="#dff4fb" roughness={0.2} /></mesh>
    {ICE_CUBES.map((c, i) => <mesh key={i} position={c.p} rotation={c.r}><boxGeometry args={[c.s, c.s * 0.9, c.s]} /><meshStandardMaterial color={i % 3 ? '#eefaff' : '#d4f1fb'} transparent opacity={0.82} roughness={0.08} metalness={0.05} /></mesh>)}
    {list.map((id, i) => { const d = ICEBOX_DRINKS.find(x => x.id === id); if (!d) return null; const x = -0.3 + (i % 4) * 0.2, z = i < 4 ? -0.1 : 0.1;
      return <group key={i} position={[x, 0.45, z]}>
        {d.kind === 'wine'
          ? <><mesh position={[0, 0.12, 0]}><cylinderGeometry args={[0.04, 0.04, 0.24, 14]} /><meshStandardMaterial color="#5f8a3a" transparent opacity={0.9} roughness={0.1} /></mesh><mesh position={[0, 0.28, 0]}><cylinderGeometry args={[0.014, 0.03, 0.1, 12]} /><meshStandardMaterial color="#5f8a3a" transparent opacity={0.9} /></mesh><mesh position={[0, 0.12, 0]}><cylinderGeometry args={[0.0405, 0.0405, 0.07, 14, 1, true]} />{M('#fffaf0')}</mesh></>
          : d.can
          ? <><mesh position={[0, 0.1, 0]}><cylinderGeometry args={[0.045, 0.045, 0.2, 14]} />{M(d.color, 0.3, { metalness: 0.5 })}</mesh><mesh position={[0, 0.2, 0]}><cylinderGeometry args={[0.04, 0.045, 0.012, 14]} />{M('#d8d8dc', 0.3, { metalness: 0.7 })}</mesh><mesh position={[0, 0.1, 0]}><cylinderGeometry args={[0.0455, 0.0455, 0.05, 14, 1, true]} />{M('#ffffff')}</mesh></>
          : <><mesh position={[0, 0.1, 0]}><cylinderGeometry args={[0.04, 0.042, 0.2, 14]} /><meshStandardMaterial color={d.color} transparent opacity={0.85} roughness={0.08} /></mesh><mesh position={[0, 0.23, 0]}><cylinderGeometry args={[0.016, 0.035, 0.07, 12]} /><meshStandardMaterial color={d.color} transparent opacity={0.85} /></mesh><mesh position={[0, 0.275, 0]}><cylinderGeometry args={[0.019, 0.019, 0.014, 12]} />{M('#d8d8dc', 0.3, { metalness: 0.7 })}</mesh></>}
      </group>; })}
  </group>;
}

export default function TravelProp({ kind, lit = true, active = false, drinks }: { kind: string; lit?: boolean; active?: boolean; drinks?: string[] }) {
  switch (kind) {
    case 'pony_cart': return <PonyCart />;
    case 'beach_beanbags': return <BeachBeanbags />;
    case 'mosaic_lamps': return <MosaicLamps lit={lit} />;
    case 'tulip_tea_set': return <TulipTeaSet />;
    case 'blue_door_wall': return <BlueDoorWall />;
    case 'amphora_trio': return <AmphoraTrio />;
    case 'dhoni_boat': return <DhoniBoat />;
    case 'sandbar_dinner': return <SandbarDinner lit={lit} />;
    case 'tiki_statue': return <TikiStatue />;
    case 'shave_ice_cart': return <ShaveIceCart />;
    case 'turf_house': return <TurfHouse />;
    case 'seal_rock': return <SealRock />;
    case 'tuk_tuk': return <TukTuk />;
    case 'camel_rest': return <CamelRest />;
    case 'ice_cave_arch': return <IceCaveArch />;
    case 'ice_box': return <IceBox drinks={drinks ?? DEFAULT_ICEBOX} />;
    case 'bbq_grill': return <BbqGrill lit={lit} active={active} />;
    default: return null;
  }
}
