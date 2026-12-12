import React, { useMemo } from 'react';
import * as THREE from 'three';
import { RoundedBox } from '@react-three/drei';
import DecorLight from './DecorLight';

/** Pretty island decor set (beach resort / Tumon-style pieces). Origin = ground, front = +z. */
export const ISLAND_DECOR_IDS = ['egg_swing_chair', 'shell_border', 'beach_cabana', 'coconut_lantern', 'coral_garden', 'twin_hammock', 'foot_wash', 'flower_arch', 'boardwalk', 'mini_lighthouse', 'resort_parasol', 'emerald_lagoon', 'rocky_point'];
export const ISLAND_DECOR_LIGHT_IDS = ['coconut_lantern', 'mini_lighthouse'];

const M = (c: string, r = 0.7, extra: Record<string, unknown> = {}) => <meshStandardMaterial color={c} roughness={r} {...extra} />;
const wood = '#b88a58', cream = '#fff7ea';

function Hibiscus({ color = '#ff7a9a', s = 1 }: { color?: string; s?: number }) {
  return <group scale={s}>
    {[0, 1, 2, 3, 4].map(i => { const a = i / 5 * Math.PI * 2; return <mesh key={i} position={[Math.cos(a) * 0.04, Math.sin(a) * 0.04, 0]} scale={[1, 1, 0.3]}><sphereGeometry args={[0.04, 10, 8]} />{M(color, 0.6)}</mesh>; })}
    <mesh position={[0, 0, 0.015]}><sphereGeometry args={[0.02, 8, 6]} />{M('#ffd45a')}</mesh>
  </group>;
}

function EggSwingChair() {
  return <group>
    <mesh position={[0, 0.03, 0]}><cylinderGeometry args={[0.35, 0.4, 0.06, 20]} />{M('#d9c3a0')}</mesh>
    {/* Curved stand */}
    <mesh position={[0, 1.0, -0.35]} rotation={[0, 0, 0]}><torusGeometry args={[0.95, 0.035, 8, 30, Math.PI * 0.55]} />{M('#2f3a40', 0.4)}</mesh>
    <mesh position={[0, 1.95, 0]}><cylinderGeometry args={[0.012, 0.012, 0.25, 6]} />{M('#2f3a40')}</mesh>
    {/* Rattan egg pod, open at the front, with a puffy cushion */}
    <group position={[0, 1.1, 0]}>
      <mesh scale={[0.55, 0.75, 0.55]}><sphereGeometry args={[1, 24, 18, Math.PI * 0.75, Math.PI * 1.5]} />{M('#d8b27d', 0.9, { side: THREE.DoubleSide })}</mesh>
      {[-0.3, 0, 0.3].map(y => <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 1]}><torusGeometry args={[0.55 * Math.cos(y * 1.6), 0.01, 4, 28]} />{M('#b98d58')}</mesh>)}
      <mesh position={[0, -0.42, 0.05]} scale={[1, 0.3, 1]}><sphereGeometry args={[0.38, 18, 10]} />{M(cream, 1)}</mesh>
      <mesh position={[0, -0.15, -0.3]} scale={[1, 0.8, 0.35]}><sphereGeometry args={[0.3, 16, 10]} />{M('#ffc7b8', 1)}</mesh>
    </group>
  </group>;
}

function ShellBorder() {
  return <group>
    {Array.from({ length: 9 }, (_, i) => { const x = -1.6 + i * 0.4; return <group key={i} position={[x, 0, Math.sin(i * 0.9) * 0.05]}>
      <mesh position={[0, 0.06, 0]} scale={[1, 0.6, 0.8]}><sphereGeometry args={[0.16, 12, 8]} />{M(i % 2 ? '#f2ebe0' : '#e4dccd', 0.95)}</mesh>
      <mesh position={[0.05, 0.14, 0.05]} rotation={[-0.6, 0, i]} scale={[1, 0.4, 1]}><coneGeometry args={[0.06, 0.08, 8]} />{M(['#ffc9c0', '#fff1d6', '#f9d3e6'][i % 3], 0.6)}</mesh>
    </group>; })}
  </group>;
}

