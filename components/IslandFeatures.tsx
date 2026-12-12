import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

/**
 * What makes each travel island feel like itself (see design/refs/islands_concept.png):
 * - Kaikōura: sea otters floating on their backs and little blue penguins waddling on the shingle.
 * - Red Sea: shoals of vividly coloured reef fish right under the surface around the island.
 * - Antalya: rows of all-white resort loungers (WhiteLounger item).
 * - Bali / Gili: coconut juice stalls and a vintage bric-a-brac stall (items).
 * - Santorini: the cliff village glows at night with warm windows and a lantern-lit path.
 * Every animal and prop is a generic, original design.
 */
const R = 22;
const M = (c: string, x: Record<string, unknown> = {}) => <meshStandardMaterial color={c} roughness={0.7} {...x} />;

// ------------------------------------------------------------------ Kaikōura

/** Sea otter floating on its back, paws on its chest holding a shell, bobbing on the swell. */
function Otter() {
  return <group>
    <mesh scale={[0.32, 0.16, 0.55]}><sphereGeometry args={[1, 16, 12]} />{M('#6b4a32')}</mesh>
    <mesh position={[0, 0.08, 0.05]} scale={[0.22, 0.1, 0.38]}><sphereGeometry args={[1, 14, 10]} />{M('#8a6648')}</mesh>
    {/* Pale face */}
    <mesh position={[0, 0.1, 0.52]}><sphereGeometry args={[0.17, 16, 12]} />{M('#d9c3a3')}</mesh>
    {[-1, 1].map(s => <mesh key={s} position={[s * 0.12, 0.2, 0.5]}><sphereGeometry args={[0.04, 8, 6]} />{M('#6b4a32')}</mesh>)}
    {[-1, 1].map(s => <mesh key={`e${s}`} position={[s * 0.06, 0.22, 0.62]}><sphereGeometry args={[0.018, 8, 6]} />{M('#1b1410')}</mesh>)}
    <mesh position={[0, 0.17, 0.68]}><sphereGeometry args={[0.025, 8, 6]} />{M('#2a1d14')}</mesh>
    {/* Paws holding a little shell */}
    {[-1, 1].map(s => <mesh key={`p${s}`} position={[s * 0.07, 0.17, 0.3]}><sphereGeometry args={[0.045, 8, 6]} />{M('#5a3d29')}</mesh>)}
    <mesh position={[0, 0.2, 0.3]} rotation={[0.4, 0, 0]}><coneGeometry args={[0.05, 0.04, 8]} />{M('#f2d6c4')}</mesh>
    {/* Feet and tail up out of the water */}
    {[-1, 1].map(s => <mesh key={`f${s}`} position={[s * 0.1, 0.1, -0.5]} rotation={[-0.6, 0, 0]} scale={[1, 0.4, 1.4]}><sphereGeometry args={[0.07, 8, 6]} />{M('#4e3523')}</mesh>)}
    <mesh position={[0, 0.03, -0.62]} rotation={[-0.3, 0, 0]} scale={[0.6, 0.25, 1.6]}><sphereGeometry args={[0.1, 8, 6]} />{M('#4e3523')}</mesh>
  </group>;
}

/** Little blue penguin: slate-blue back, white front, small and round. */
function Penguin() {
  return <group>
    <mesh position={[0, 0.2, 0]} scale={[0.15, 0.2, 0.14]}><sphereGeometry args={[1, 16, 12]} />{M('#4f6f99')}</mesh>
    <mesh position={[0, 0.19, 0.045]} scale={[0.115, 0.17, 0.1]}><sphereGeometry args={[1, 14, 10]} />{M('#f7f7f2')}</mesh>
    <mesh position={[0, 0.42, 0.01]}><sphereGeometry args={[0.095, 14, 10]} />{M('#4f6f99')}</mesh>
    {[-1, 1].map(s => <mesh key={s} position={[s * 0.04, 0.44, 0.08]}><sphereGeometry args={[0.014, 8, 6]} />{M('#111')}</mesh>)}
    <mesh position={[0, 0.41, 0.11]} rotation={[Math.PI / 2, 0, 0]}><coneGeometry args={[0.018, 0.06, 6]} />{M('#2b2b2b')}</mesh>
    {[-1, 1].map(s => <mesh key={`w${s}`} position={[s * 0.14, 0.22, 0]} rotation={[0, 0, s * 0.25]} scale={[0.25, 1, 0.6]}><sphereGeometry args={[0.1, 8, 6]} />{M('#41608a')}</mesh>)}
    {[-1, 1].map(s => <mesh key={`f${s}`} position={[s * 0.05, 0.01, 0.05]} scale={[1, 0.3, 1.4]}><sphereGeometry args={[0.04, 8, 6]} />{M('#f0a3a8')}</mesh>)}
  </group>;
}

