import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import DecorLight from './DecorLight';
import { Steam } from './RetreatModels';

/**
 * More saunas to soak in, each usable with the 'soak' activity (bathers sit at the centre, facing +z).
 * - sauna_barrel: Nordic barrel sauna on a little deck, glass front, round back window.
 * - sauna_smoke:  Finnish smoke sauna (savusauna), dark log cabin with smoke drifting from the roof.
 * - sauna_sento:  retro neighbourhood bathhouse sauna (inspired by Kyoto's retro sento saunas): neon sign,
 *                 tiled dry sauna with a sauna TV and 12-minute clock, a cold plunge and two outdoor-air chairs.
 * - sauna_kiln:   Korean charcoal kiln sauna (숯가마 한증막): open clay dome, burlap mats, roasted eggs and sikhye.
 *
 * Performance: every model shares a handful of module-level materials, logs use one instanced mesh,
 * and nothing casts shadows except the main shells.
 */
export const SAUNA_VARIANT_IDS = ['sauna_barrel', 'sauna_smoke', 'sauna_sento', 'sauna_kiln'];
/** Saunas where the 로울리 (pour water on hot stones) course is offered. */
export const LOYLY_SAUNA_IDS = ['nordic_sauna', 'sauna_barrel', 'sauna_smoke'];

const std = (color: string, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...extra });
const M = {
  cedar: std('#c99a66'), cedarShell: std('#c99a66', { side: THREE.DoubleSide }), cedarDark: std('#a57a4f'), cedarLight: std('#ddb683'),
  log: std('#5a4636'), logEnd: std('#8a6a4c'), soot: std('#2f2a27'),
  stone: std('#5f625c'), stoneLight: std('#7b7d74'), iron: std('#3d4346'),
  glass: std('#cfe6ec', { transparent: true, opacity: 0.32, roughness: 0.1, side: THREE.DoubleSide, depthWrite: false }),
  water: std('#9fd6e6', { roughness: 0.08 }), warmGlow: std('#ffe2a8', { emissive: '#ffb35c', emissiveIntensity: 0.8 }),
  towel: std('#f6f1e7'), towelBlue: std('#cfe3ef'), birch: std('#ece6da'), leaf: std('#6f9a4f'),
  tileCream: std('#f4ecd8'), tileBlue: std('#a9d3e3', { roughness: 0.4 }), tileGrout: std('#e6dcc6'),
  plasticWhite: std('#f7f7f2', { roughness: 0.5 }), plasticBlue: std('#7fb7dc', { roughness: 0.5 }),
  clay: std('#c98c64'), clayDark: std('#a86d4b'), burlap: std('#d8c39a'), charcoal: std('#262322'),
  ember: std('#ff8a4c', { emissive: '#ff6a2b', emissiveIntensity: 1.2 }), egg: std('#e7c6a0'), sikhye: std('#f3e7c6'),
  neonRed: std('#ff6b6b', { emissive: '#ff4d4d', emissiveIntensity: 1.4 }), neonYellow: std('#ffe066', { emissive: '#ffd23f', emissiveIntensity: 1.4 }), neonGreen: std('#7be495', { emissive: '#41d36b', emissiveIntensity: 1.4 }),
  tvBody: std('#2b2d31'), tvScreen: std('#9fd3ff', { emissive: '#6fb4ff', emissiveIntensity: 0.6 }), clockFace: std('#fffaf0'), clockRed: std('#e05a4f'),
};

/** Sauna bench behind the bather (top at y≈0.56), same footprint as the original Nordic sauna. */
const Bench = ({ w = 2, z = -0.65, mat = M.cedarLight }: { w?: number; z?: number; mat?: THREE.Material }) =>
  <mesh position={[0, 0.38, z]} material={mat}><boxGeometry args={[w, 0.36, 0.6]} /></mesh>;

/** Iron stove with a cap of stones; thick steam bursts while someone pours water (active). */
function Stove({ position, active }: { position: [number, number, number]; active?: boolean }) {
  return <group position={position}>
    <mesh position={[0, 0.35, 0]} material={M.iron}><cylinderGeometry args={[0.2, 0.17, 0.7, 12]} /></mesh>
    {[0, 1, 2, 3].map(i => <mesh key={i} position={[Math.cos(i * 1.6) * 0.08, 0.74, Math.sin(i * 1.6) * 0.08]} material={i % 2 ? M.stone : M.stoneLight}><dodecahedronGeometry args={[0.08, 0]} /></mesh>)}
    {active && <><Steam y={0.8} /><group rotation={[0, 1.4, 0]}><Steam y={0.85} /></group></>}
  </group>;
}