function BeachCabana() {
  const stripe = useMemo(() => {
    const c = document.createElement('canvas'); c.width = 64; c.height = 8;
    const g = c.getContext('2d')!; for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#9fd8cf'; g.fillRect(i * 8, 0, 8, 8); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.repeat.set(3, 1); return t;
  }, []);
  return <group>
    <mesh position={[0, 0.05, 0]}><boxGeometry args={[2.1, 0.1, 1.7]} />{M('#e6cfa6')}</mesh>
    {[-1, 1].flatMap(x => [-1, 1].map(z => <mesh key={`${x}${z}`} position={[x * 0.95, 1.1, z * 0.75]}><cylinderGeometry args={[0.04, 0.04, 2.1, 10]} />{M(cream)}</mesh>))}
    {/* Peaked striped roof with a scalloped valance */}
    <mesh position={[0, 2.35, 0]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[1.55, 0.6, 4, 1, true]} /><meshStandardMaterial map={stripe} side={THREE.DoubleSide} roughness={0.8} /></mesh>
    {Array.from({ length: 12 }, (_, i) => <mesh key={i} position={[-1.0 + (i % 6) * 0.4, 2.0, i < 6 ? 0.8 : -0.8]}><sphereGeometry args={[0.13, 10, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} /><meshStandardMaterial color={i % 2 ? '#9fd8cf' : '#ffffff'} side={THREE.DoubleSide} /></mesh>)}
    {/* Curtains tied back at each corner */}
    {[-1, 1].flatMap(x => [-1, 1].map(z => <mesh key={`c${x}${z}`} position={[x * 0.88, 1.2, z * 0.7]} scale={[0.6, 1, 0.6]}><cylinderGeometry args={[0.1, 0.16, 1.6, 10]} />{M('#ffffff', 0.9, { transparent: true, opacity: 0.85 })}</mesh>))}
    {/* Daybed mattress with pillows */}
    <RoundedBox args={[1.7, 0.22, 1.3]} radius={0.08} smoothness={3} position={[0, 0.25, 0]}>{M(cream, 1)}</RoundedBox>
    {['#9fd8cf', '#ffc7b8', '#ffe39a'].map((c, i) => <RoundedBox key={c} args={[0.42, 0.28, 0.14]} radius={0.06} smoothness={3} position={[-0.5 + i * 0.5, 0.48, -0.5]} rotation={[-0.2, 0, 0]}>{M(c, 1)}</RoundedBox>)}
  </group>;
}

function CoconutLantern({ lit }: { lit: boolean }) {
  return <group>
    <mesh position={[0, 0.7, 0]}><cylinderGeometry args={[0.035, 0.05, 1.4, 8]} />{M('#9a7350')}</mesh>
    <mesh position={[0.18, 1.35, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.02, 0.02, 0.36, 6]} />{M('#9a7350')}</mesh>
    <group position={[0.33, 1.15, 0]}>
      <mesh position={[0, 0.12, 0]}><cylinderGeometry args={[0.004, 0.004, 0.2, 4]} />{M('#5a4030')}</mesh>
      {/* Carved coconut shell with star holes glowing from inside */}
      <mesh><sphereGeometry args={[0.13, 18, 14]} />{M('#7a5236', 0.95)}</mesh>
      {Array.from({ length: 10 }, (_, i) => { const a = i * 2.4, e = (i % 3 - 1) * 0.5; return <mesh key={i} position={[Math.cos(a) * Math.cos(e) * 0.131, Math.sin(e) * 0.131, Math.sin(a) * Math.cos(e) * 0.131]} lookAt={[0, 0, 0] as any}><circleGeometry args={[0.018, 6]} /><meshStandardMaterial color={lit ? '#ffe2a0' : '#3a2a1e'} emissive="#ffb347" emissiveIntensity={lit ? 1.6 : 0} side={THREE.DoubleSide} /></mesh>; })}
      {lit && <DecorLight position={[0, 0, 0]} color="#ffbf6a" intensity={1.1} distance={3} />}
    </group>
  </group>;
}

function CoralGarden() {
  const corals = [['#ff8a9a', -0.4, 0.1], ['#ffb86b', 0.1, -0.2], ['#c9a6ff', 0.45, 0.2], ['#7fd3c4', -0.1, 0.35], ['#ffd45a', 0.3, -0.45]] as const;
  return <group>
    <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.95, 28]} />{M('#bfe9e6', 0.3, { transparent: true, opacity: 0.7 })}</mesh>
    <mesh position={[0, 0.021, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.85, 0.95, 28]} />{M('#f3ead6')}</mesh>
    {corals.map(([c, x, z], i) => <group key={i} position={[x, 0, z]}>
      {[0, 1, 2, 3].map(k => <mesh key={k} position={[Math.cos(k * 1.6) * 0.05, 0.12 + k * 0.02, Math.sin(k * 1.6) * 0.05]} rotation={[Math.cos(k * 1.6) * 0.5, 0, Math.sin(k * 1.6) * 0.5]}><capsuleGeometry args={[0.025, 0.18 + (k % 2) * 0.08, 4, 8]} />{M(c, 0.6)}</mesh>)}
    </group>)}
    {[[-0.6, -0.3], [0.62, -0.1], [0, 0.65]].map(([x, z], i) => <mesh key={`r${i}`} position={[x, 0.06, z]} scale={[1, 0.6, 1]}><sphereGeometry args={[0.12, 10, 8]} />{M('#d8d0c0', 0.95)}</mesh>)}
    <mesh position={[0.2, 0.06, 0.15]} rotation={[0, 0, 0]}><coneGeometry args={[0.05, 0.03, 5]} />{M('#ffb347')}</mesh>
  </group>;
}