export function KaikouraCritters() {
  const otters = useMemo(() => Array.from({ length: 7 }, (_, i) => ({ a: -0.9 + i * 0.42, r: R + 4 + (i % 3) * 1.6, ph: i * 1.7 })), []);
  const penguins = useMemo(() => Array.from({ length: 9 }, (_, i) => ({ a: 1.9 + (i % 5) * 0.08 + Math.floor(i / 5) * 1.6, r: R - 1.2 - (i % 2) * 0.6, ph: i * 2.1 })), []);
  const oRefs = useRef<Array<THREE.Group | null>>([]);
  const pRefs = useRef<Array<THREE.Group | null>>([]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    otters.forEach((o, i) => { const g = oRefs.current[i]; if (!g) return; const a = o.a + Math.sin(t * 0.05 + o.ph) * 0.05; g.position.set(Math.cos(a) * o.r, -0.6 + Math.sin(t * 1.2 + o.ph) * 0.04, Math.sin(a) * o.r); g.rotation.set(Math.sin(t * 1.2 + o.ph) * 0.06, -a + Math.sin(t * 0.3 + o.ph) * 0.6, Math.sin(t * 0.9 + o.ph) * 0.05); });
    // Penguins waddle a few steps along the shore and back.
    penguins.forEach((p, i) => { const g = pRefs.current[i]; if (!g) return; const s = Math.sin(t * 0.25 + p.ph); const a = p.a + s * 0.06; g.position.set(Math.cos(a) * p.r, Math.abs(Math.sin(t * 6 + p.ph)) * 0.02, Math.sin(a) * p.r); g.rotation.set(0, -a + (Math.cos(t * 0.25 + p.ph) > 0 ? 0 : Math.PI), Math.sin(t * 6 + p.ph) * 0.12); });
  });
  return <group>
    {otters.map((_, i) => <group key={`o${i}`} ref={el => { oRefs.current[i] = el; }} scale={1.3}><Otter /></group>)}
    {penguins.map((_, i) => <group key={`p${i}`} ref={el => { pRefs.current[i] = el; }} scale={1.25}><Penguin /></group>)}
  </group>;
}

// ------------------------------------------------------------------ Red Sea

const REEF_COLORS: Array<[string, string]> = [['#ff5fa8', '#ffb347'], ['#7a3cff', '#ffe14d'], ['#00c2ff', '#0b3bd6'], ['#ff7a1a', '#ffffff'], ['#3cff9a', '#0a8f6a'], ['#ffd400', '#1a1a1a']];