const Bucket = ({ position }: { position: [number, number, number] }) => <group position={position}>
  <mesh material={M.cedarDark}><cylinderGeometry args={[0.13, 0.11, 0.2, 12]} /></mesh>
  <mesh position={[0, 0.095, 0]} rotation={[-Math.PI / 2, 0, 0]} material={M.water}><circleGeometry args={[0.115, 12]} /></mesh>
  <mesh position={[0.1, 0.16, 0]} rotation={[0, 0, -0.6]} material={M.cedarDark}><cylinderGeometry args={[0.012, 0.012, 0.3, 6]} /></mesh>
</group>;

/** Birch whisk (vihta): white handle and a bundle of leaves. */
const Vihta = ({ position, rotation = [0, 0, 0.2] }: { position: [number, number, number]; rotation?: [number, number, number] }) => <group position={position} rotation={rotation}>
  <mesh material={M.birch}><cylinderGeometry args={[0.012, 0.012, 0.35, 6]} /></mesh>
  <mesh position={[0, -0.22, 0]} scale={[1, 1.4, 0.45]} material={M.leaf}><sphereGeometry args={[0.1, 10, 8]} /></mesh>
</group>;

/** 1 · Nordic barrel sauna */
function Barrel({ active }: { active?: boolean }) {
  return <group>
    <mesh position={[0, 0.06, 0.3]} material={M.cedarDark}><boxGeometry args={[2.6, 0.12, 3.4]} /></mesh>
    {[-0.8, 0.8].map(z => <mesh key={z} position={[0, 0.2, z]} material={M.cedarDark}><boxGeometry args={[2.0, 0.18, 0.22]} /></mesh>)}
    <group position={[0, 1.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
      {/* Barrel staves (open at the front, so you can see the bather through the glass door) */}
      <mesh material={M.cedarShell} castShadow><cylinderGeometry args={[1.08, 1.08, 2.3, 24, 1, true]} /></mesh>
      {[-0.95, 0, 0.95].map(y => <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} material={M.iron}><torusGeometry args={[1.1, 0.025, 6, 32]} /></mesh>)}
      {/* Back wall with a round glowing window; front glass door */}
      <mesh position={[0, -1.14, 0]} rotation={[-Math.PI / 2, 0, 0]} material={M.cedarDark}><circleGeometry args={[1.07, 24]} /></mesh>
      <mesh position={[0.45, -1.13, -0.3]} rotation={[-Math.PI / 2, 0, 0]} material={M.warmGlow}><circleGeometry args={[0.22, 16]} /></mesh>
      <mesh position={[0, 1.14, 0]} rotation={[-Math.PI / 2, 0, 0]} material={M.glass}><circleGeometry args={[1.07, 24]} /></mesh>
    </group>
    {/* Floor inside, bench, stove and chimney */}
    <mesh position={[0, 0.24, 0]} material={M.cedarLight}><boxGeometry args={[1.5, 0.04, 2.2]} /></mesh>
    <Bench w={1.7} z={-0.55} />
    <Stove position={[0.62, 0.24, 0.45]} active={active} />
    <mesh position={[0.62, 2.45, 0.45]} material={M.iron}><cylinderGeometry args={[0.08, 0.09, 0.5, 10]} /></mesh>
    <Steam y={1.1} />
    <pointLight position={[0, 1.6, -0.4]} color="#ffce87" intensity={1.6} distance={3.5} />
    {/* Porch: bucket, towels on a stool, a whisk by the door */}
    <Bucket position={[-0.7, 0.22, 1.55]} />
    <group position={[0.75, 0, 1.6]}>
      <mesh position={[0, 0.22, 0]} material={M.cedarDark}><boxGeometry args={[0.45, 0.06, 0.32]} /></mesh>
      {[-0.17, 0.17].map(x => <mesh key={x} position={[x, 0.1, 0]} material={M.cedarDark}><boxGeometry args={[0.05, 0.2, 0.28]} /></mesh>)}
      <mesh position={[0, 0.29, 0]} material={M.towel}><boxGeometry args={[0.32, 0.08, 0.26]} /></mesh>
    </group>
    <Vihta position={[-0.9, 1.4, 1.2]} />
  </group>;
}

/** 2 · Finnish smoke sauna: stacked dark logs (one instanced mesh), sod roof, smoke curling out. */
function SmokeSauna({ active }: { active?: boolean }) {
  const logs = useRef<THREE.InstancedMesh>(null);
  const placements = useMemo(() => {
    const out: { p: [number, number, number]; r: [number, number, number]; len: number }[] = [];
    for (let i = 0; i < 7; i++) {
      const y = 0.22 + i * 0.28;
      out.push({ p: [0, y, -1.1], r: [0, 0, Math.PI / 2], len: 2.7 });
      out.push({ p: [-1.2, y + 0.14, 0], r: [Math.PI / 2, 0, 0], len: 2.5 });
      out.push({ p: [1.2, y + 0.14, 0], r: [Math.PI / 2, 0, 0], len: 2.5 });
    }
    return out;
  }, []);
  React.useLayoutEffect(() => {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3();
    placements.forEach((l, i) => { q.setFromEuler(e.set(...l.r)); s.set(1, l.len, 1); m.compose(new THREE.Vector3(...l.p), q, s); logs.current?.setMatrixAt(i, m); });
    if (logs.current) logs.current.instanceMatrix.needsUpdate = true;
  }, [placements]);
  return <group>
    <mesh position={[0, 0.06, 0]} material={M.stone}><boxGeometry args={[2.8, 0.12, 2.6]} /></mesh>
    <instancedMesh ref={logs} args={[undefined, undefined, placements.length]} material={M.log} castShadow><cylinderGeometry args={[0.15, 0.15, 1, 10]} /></instancedMesh>
    {/* Sod roof: two sloped slabs of grass over dark boards */}
    {[-1, 1].map(side => <group key={side} position={[side * 0.72, 2.45, 0]} rotation={[0, 0, -side * 0.45]}>
      <mesh material={M.soot}><boxGeometry args={[1.7, 0.08, 2.7]} /></mesh>
      <mesh position={[0, 0.08, 0]} material={M.leaf}><boxGeometry args={[1.66, 0.1, 2.66]} /></mesh>
    </group>)}
    <mesh position={[0, 0.24, 0]} material={M.cedarDark}><boxGeometry args={[2.2, 0.04, 2.0]} /></mesh>
    <Bench w={2} mat={M.cedarDark} />
    {/* Big stone heap where the fire was; soft glow and lazy smoke from the roof ridge */}
    <group position={[-0.7, 0.26, 0.35]}>
      {[0, 1, 2, 3, 4, 5].map(i => <mesh key={i} position={[Math.cos(i) * 0.18, 0.12 + (i % 3) * 0.1, Math.sin(i) * 0.15]} material={i % 2 ? M.stone : M.stoneLight}><dodecahedronGeometry args={[0.13, 0]} /></mesh>)}
      <mesh position={[0, 0.06, 0]} material={M.ember}><sphereGeometry args={[0.1, 8, 6]} /></mesh>
      {active && <><Steam y={0.55} /><group rotation={[0, 2, 0]}><Steam y={0.6} /></group></>}
    </group>
    <group position={[0, 2.2, -0.2]}><Steam y={0.5} /></group>
    <pointLight position={[-0.4, 1.0, 0.2]} color="#ff9c5a" intensity={1.4} distance={3} />
    <Vihta position={[0.9, 1.5, 1.05]} rotation={[0, 0, -0.2]} />
    <Bucket position={[0.75, 0.32, 0.6]} />
    {/* Lake ladder hint: a short wooden jetty in front */}
    <mesh position={[0, 0.08, 1.8]} material={M.cedarDark}><boxGeometry args={[0.9, 0.06, 1.0]} /></mesh>
  </group>;
}

/** Cream-and-blue bathhouse tiles, drawn once into a small canvas texture shared by every sento. */
let tileTex: THREE.CanvasTexture | null = null;
function tileMaterial() {
  if (!tileTex) {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d')!;
    g.fillStyle = '#e6dcc6'; g.fillRect(0, 0, 64, 64);
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = y < 2 ? '#f4ecd8' : '#a9d3e3'; g.fillRect(x * 16 + 1, y * 16 + 1, 14, 14); }
    tileTex = new THREE.CanvasTexture(c); tileTex.wrapS = tileTex.wrapT = THREE.RepeatWrapping; tileTex.repeat.set(4, 2); tileTex.colorSpace = THREE.SRGBColorSpace;
  }
  return new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.5 });
}