function TwinHammock() {
  const hammock = (z: number, c: string) => <group position={[0, 0, z]}>
    <mesh position={[0, 0.75, 0]} scale={[1, 0.25, 0.5]}><sphereGeometry args={[0.85, 18, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />{M(c, 0.95, { side: THREE.DoubleSide })}</mesh>
    {[-1, 1].map(s => <mesh key={s} position={[s * 1.0, 1.0, 0]} rotation={[0, 0, s * 1.2]}><cylinderGeometry args={[0.008, 0.008, 0.45, 4]} />{M('#e8d4a8')}</mesh>)}
  </group>;
  return <group>
    {[[-1.3, -0.9], [1.3, -0.9], [-1.3, 0.9], [1.3, 0.9]].map(([x, z], i) => <group key={i} position={[x, 0, z]}>
      <mesh position={[0, 1.4, 0]} rotation={[0, 0, x > 0 ? -0.05 : 0.05]}><cylinderGeometry args={[0.1, 0.14, 2.8, 8]} />{M('#a87c4f', 0.9)}</mesh>
      {Array.from({ length: 6 }, (_, k) => <mesh key={k} position={[Math.cos(k) * 0.5, 2.9, Math.sin(k) * 0.5]} rotation={[Math.sin(k) * 0.6, k, Math.cos(k) * 0.6]} scale={[1.4, 0.08, 0.35]}><sphereGeometry args={[0.5, 10, 6]} />{M('#5fae6a', 0.8)}</mesh>)}
    </group>)}
    {hammock(-0.9, '#ffc7b8')}
    {hammock(0.9, '#9fd8cf')}
  </group>;
}

function FootWash() {
  return <group>
    <mesh position={[0, 0.06, 0.15]}><boxGeometry args={[0.9, 0.12, 0.6]} />{M('#d8d0c0', 0.9)}</mesh>
    <mesh position={[0, 0.125, 0.15]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.75, 0.45]} />{M('#a9e3ec', 0.1, { transparent: true, opacity: 0.85 })}</mesh>
    {Array.from({ length: 6 }, (_, i) => <mesh key={i} position={[-0.3 + i * 0.12, 0.13, 0.15 + Math.sin(i) * 0.12]}><sphereGeometry args={[0.035, 8, 6]} />{M(['#ffffff', '#e9e2d6', '#cfd6dc'][i % 3], 0.9)}</mesh>)}
    {/* Wooden post with a brass tap */}
    <mesh position={[0, 0.55, -0.22]}><boxGeometry args={[0.14, 1.1, 0.14]} />{M(wood)}</mesh>
    <mesh position={[0, 0.8, -0.1]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.02, 0.02, 0.14, 8]} />{M('#d9b25a', 0.3, { metalness: 0.7 })}</mesh>
    <mesh position={[0, 0.86, -0.12]}><cylinderGeometry args={[0.04, 0.04, 0.02, 10]} />{M('#d9b25a', 0.3, { metalness: 0.7 })}</mesh>
    <mesh position={[0, 0.45, -0.02]}><cylinderGeometry args={[0.006, 0.006, 0.6, 4]} /><meshStandardMaterial color="#bfeaf5" transparent opacity={0.6} /></mesh>
    <mesh position={[0.3, 0.22, -0.22]} rotation={[0, 0, 0.3]}><boxGeometry args={[0.24, 0.04, 0.2]} />{M('#ffc7b8')}</mesh>
  </group>;
}