/** Shoals of bright reef fish (anthias pinks, purple-and-yellow, electric blue) circling in the shallows. */
export function RedSeaFish() {
  const fish = useMemo(() => Array.from({ length: 42 }, (_, i) => ({ shoal: i % 6, k: Math.floor(i / 6), r: R + 2.6 + (i % 6) * 0.9 + (Math.floor(i / 6) % 3) * 0.35 })), []);
  const refs = useRef<Array<THREE.Group | null>>([]);
  const corals = useMemo(() => Array.from({ length: 26 }, (_, i) => ({ a: i * 0.241, r: R + 2.5 + (i % 4) * 1.4, c: ['#ff6f91', '#ffb347', '#c86bff', '#ff4f4f'][i % 4], s: 0.35 + (i % 3) * 0.15 })), []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    fish.forEach((f, i) => { const g = refs.current[i]; if (!g) return; const dir = f.shoal % 2 ? 1 : -1; const a = f.shoal * 1.05 + f.k * 0.07 + t * 0.09 * dir; g.position.set(Math.cos(a) * f.r, -0.85 + Math.sin(t * 2 + i) * 0.04, Math.sin(a) * f.r); g.rotation.set(0, -a + (dir > 0 ? Math.PI : 0), Math.sin(t * 8 + i) * 0.15); });
  });
  return <group>
    {fish.map((f, i) => { const [a, b] = REEF_COLORS[f.shoal]; return <group key={i} ref={el => { refs.current[i] = el; }}>
      <mesh scale={[0.06, 0.1, 0.2]}><sphereGeometry args={[1, 10, 8]} /><meshStandardMaterial color={a} emissive={a} emissiveIntensity={0.35} /></mesh>
      <mesh position={[0, 0, -0.22]} rotation={[Math.PI / 2, 0, 0]} scale={[0.4, 1, 1]}><coneGeometry args={[0.08, 0.12, 4]} /><meshStandardMaterial color={b} emissive={b} emissiveIntensity={0.25} /></mesh>
      <mesh position={[0, 0.02, 0.04]} scale={[0.065, 0.04, 0.08]}><sphereGeometry args={[1, 8, 6]} /><meshStandardMaterial color={b} /></mesh>
    </group>; })}
    {/* Coral heads seen through the clear water */}
    {corals.map((c, i) => <mesh key={`c${i}`} position={[Math.cos(c.a) * c.r, -1.25, Math.sin(c.a) * c.r]} scale={[c.s, c.s * 0.6, c.s]}><icosahedronGeometry args={[1, 1]} /><meshStandardMaterial color={c.c} flatShading roughness={0.9} /></mesh>)}
  </group>;
}

// ------------------------------------------------------------------ Santorini at night

/** Warm lit windows and a string of lanterns over the cliff village, so the island glows after dark. */
export function SantoriniNightLights() {
  const wins = useMemo(() => Array.from({ length: 34 }, (_, i) => {
    const a = -2.35 + (i / 33) * 1.5 + ((i * 7) % 5) * 0.01;
    const r = 72 + ((i * 13) % 6);
    const tier = i % 3;
    const w = 3 + ((i * 3) % 3);
    return { a, r: r - w / 2 - 0.05, y: 4.6 + tier * 1.5 + ((i * 5) % 3) * 0.4 + 0.3 };
  }), []);
  const lamps = useMemo(() => Array.from({ length: 18 }, (_, i) => { const a = -2.4 + i * 0.09; return { p: [Math.cos(a) * 68, 2.2 + Math.sin(i * 0.7) * 0.6 + (i % 3) * 0.8, Math.sin(a) * 68] as [number, number, number] }; }), []);
  return <group>
    {wins.map((w, i) => <group key={i} position={[Math.cos(w.a) * w.r, w.y, Math.sin(w.a) * w.r]} rotation={[0, -w.a - Math.PI / 2, 0]}>
      {[-0.7, 0.7].map(x => <mesh key={x} position={[x, 0, 0]}><planeGeometry args={[0.5, 0.65]} /><meshBasicMaterial color="#ffc46b" toneMapped={false} side={THREE.DoubleSide} /></mesh>)}
    </group>)}
    {lamps.map((l, i) => <mesh key={`l${i}`} position={l.p}><sphereGeometry args={[0.22, 10, 8]} /><meshBasicMaterial color="#ffd98a" toneMapped={false} /></mesh>)}
    <pointLight position={[-30, 8, -60]} intensity={0.8} distance={60} color="#ffcf8a" />
  </group>;
}

// ------------------------------------------------------------------ Items