/** 3 · Retro neighbourhood bathhouse sauna */
function Sento({ active }: { active?: boolean }) {
  const tiles = useMemo(tileMaterial, []);
  const hand = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => { if (hand.current) hand.current.rotation.z = -(clock.elapsedTime % 60) / 60 * Math.PI * 2; });
  return <group>
    <mesh position={[0, 0.06, 0.4]} material={M.tileGrout}><boxGeometry args={[3.6, 0.12, 3.4]} /></mesh>
    {/* Tiled sauna room: back and two side walls, glass front */}
    <mesh position={[0, 1.2, -1.1]} material={tiles} castShadow><boxGeometry args={[2.6, 2.3, 0.14]} /></mesh>
    {[-1.25, 1.25].map(x => <mesh key={x} position={[x, 1.2, 0]} material={tiles}><boxGeometry args={[0.12, 2.3, 2.3]} /></mesh>)}
    <mesh position={[0, 2.4, 0]} material={M.cedarDark}><boxGeometry args={[2.8, 0.14, 2.5]} /></mesh>
    <mesh position={[0.35, 1.2, 1.12]} material={M.glass}><boxGeometry args={[1.8, 2.2, 0.04]} /></mesh>
    {/* Two-step wooden benches, sauna TV and the 12-minute clock with its red hand */}
    <mesh position={[0, 0.24, 0]} material={M.cedarLight}><boxGeometry args={[2.3, 0.04, 2.1]} /></mesh>
    <Bench w={2.3} z={-0.7} mat={M.cedar} />
    <mesh position={[0, 0.72, -0.95]} material={M.cedarLight}><boxGeometry args={[2.3, 0.36, 0.3]} /></mesh>
    <group position={[-0.6, 1.75, -1.02]}>
      <mesh material={M.tvBody}><boxGeometry args={[0.6, 0.38, 0.06]} /></mesh>
      <mesh position={[0, 0, 0.032]} material={M.tvScreen}><planeGeometry args={[0.52, 0.3]} /></mesh>
    </group>
    <group position={[0.6, 1.75, -1.02]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} material={M.clockFace}><cylinderGeometry args={[0.18, 0.18, 0.04, 20]} /></mesh>
      <mesh ref={hand} position={[0, 0, 0.03]} material={M.clockRed}><boxGeometry args={[0.02, 0.15, 0.01]} /></mesh>
    </group>
    <Stove position={[1.0, 0.24, -0.2]} active={active} />
    <pointLight position={[0, 1.8, -0.3]} color="#ffd9a0" intensity={1.4} distance={3.5} />
    {/* Neon sign on the roof: red, yellow, green tubes like a riverside bathhouse at night */}
    <group position={[0, 2.85, 0.9]}>
      <mesh material={M.tvBody}><boxGeometry args={[1.8, 0.5, 0.08]} /></mesh>
      {[[-0.55, M.neonRed], [0, M.neonYellow], [0.55, M.neonGreen]].map(([x, mat], i) => <mesh key={i} position={[x as number, 0, 0.06]} material={mat as THREE.Material}><torusGeometry args={[0.14, 0.03, 6, 16]} /></mesh>)}
      <DecorLight position={[0, 0, 0.3]} color="#ffd2a0" intensity={0.6} distance={2.5} />
    </group>
    {/* Cold plunge (水風呂) and two outdoor-air chairs to the right */}
    <group position={[2.2, 0, 0.2]}>
      <mesh position={[0, 0.3, 0]} material={tiles}><boxGeometry args={[1.0, 0.6, 1.0]} /></mesh>
      <mesh position={[0, 0.61, 0]} rotation={[-Math.PI / 2, 0, 0]} material={M.water}><planeGeometry args={[0.84, 0.84]} /></mesh>
    </group>
    {[0.9, 1.7].map(z => <group key={z} position={[2.2, 0, z + 0.2]} rotation={[0, -Math.PI / 2, 0]}>
      <mesh position={[0, 0.3, 0]} rotation={[-0.25, 0, 0]} material={z === 0.9 ? M.plasticWhite : M.plasticBlue}><boxGeometry args={[0.5, 0.05, 0.9]} /></mesh>
      <mesh position={[0, 0.55, -0.45]} rotation={[0.9, 0, 0]} material={z === 0.9 ? M.plasticWhite : M.plasticBlue}><boxGeometry args={[0.5, 0.05, 0.5]} /></mesh>
      {[-0.2, 0.2].map(x => <mesh key={x} position={[x, 0.14, 0]} material={M.iron}><boxGeometry args={[0.03, 0.28, 0.7]} /></mesh>)}
    </group>)}
    <Bucket position={[-1.6, 0.18, 1.3]} />
  </group>;
}