function FlowerArch() {
  const pts = useMemo(() => Array.from({ length: 22 }, (_, i) => { const a = Math.PI * i / 21; return [Math.cos(a) * 1.0, 0.1 + Math.sin(a) * 1.0 + 1.1, 0] as [number, number, number]; }), []);
  return <group>
    {[-1, 1].map(s => <mesh key={s} position={[s * 1.0, 0.6, 0]}><cylinderGeometry args={[0.035, 0.035, 1.2, 8]} />{M(cream)}</mesh>)}
    <mesh position={[0, 1.2, 0]}><torusGeometry args={[1.0, 0.035, 8, 30, Math.PI]} />{M(cream)}</mesh>
    {pts.map((p, i) => <group key={i} position={p}>
      <mesh scale={[1, 0.8, 0.8]}><sphereGeometry args={[0.1, 8, 6]} />{M('#6fbf73', 0.8)}</mesh>
      <group position={[0, 0, 0.09]}><Hibiscus color={['#ff7a9a', '#ffffff', '#ffb3c6', '#ffd45a'][i % 4]} s={0.9} /></group>
    </group>)}
    {[-1, 1].map(s => [0.3, 0.6, 0.9].map(y => <group key={`${s}${y}`} position={[s * 1.0, y, 0.05]}><Hibiscus color={y === 0.6 ? '#ffffff' : '#ff9ab0'} s={0.8} /></group>))}
    <mesh position={[0, 0.012, 0.3]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.6, 24]} />{M('#fff3e6')}</mesh>
  </group>;
}

function Boardwalk() {
  return <group>
    {Array.from({ length: 14 }, (_, i) => <mesh key={i} position={[0, 0.04, -1.3 + i * 0.2]} rotation={[0, (i % 3 - 1) * 0.02, 0]}><boxGeometry args={[0.8, 0.05, 0.17]} />{M(i % 2 ? '#c99f68' : '#d6ae78', 0.9)}</mesh>)}
    {[-0.3, 0.3].map(x => <mesh key={x} position={[x, 0.012, 0]}><boxGeometry args={[0.05, 0.03, 2.8]} />{M('#9a7350')}</mesh>)}
    {[-1, 1].flatMap(s => [-1.2, 0, 1.2].map(z => <mesh key={`${s}${z}`} position={[s * 0.5, 0.1, z]}><cylinderGeometry args={[0.04, 0.05, 0.2, 8]} />{M('#9a7350')}</mesh>))}
  </group>;
}