/** All-white resort lounger with a white cushion and a rolled towel. */
export function WhiteLounger() {
  const white = '#fbfaf7', frame = '#eceae4';
  return <group>
    {[-0.36, 0.36].map(x => <mesh key={x} position={[x, 0.2, 0.2]}><boxGeometry args={[0.06, 0.08, 1.15]} />{M(frame, { roughness: 0.4 })}</mesh>)}
    {[[-0.36, -0.3], [0.36, -0.3], [-0.36, 0.7], [0.36, 0.7]].map(([x, z], i) => <mesh key={i} position={[x, 0.09, z]}><boxGeometry args={[0.06, 0.18, 0.06]} />{M(frame, { roughness: 0.4 })}</mesh>)}
    <mesh position={[0, 0.27, 0.22]}><boxGeometry args={[0.72, 0.08, 1.1]} />{M(white, { roughness: 0.9 })}</mesh>
    <group position={[0, 0.25, -0.33]} rotation={[0.55, 0, 0]}>
      <mesh position={[0, 0.06, -0.36]}><boxGeometry args={[0.72, 0.08, 0.75]} />{M(white, { roughness: 0.9 })}</mesh>
    </group>
    <mesh position={[0, 0.34, 0.68]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.06, 0.06, 0.6, 12]} />{M('#bfe4f2')}</mesh>
  </group>;
}

/** Bamboo coconut juice stall: thatched roof, a heap of green coconuts and cups with straws ready to go. */
export function CoconutStall() {
  return <group>
    {[[-0.7, -0.35], [0.7, -0.35], [-0.7, 0.35], [0.7, 0.35]].map(([x, z], i) => <mesh key={i} position={[x, 0.85, z]}><cylinderGeometry args={[0.04, 0.045, 1.7, 8]} />{M('#c9a25a')}</mesh>)}
    <mesh position={[0, 1.78, 0]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[1.25, 0.5, 4]} />{M('#d8b46a', { roughness: 1 })}</mesh>
    <mesh position={[0, 0.5, 0.2]}><boxGeometry args={[1.55, 0.08, 0.6]} />{M('#b98a4e')}</mesh>
    <mesh position={[0, 0.25, 0.48]}><boxGeometry args={[1.55, 0.5, 0.04]} />{M('#d9b878')}</mesh>
    {Array.from({ length: 9 }, (_, i) => <mesh key={`c${i}`} position={[-0.55 + (i % 4) * 0.13 + (i > 3 ? 0.06 : 0), 0.62 + (i > 3 ? 0.1 : 0) + (i > 7 ? 0.1 : 0), 0.1 + (i % 2) * 0.12]}><sphereGeometry args={[0.09, 12, 10]} />{M(i % 3 ? '#7cae3e' : '#8fbf4a')}</mesh>)}
    {[0.2, 0.4, 0.6].map(x => <group key={x} position={[x, 0.62, 0.25]}>
      <mesh><cylinderGeometry args={[0.05, 0.04, 0.12, 10]} />{M('#fffdf6', { transparent: true, opacity: 0.85 })}</mesh>
      <mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.045, 0.045, 0.06, 10]} />{M('#f5f1e2')}</mesh>
      <mesh position={[0.015, 0.11, 0]} rotation={[0, 0, -0.2]}><cylinderGeometry args={[0.006, 0.006, 0.14, 5]} />{M('#ff6f91')}</mesh>
    </group>)}
    {/* Chalk sign with a coconut drawn on it */}
    <group position={[0.95, 0.35, 0.55]} rotation={[-0.15, -0.3, 0]}>
      <mesh><boxGeometry args={[0.36, 0.48, 0.03]} />{M('#2f3a33')}</mesh>
      <mesh position={[0, 0.05, 0.02]}><circleGeometry args={[0.08, 14]} /><meshBasicMaterial color="#9fd36a" /></mesh>
      <mesh position={[0, -0.12, 0.02]}><planeGeometry args={[0.22, 0.03]} /><meshBasicMaterial color="#f5f1e2" /></mesh>
    </group>
  </group>;
}