/** 4 · Korean charcoal kiln sauna (숯가마 한증막) */
function Kiln({ active }: { active?: boolean }) {
  // Open the dome toward the front (+z) so the bather inside stays visible.
  const gap = 1.0;
  return <group>
    <mesh position={[0, 0.05, 0.3]} material={M.clayDark}><cylinderGeometry args={[1.9, 1.95, 0.1, 28]} /></mesh>
    {/* Tall enough that a seated bather's head stays inside the dome */}
    <mesh position={[0, 0.1, 0]} scale={[1, 1.2, 1]} castShadow>
      <sphereGeometry args={[1.45, 28, 16, Math.PI / 2 + gap, Math.PI * 2 - gap * 2, 0, Math.PI / 2]} />
      <meshStandardMaterial color="#c98c64" roughness={0.95} side={THREE.DoubleSide} />
    </mesh>
    {/* A little chimney on top */}
    <mesh position={[0.3, 1.86, -0.3]} material={M.clayDark}><cylinderGeometry args={[0.12, 0.15, 0.35, 10]} /></mesh>
    {/* Burlap mats on the floor, glowing charcoal at the back */}
    {[-0.45, 0, 0.45].map(x => <mesh key={x} position={[x, 0.12, -0.1]} material={M.burlap}><boxGeometry args={[0.42, 0.04, 1.1]} /></mesh>)}
    <group position={[0, 0.12, -1.0]}>
      {[0, 1, 2, 3, 4].map(i => <mesh key={i} position={[(i - 2) * 0.13, 0.05 + (i % 2) * 0.05, (i % 2) * 0.06]} material={i === 2 ? M.ember : M.charcoal}><boxGeometry args={[0.12, 0.08, 0.08]} /></mesh>)}
      {active && <Steam y={0.3} />}
    </group>
    <pointLight position={[0, 0.7, -0.6]} color="#ff9b5c" intensity={1.5} distance={2.8} />
    {/* Outside: a tray with roasted eggs and sikhye, plus a folded pink towel */}
    <group position={[1.35, 0, 1.25]}>
      <mesh position={[0, 0.25, 0]} material={M.cedarDark}><boxGeometry args={[0.6, 0.05, 0.4]} /></mesh>
      {[0, 1, 2].map(i => <mesh key={i} position={[-0.17 + i * 0.12, 0.31, -0.05]} scale={[1, 1.25, 1]} material={M.egg}><sphereGeometry args={[0.05, 10, 8]} /></mesh>)}
      <mesh position={[0.18, 0.33, 0.06]} material={M.sikhye}><cylinderGeometry args={[0.06, 0.05, 0.12, 12]} /></mesh>
      {[-0.22, 0.22].map(x => <mesh key={x} position={[x, 0.12, 0]} material={M.cedarDark}><boxGeometry args={[0.05, 0.24, 0.35]} /></mesh>)}
    </group>
  </group>;
}

export function SaunaVariant({ kind, active }: { kind: string; active?: boolean }) {
  switch (kind) {
    case 'sauna_barrel': return <Barrel active={active} />;
    case 'sauna_smoke': return <SmokeSauna active={active} />;
    case 'sauna_sento': return <Sento active={active} />;
    case 'sauna_kiln': return <Kiln active={active} />;
    default: return null;
  }
}