function MiniLighthouse({ lit }: { lit: boolean }) {
  return <group>
    {[[0.5, 0.15], [0.4, 0.3]].map(([r, y], i) => <mesh key={i} position={[0, y as number, 0]} scale={[1, 0.6, 1]}><sphereGeometry args={[r as number, 12, 8]} />{M('#bdb5a2', 0.95)}</mesh>)}
    {[0, 1, 2, 3].map(i => <mesh key={i} position={[0, 0.5 + i * 0.35, 0]}><cylinderGeometry args={[0.24 - i * 0.025 - 0.0125, 0.24 - i * 0.025, 0.35, 18]} />{M(i % 2 ? '#ff7f6b' : '#ffffff', 0.6)}</mesh>)}
    <mesh position={[0, 1.92, 0]}><cylinderGeometry args={[0.2, 0.2, 0.04, 18]} />{M('#2f3a40')}</mesh>
    <mesh position={[0, 2.08, 0]}><cylinderGeometry args={[0.13, 0.13, 0.26, 12]} /><meshStandardMaterial color={lit ? '#fff3c4' : '#cfe9ef'} emissive="#ffd27a" emissiveIntensity={lit ? 1.8 : 0} transparent opacity={0.85} /></mesh>
    <mesh position={[0, 2.3, 0]}><coneGeometry args={[0.18, 0.2, 18]} />{M('#ff7f6b', 0.5)}</mesh>
    <mesh position={[0, 2.43, 0]}><sphereGeometry args={[0.035, 8, 6]} />{M('#2f3a40')}</mesh>
    <mesh position={[0, 1.15, 0.2]}><boxGeometry args={[0.1, 0.16, 0.02]} />{M('#9fd3e0', 0.2)}</mesh>
    <mesh position={[0, 0.65, 0.235]}><boxGeometry args={[0.13, 0.24, 0.02]} />{M('#8a6544')}</mesh>
    {lit && <DecorLight position={[0, 2.08, 0]} color="#ffe2a0" intensity={1.4} distance={5} />}
  </group>;
}

/** Resort-style white parasol over two white loungers and a little side table. */
function ResortParasol() {
  return <group>
    <mesh position={[0, 1.15, 0]}><cylinderGeometry args={[0.03, 0.035, 2.3, 10]} />{M('#d9c3a0')}</mesh>
    <mesh position={[0, 2.25, 0]}><coneGeometry args={[1.3, 0.45, 10, 1, true]} />{M('#fffdf8', 0.8, { side: THREE.DoubleSide })}</mesh>
    {Array.from({ length: 10 }, (_, i) => { const a = i / 10 * Math.PI * 2; return <mesh key={i} position={[Math.cos(a) * 1.28, 1.98, Math.sin(a) * 1.28]} rotation={[0, -a, 0]}><boxGeometry args={[0.02, 0.12, 0.6]} />{M('#fffdf8')}</mesh>; })}
    <mesh position={[0, 2.5, 0]}><sphereGeometry args={[0.05, 8, 6]} />{M('#d9c3a0')}</mesh>
    {[-0.55, 0.55].map(x => <group key={x} position={[x, 0, 0.1]}>
      <RoundedBox args={[0.55, 0.1, 1.5]} radius={0.04} smoothness={2} position={[0, 0.22, 0.1]}>{M('#ffffff', 0.6)}</RoundedBox>
      <RoundedBox args={[0.5, 0.07, 1.4]} radius={0.03} smoothness={2} position={[0, 0.3, 0.12]}>{M('#e6f5f4', 1)}</RoundedBox>
      <mesh position={[0, 0.45, -0.55]} rotation={[0.6, 0, 0]}><boxGeometry args={[0.5, 0.06, 0.5]} />{M('#e6f5f4', 1)}</mesh>
      {[-0.22, 0.22].flatMap(xx => [-0.5, 0.7].map(z => <mesh key={`${xx}${z}`} position={[xx, 0.09, z]}><cylinderGeometry args={[0.02, 0.02, 0.18, 6]} />{M('#ffffff')}</mesh>))}
      <mesh position={[0, 0.34, 0.55]}><boxGeometry args={[0.46, 0.01, 0.4]} />{M(x < 0 ? '#7fd0c0' : '#ffb3a7', 1)}</mesh>
    </group>)}
    <mesh position={[0, 0.25, 0.95]}><cylinderGeometry args={[0.16, 0.16, 0.03, 16]} />{M('#ffffff')}</mesh>
    <mesh position={[0, 0.12, 0.95]}><cylinderGeometry args={[0.02, 0.03, 0.24, 6]} />{M('#ffffff')}</mesh>
    <mesh position={[0.04, 0.33, 0.95]}><cylinderGeometry args={[0.035, 0.03, 0.12, 10]} />{M('#ffb347', 0.2, { transparent: true, opacity: 0.85 })}</mesh>
  </group>;
}