/** Vintage bric-a-brac stall: a fringed awning over a table of old finds (radio, enamel kettle, baskets, postcards). */
export function VintageStall() {
  return <group>
    {[[-0.75, -0.3], [0.75, -0.3]].map(([x, z], i) => <mesh key={i} position={[x, 0.9, z]}><cylinderGeometry args={[0.035, 0.035, 1.8, 8]} />{M('#7a5636')}</mesh>)}
    <mesh position={[0, 1.78, 0.05]} rotation={[0.35, 0, 0]}><boxGeometry args={[1.7, 0.04, 0.9]} />{M('#e9a6a0')}</mesh>
    {Array.from({ length: 12 }, (_, i) => <mesh key={`fr${i}`} position={[-0.78 + i * 0.142, 1.58, 0.48]}><coneGeometry args={[0.06, 0.12, 3]} />{M(i % 2 ? '#f6e7c8' : '#e9a6a0')}</mesh>)}
    <mesh position={[0, 0.5, 0.05]}><boxGeometry args={[1.6, 0.06, 0.7]} />{M('#8a6440')}</mesh>
    {[[-0.7, -0.25], [0.7, -0.25], [-0.7, 0.35], [0.7, 0.35]].map(([x, z], i) => <mesh key={`l${i}`} position={[x, 0.24, z]}><boxGeometry args={[0.05, 0.48, 0.05]} />{M('#6d4c2f')}</mesh>)}
    {/* Retro radio */}
    <group position={[-0.5, 0.63, 0]}>
      <mesh><boxGeometry args={[0.32, 0.2, 0.14]} />{M('#9fd3c7')}</mesh>
      <mesh position={[-0.06, 0, 0.071]}><circleGeometry args={[0.065, 16]} /><meshBasicMaterial color="#e8e0cc" /></mesh>
      <mesh position={[0.09, 0.03, 0.071]}><planeGeometry args={[0.09, 0.05]} /><meshBasicMaterial color="#f4d58d" /></mesh>
      <mesh position={[0.08, 0.16, 0]} rotation={[0, 0, -0.5]}><cylinderGeometry args={[0.004, 0.004, 0.16, 4]} />{M('#b8b8b8', { metalness: 0.6 })}</mesh>
    </group>
    {/* Enamel kettle */}
    <group position={[-0.1, 0.6, 0.1]}>
      <mesh scale={[1, 0.85, 1]}><sphereGeometry args={[0.1, 14, 10]} />{M('#f2efe6', { roughness: 0.3 })}</mesh>
      <mesh position={[0, 0.08, 0]}><cylinderGeometry args={[0.04, 0.05, 0.03, 12]} />{M('#d9443a')}</mesh>
      <mesh position={[0.11, 0.02, 0]} rotation={[0, 0, -0.9]}><cylinderGeometry args={[0.012, 0.02, 0.1, 8]} />{M('#f2efe6')}</mesh>
      <mesh position={[0, 0.1, 0]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.07, 0.008, 6, 14, Math.PI]} />{M('#3a3a3a')}</mesh>
    </group>
    {/* Woven baskets */}
    {[0.25, 0.5].map((x, i) => <mesh key={`b${i}`} position={[x, 0.6, -0.05 + i * 0.15]}><cylinderGeometry args={[0.1 - i * 0.02, 0.08 - i * 0.02, 0.12, 14, 1, true]} />{M('#c9a46a', { side: THREE.DoubleSide })}</mesh>)}
    {/* Postcards on a little rack */}
    <group position={[0.62, 0.72, -0.25]} rotation={[-0.2, 0, 0]}>
      {['#7fc4e8', '#f4b860', '#e98aa8', '#9fd36a'].map((c, i) => <mesh key={c} position={[(i % 2) * 0.13 - 0.06, Math.floor(i / 2) * -0.11, 0]}><planeGeometry args={[0.11, 0.08]} /><meshBasicMaterial color={c} side={THREE.DoubleSide} /></mesh>)}
    </group>
  </group>;
}