/** Shallow emerald lagoon pool in the sand, rimmed by smooth stones and a sandbar. */
function EmeraldLagoon() {
  return <group>
    <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.5, 1, 1]}><circleGeometry args={[1.6, 40]} />{M('#f6e7c4', 1)}</mesh>
    <mesh position={[0, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.5, 1, 1]}><circleGeometry args={[1.35, 40]} />{M('#7fe3d2', 0.12, { transparent: true, opacity: 0.85 })}</mesh>
    <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.5, 1, 1]}><circleGeometry args={[0.85, 40]} />{M('#3fc1b8', 0.1, { transparent: true, opacity: 0.7 })}</mesh>
    <mesh position={[0, 0.032, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.5, 1, 1]}><ringGeometry args={[1.25, 1.35, 40]} />{M('#ffffff', 0.5, { transparent: true, opacity: 0.6 })}</mesh>
    {Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2 + 0.2; return <mesh key={i} position={[Math.cos(a) * 2.1, 0.06, Math.sin(a) * 1.42]} scale={[1, 0.55, 0.8]}><sphereGeometry args={[0.12 + (i % 3) * 0.04, 10, 8]} />{M(i % 2 ? '#d8d0c0' : '#c8bfae', 0.95)}</mesh>; })}
  </group>;
}

/** A craggy limestone headland with a little lookout deck and railing on top. */
function RockyPoint() {
  return <group>
    {[[0, 0.6, 0, 1.3], [-0.9, 0.35, 0.4, 0.8], [0.9, 0.4, -0.3, 0.9], [0.2, 1.4, -0.2, 0.85], [-0.4, 0.2, 1.0, 0.55]].map(([x, y, z, r], i) => <mesh key={i} position={[x, y, z]} scale={[1, 0.85, 0.9]} rotation={[0, i, 0]}><dodecahedronGeometry args={[r, 0]} />{M(['#cfc6b2', '#bdb4a0', '#d8d0bc'][i % 3], 0.95, { flatShading: true })}</mesh>)}
    {[[0.6, 1.2, 0.8], [-0.7, 0.8, -0.5], [0.3, 2.0, 0.3]].map(([x, y, z], i) => <mesh key={`g${i}`} position={[x, y, z]} scale={[1, 0.4, 1]}><sphereGeometry args={[0.22, 8, 6]} />{M('#7fae5e', 0.9)}</mesh>)}
    <group position={[0.2, 2.1, -0.2]}>
      <mesh><cylinderGeometry args={[0.55, 0.55, 0.06, 14]} />{M('#c99f68')}</mesh>
      {Array.from({ length: 9 }, (_, i) => { const a = i / 9 * Math.PI * 1.4 + 0.8; return <mesh key={i} position={[Math.cos(a) * 0.52, 0.22, Math.sin(a) * 0.52]}><cylinderGeometry args={[0.015, 0.015, 0.4, 5]} />{M('#9a7350')}</mesh>; })}
      <mesh position={[0, 0.4, 0]} rotation={[Math.PI / 2, 0, 0.8]}><torusGeometry args={[0.52, 0.015, 5, 20, Math.PI * 1.4]} />{M('#9a7350')}</mesh>
      <mesh position={[0.25, 0.25, 0.1]} rotation={[0, -0.6, 0]}><boxGeometry args={[0.35, 0.05, 0.12]} />{M('#9a7350')}</mesh>
    </group>
  </group>;
}

export default function IslandDecor({ kind, lit = true }: { kind: string; lit?: boolean }) {
  switch (kind) {
    case 'egg_swing_chair': return <EggSwingChair />;
    case 'shell_border': return <ShellBorder />;
    case 'beach_cabana': return <BeachCabana />;
    case 'coconut_lantern': return <CoconutLantern lit={lit} />;
    case 'coral_garden': return <CoralGarden />;
    case 'twin_hammock': return <TwinHammock />;
    case 'foot_wash': return <FootWash />;
    case 'flower_arch': return <FlowerArch />;
    case 'boardwalk': return <Boardwalk />;
    case 'mini_lighthouse': return <MiniLighthouse lit={lit} />;
    case 'resort_parasol': return <ResortParasol />;
    case 'emerald_lagoon': return <EmeraldLagoon />;
    case 'rocky_point': return <RockyPoint />;
    default: return null;
  }
}
