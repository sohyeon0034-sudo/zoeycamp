import React, { useMemo } from 'react';
import * as THREE from 'three';

/** Plants native to each travel destination, so every island has its own greenery. Origin = ground. */
export const REGIONAL_PLANT_IDS = ['olive_tree', 'cypress', 'agave', 'lavender_bush', 'prickly_pear', 'pandanus', 'naupaka', 'ti_plant', 'taro_patch', 'bamboo_clump', 'lupine_patch', 'moss_rock', 'flax_bush', 'cabbage_tree', 'pohutukawa', 'date_palm', 'papyrus', 'orchid_pot'];

const M = (c: string, r = 0.85, extra: Record<string, unknown> = {}) => <meshStandardMaterial color={c} roughness={r} {...extra} />;
const leafy = (c: string) => <meshStandardMaterial color={c} roughness={0.9} flatShading />;

function Trunk({ h, r = 0.12, c = '#7a5a3c', lean = 0 }: { h: number; r?: number; c?: string; lean?: number }) {
  return <mesh position={[Math.sin(lean) * h / 2, h / 2, 0]} rotation={[0, 0, -lean]}><cylinderGeometry args={[r * 0.75, r, h, 7]} />{M(c)}</mesh>;
}

/** Silvery, gnarled olive tree with a loose grey-green crown and tiny olives. */
function OliveTree() {
  return <group>
    <mesh position={[0, 0.6, 0]} rotation={[0, 0, 0.12]}><cylinderGeometry args={[0.13, 0.22, 1.2, 7]} />{M('#8a7a66')}</mesh>
    <mesh position={[0.18, 1.3, 0]} rotation={[0, 0, -0.5]}><cylinderGeometry args={[0.07, 0.11, 0.8, 6]} />{M('#8a7a66')}</mesh>
    <mesh position={[-0.2, 1.3, 0.05]} rotation={[0.2, 0, 0.6]}><cylinderGeometry args={[0.06, 0.1, 0.7, 6]} />{M('#8a7a66')}</mesh>
    {[[0, 1.85, 0, 0.75], [0.55, 1.6, 0.15, 0.55], [-0.55, 1.65, -0.1, 0.55], [0.1, 1.65, 0.5, 0.5], [-0.1, 1.7, -0.5, 0.5]].map(([x, y, z, r], i) => <mesh key={i} position={[x, y, z]} scale={[1, 0.65, 1]}><icosahedronGeometry args={[r, 1]} />{leafy(i % 2 ? '#9aa87a' : '#8a9a6c')}</mesh>)}
    {Array.from({ length: 10 }, (_, i) => <mesh key={`o${i}`} position={[Math.cos(i * 2.4) * 0.7, 1.45 + (i % 3) * 0.12, Math.sin(i * 2.4) * 0.55]}><sphereGeometry args={[0.04, 6, 5]} />{M('#3f4a2a', 0.4)}</mesh>)}
  </group>;
}

/** Tall slim Mediterranean cypress. */
function Cypress() {
  return <group>
    <Trunk h={0.4} r={0.1} c="#6b4a2c" />
    <mesh position={[0, 2.0, 0]} scale={[1, 1, 1]}><cylinderGeometry args={[0.05, 0.38, 3.4, 9]} />{leafy('#2f5a32')}</mesh>
    <mesh position={[0, 1.2, 0]}><sphereGeometry args={[0.4, 9, 7]} />{leafy('#356338')}</mesh>
    <mesh position={[0, 3.7, 0]}><coneGeometry args={[0.1, 0.4, 7]} />{leafy('#2f5a32')}</mesh>
  </group>;
}

/** Spiky blue-green agave rosette. */
function Agave() {
  return <group>{Array.from({ length: 14 }, (_, i) => { const a = i * 2.39996, t = 0.35 + (i % 3) * 0.25; return <mesh key={i} position={[Math.cos(a) * 0.15, 0.35, Math.sin(a) * 0.15]} rotation={[Math.sin(a) * t, 0, -Math.cos(a) * t]}><coneGeometry args={[0.09, 0.8 - (i % 4) * 0.08, 4]} />{M('#7fa8a0', 0.7)}</mesh>; })}</group>;
}

function LavenderBush() {
  const stems = useMemo(() => Array.from({ length: 36 }, (_, i) => ({ a: i * 2.39996, r: 0.1 + (i % 6) * 0.07, h: 0.55 + (i % 4) * 0.08 })), []);
  return <group>
    <mesh position={[0, 0.2, 0]} scale={[1, 0.55, 1]}><icosahedronGeometry args={[0.45, 1]} />{leafy('#8aa47a')}</mesh>
    {stems.map((s, i) => <group key={i} position={[Math.cos(s.a) * s.r, 0, Math.sin(s.a) * s.r]} rotation={[Math.sin(s.a) * 0.3, 0, -Math.cos(s.a) * 0.3]}>
      <mesh position={[0, s.h / 2, 0]}><cylinderGeometry args={[0.008, 0.01, s.h, 4]} />{M('#7f9a6a')}</mesh>
      <mesh position={[0, s.h + 0.06, 0]}><capsuleGeometry args={[0.03, 0.12, 3, 6]} />{M(i % 3 ? '#8f6ac9' : '#a985dd', 0.7)}</mesh>
    </group>)}
  </group>;
}

function PricklyPear() {
  const pads = [[0, 0.35, 0, 0, 0.32], [0.22, 0.75, 0, 0.5, 0.26], [-0.2, 0.78, 0.04, -0.4, 0.26], [0.32, 1.12, 0.02, 0.2, 0.2], [-0.05, 1.12, 0, -0.1, 0.22]];
  return <group>{pads.map(([x, y, z, r, s], i) => <group key={i} position={[x, y, z]} rotation={[0, i, r]}>
    <mesh scale={[1, 1.25, 0.28]}><sphereGeometry args={[s, 12, 10]} />{M('#5f9a4a', 0.6)}</mesh>
    {i > 2 && [-0.06, 0.06].map(dx => <mesh key={dx} position={[dx, s * 1.2, 0]}><sphereGeometry args={[0.045, 8, 6]} />{M('#e0336e', 0.5)}</mesh>)}
  </group>)}</group>;
}

/** Screw pine: stilt roots, a spiral of long strap leaves and an orange pineapple-like fruit. */
function Pandanus() {
  return <group>
    {Array.from({ length: 6 }, (_, i) => { const a = i / 6 * Math.PI * 2; return <mesh key={i} position={[Math.cos(a) * 0.25, 0.3, Math.sin(a) * 0.25]} rotation={[Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5]}><cylinderGeometry args={[0.03, 0.04, 0.75, 5]} />{M('#9a7a5a')}</mesh>; })}
    <Trunk h={2.2} r={0.13} c="#9a8468" lean={0.15} />
    <group position={[0.33, 2.25, 0]}>
      {Array.from({ length: 16 }, (_, i) => { const a = i * 2.39996; return <mesh key={i} position={[Math.cos(a) * 0.35, -0.05 - (i % 3) * 0.05, Math.sin(a) * 0.35]} rotation={[Math.sin(a) * 1.0, a, -Math.cos(a) * 1.0]} scale={[0.08, 1, 0.02]}><boxGeometry args={[1, 0.9, 1]} />{M(i % 2 ? '#4f8a3a' : '#5f9a45')}</mesh>; })}
      <mesh position={[0.1, -0.3, 0.1]} scale={[1, 1.2, 1]}><icosahedronGeometry args={[0.16, 0]} />{M('#f08a2a', 0.6, { flatShading: true })}</mesh>
    </group>
  </group>;
}

/** Beach naupaka: rounded shrub of glossy leaves with little white half-flowers. */
function Naupaka() {
  return <group>
    {[[0, 0.35, 0, 0.5], [0.4, 0.28, 0.1, 0.38], [-0.4, 0.28, -0.05, 0.4]].map(([x, y, z, r], i) => <mesh key={i} position={[x, y, z]} scale={[1, 0.75, 1]}><icosahedronGeometry args={[r, 1]} />{leafy(i % 2 ? '#6fb05a' : '#7fc06a')}</mesh>)}
    {Array.from({ length: 14 }, (_, i) => { const a = i * 2.4; return <mesh key={`f${i}`} position={[Math.cos(a) * 0.5, 0.4 + (i % 3) * 0.1, Math.sin(a) * 0.4]} rotation={[0, a, 0]}><sphereGeometry args={[0.05, 8, 4, 0, Math.PI]} />{M('#ffffff', 0.5, { side: THREE.DoubleSide })}</mesh>; })}
  </group>;
}

/** Hawaiian ti plant: tufts of glossy red and green blade leaves on slim canes. */
function TiPlant() {
  return <group>{[[0, 1.1, '#b8233a'], [0.3, 0.8, '#3f7d3a'], [-0.28, 0.9, '#8a1f3a']].map(([x, h, c], k) => <group key={k} position={[x as number, 0, (k - 1) * 0.15]}>
    <mesh position={[0, (h as number) / 2, 0]}><cylinderGeometry args={[0.025, 0.03, h as number, 5]} />{M('#7a5a3c')}</mesh>
    {Array.from({ length: 9 }, (_, i) => { const a = i * 2.39996; return <mesh key={i} position={[Math.cos(a) * 0.16, (h as number) + 0.08, Math.sin(a) * 0.16]} rotation={[Math.sin(a) * 0.9, a, -Math.cos(a) * 0.9]} scale={[0.1, 0.5, 0.02]}><sphereGeometry args={[1, 8, 6]} />{M(c as string, 0.4)}</mesh>; })}
  </group>)}</group>;
}

/** Taro patch: big heart-shaped leaves on tall stems in a muddy bed. */
function TaroPatch() {
  return <group>
    <mesh position={[0, 0.03, 0]} scale={[1.4, 1, 1]}><cylinderGeometry args={[0.7, 0.75, 0.06, 20]} />{M('#5a4a3a', 1)}</mesh>
    {Array.from({ length: 7 }, (_, i) => { const a = i * 2.39996, r = 0.15 + (i % 3) * 0.2, h = 0.6 + (i % 3) * 0.2; return <group key={i} position={[Math.cos(a) * r * 1.3, 0, Math.sin(a) * r]}>
      <mesh position={[0, h / 2, 0]} rotation={[Math.sin(a) * 0.2, 0, -Math.cos(a) * 0.2]}><cylinderGeometry args={[0.015, 0.02, h, 5]} />{M('#7fa86a')}</mesh>
      <mesh position={[Math.cos(a) * 0.1, h + 0.05, Math.sin(a) * 0.1]} rotation={[-0.9, a, 0]} scale={[1, 1.25, 0.12]}><sphereGeometry args={[0.2, 12, 8]} />{M(i % 2 ? '#3f8a45' : '#4f9a50', 0.5)}</mesh>
    </group>; })}
  </group>;
}

function BambooClump() {
  return <group>{Array.from({ length: 9 }, (_, i) => { const a = i * 2.39996, r = 0.12 + (i % 3) * 0.1, h = 2.4 + (i % 4) * 0.5; return <group key={i} position={[Math.cos(a) * r, 0, Math.sin(a) * r]} rotation={[Math.sin(a) * 0.08, 0, -Math.cos(a) * 0.08]}>
    <mesh position={[0, h / 2, 0]}><cylinderGeometry args={[0.045, 0.05, h, 7]} />{M(i % 2 ? '#8fbf5a' : '#7fae4a', 0.5)}</mesh>
    {Array.from({ length: Math.floor(h / 0.45) }, (_, k) => <mesh key={k} position={[0, 0.45 * (k + 1), 0]}><cylinderGeometry args={[0.055, 0.055, 0.03, 7]} />{M('#6f9a3a')}</mesh>)}
    {[0, 1, 2].map(k => <mesh key={`l${k}`} position={[Math.cos(k * 2.1 + i) * 0.2, h - 0.2 - k * 0.3, Math.sin(k * 2.1 + i) * 0.2]} rotation={[0.3, k * 2.1 + i, 0.9]} scale={[0.06, 0.35, 0.015]}><sphereGeometry args={[1, 6, 4]} />{M('#5f9a3a')}</mesh>)}
  </group>; })}</group>;
}

/** Iceland lupines: spires of purple, pink and white over soft leaves. */
function LupinePatch() {
  return <group>{Array.from({ length: 11 }, (_, i) => { const a = i * 2.39996, r = 0.1 + (i % 4) * 0.15, h = 0.55 + (i % 3) * 0.15; const c = ['#7b5fd6', '#9a7ae8', '#e08ac0', '#7b5fd6', '#f4f1ff'][i % 5]; return <group key={i} position={[Math.cos(a) * r, 0, Math.sin(a) * r]}>
    <mesh position={[0, 0.12, 0]} scale={[1, 0.3, 1]}><sphereGeometry args={[0.13, 8, 6]} />{M('#6f9a5a')}</mesh>
    <mesh position={[0, h / 2, 0]}><cylinderGeometry args={[0.012, 0.015, h, 4]} />{M('#6f9a5a')}</mesh>
    {Array.from({ length: 6 }, (_, k) => <mesh key={k} position={[0, h + k * 0.06, 0]}><sphereGeometry args={[0.055 - k * 0.007, 8, 6]} />{M(c, 0.6)}</mesh>)}
  </group>; })}</group>;
}

function MossRock() {
  return <group>
    <mesh position={[0, 0.3, 0]} scale={[1.3, 0.7, 1]}><dodecahedronGeometry args={[0.5, 0]} />{M('#4a4f52', 1, { flatShading: true })}</mesh>
    <mesh position={[0, 0.5, 0]} scale={[1.2, 0.35, 0.95]}><icosahedronGeometry args={[0.5, 1]} />{leafy('#8fbf5a')}</mesh>
    <mesh position={[0.5, 0.12, 0.3]} scale={[1, 0.6, 1]}><dodecahedronGeometry args={[0.22, 0]} />{M('#55595c', 1, { flatShading: true })}</mesh>
  </group>;
}

/** New Zealand flax (harakeke): a fan of long sword leaves with tall flower stalks. */
function FlaxBush() {
  return <group>
    {Array.from({ length: 16 }, (_, i) => { const a = i * 2.39996, t = 0.15 + (i % 4) * 0.12; return <mesh key={i} position={[Math.cos(a) * 0.08 + Math.sin(a) * t * 0.6, 0.6, Math.sin(a) * 0.08 - Math.cos(a) * t * 0.6]} rotation={[Math.cos(a) * t, a, -Math.sin(a) * t]} scale={[0.06, 1.3, 0.015]}><boxGeometry args={[1, 1, 1]} />{M(i % 3 ? '#4f6a3a' : '#6b4a3a', 0.6)}</mesh>; })}
    {[0.15, -0.12].map((x, i) => <group key={x} position={[x, 0, i * 0.1]}>
      <mesh position={[0, 1.2, 0]}><cylinderGeometry args={[0.015, 0.02, 2.2, 5]} />{M('#4a3a2a')}</mesh>
      {[0, 1, 2, 3].map(k => <mesh key={k} position={[0.06 * (k % 2 ? 1 : -1), 1.8 + k * 0.15, 0]}><capsuleGeometry args={[0.02, 0.08, 3, 6]} />{M('#c0392b')}</mesh>)}
    </group>)}
  </group>;
}

/** Cabbage tree (tī kōuka): forked grey trunk topped with spiky leaf pompoms. */
function CabbageTree() {
  return <group>
    <Trunk h={1.6} r={0.12} c="#8a7a6a" />
    {[-1, 1].map(s => <group key={s} position={[s * 0.35, 1.5, 0]} rotation={[0, 0, -s * 0.45]}>
      <mesh position={[0, 0.4, 0]}><cylinderGeometry args={[0.06, 0.08, 0.8, 6]} />{M('#8a7a6a')}</mesh>
      {Array.from({ length: 14 }, (_, i) => { const a = i * 2.39996, e = (i % 3) * 0.5; return <mesh key={i} position={[0, 0.85, 0]} rotation={[Math.cos(a) * (0.6 + e), a, Math.sin(a) * (0.6 + e)]}><coneGeometry args={[0.03, 0.75, 3]} />{M('#6f9a4a', 0.6)}</mesh>; })}
    </group>)}
  </group>;
}

/** Pōhutukawa: broad dark crown scattered with crimson pom-pom blossoms. */
function Pohutukawa() {
  return <group>
    <Trunk h={1.3} r={0.18} c="#6b5040" lean={0.1} />
    {[[0, 1.9, 0, 0.9], [0.8, 1.7, 0.2, 0.65], [-0.8, 1.75, -0.1, 0.7], [0.1, 1.8, 0.7, 0.6]].map(([x, y, z, r], i) => <mesh key={i} position={[x, y, z]} scale={[1, 0.6, 1]}><icosahedronGeometry args={[r, 1]} />{leafy(i % 2 ? '#2f5a32' : '#3a6a3a')}</mesh>)}
    {Array.from({ length: 22 }, (_, i) => { const a = i * 2.39996, e = 0.2 + (i % 5) * 0.2; return <mesh key={`f${i}`} position={[Math.cos(a) * 0.95 * Math.cos(e), 1.9 + Math.sin(e) * 0.45, Math.sin(a) * 0.85 * Math.cos(e)]}><icosahedronGeometry args={[0.09, 0]} />{M('#d42a3a', 0.6)}</mesh>; })}
  </group>;
}

/** Date palm: rough diamond-patterned trunk, stiff feathery fronds and amber date clusters. */
function DatePalm() {
  return <group>
    {Array.from({ length: 10 }, (_, i) => <mesh key={i} position={[0, 0.2 + i * 0.36, 0]} rotation={[0, i * 0.5, 0]}><cylinderGeometry args={[0.17, 0.2, 0.36, 6]} />{M(i % 2 ? '#a07a50' : '#8f6a44', 1, { flatShading: true })}</mesh>)}
    <group position={[0, 3.75, 0]}>
      {Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2, t = i % 2 ? 0.7 : 1.15; return <group key={i} rotation={[0, a, 0]}><mesh position={[0.65, Math.cos(t) * 0.4, 0]} rotation={[0, 0, -t + Math.PI / 2 - 0.3]} scale={[0.12, 1.4, 0.4]}><coneGeometry args={[1, 1, 3]} />{M('#6f8a4a', 0.8, { flatShading: true })}</mesh></group>; })}
      {[0, 2.1, 4.2].map(a => <mesh key={a} position={[Math.cos(a) * 0.22, -0.3, Math.sin(a) * 0.22]} scale={[1, 1.4, 1]}><icosahedronGeometry args={[0.14, 0]} />{M('#c97a2a', 0.5, { flatShading: true })}</mesh>)}
    </group>
  </group>;
}

function Papyrus() {
  return <group>
    <mesh position={[0, 0.03, 0]}><cylinderGeometry args={[0.5, 0.55, 0.06, 16]} />{M('#5f7a8a', 0.2)}</mesh>
    {Array.from({ length: 9 }, (_, i) => { const a = i * 2.39996, r = 0.08 + (i % 3) * 0.12, h = 1.2 + (i % 3) * 0.35; return <group key={i} position={[Math.cos(a) * r, 0, Math.sin(a) * r]} rotation={[Math.sin(a) * 0.12, 0, -Math.cos(a) * 0.12]}>
      <mesh position={[0, h / 2, 0]}><cylinderGeometry args={[0.012, 0.018, h, 3]} />{M('#6fa04a')}</mesh>
      {Array.from({ length: 10 }, (_, k) => { const b = k / 10 * Math.PI * 2; return <mesh key={k} position={[Math.cos(b) * 0.1, h + 0.03, Math.sin(b) * 0.1]} rotation={[Math.sin(b) * 1.2, 0, -Math.cos(b) * 1.2]}><cylinderGeometry args={[0.003, 0.004, 0.24, 3]} />{M('#8fbf5a')}</mesh>; })}
    </group>; })}
  </group>;
}

function OrchidPot() {
  return <group>
    <mesh position={[0, 0.15, 0]}><cylinderGeometry args={[0.16, 0.12, 0.3, 14]} />{M('#f4ead8', 0.5)}</mesh>
    {[-1, 1].map(s => <mesh key={s} position={[s * 0.1, 0.33, 0]} rotation={[0, 0, s * 1.1]} scale={[0.25, 0.06, 0.1]}><sphereGeometry args={[1, 10, 6]} />{M('#4f8a3a', 0.4)}</mesh>)}
    <mesh position={[0.02, 0.6, 0]} rotation={[0, 0, -0.1]}><cylinderGeometry args={[0.008, 0.008, 0.6, 4]} />{M('#5f7a3a')}</mesh>
    {Array.from({ length: 5 }, (_, i) => <group key={i} position={[0.05 + i * 0.05, 0.82 - i * 0.05, 0.02]}>
      {Array.from({ length: 5 }, (_, k) => { const b = k / 5 * Math.PI * 2; return <mesh key={k} position={[Math.cos(b) * 0.035, Math.sin(b) * 0.035, 0]} scale={[1, 0.6, 0.2]}><sphereGeometry args={[0.035, 8, 6]} />{M(i % 2 ? '#e08ac0' : '#c86aa8', 0.5)}</mesh>; })}
      <mesh position={[0, 0, 0.01]}><sphereGeometry args={[0.015, 6, 5]} />{M('#ffe14d')}</mesh>
    </group>)}
  </group>;
}

export default function RegionalPlant({ kind }: { kind: string }) {
  switch (kind) {
    case 'olive_tree': return <OliveTree />;
    case 'cypress': return <Cypress />;
    case 'agave': return <Agave />;
    case 'lavender_bush': return <LavenderBush />;
    case 'prickly_pear': return <PricklyPear />;
    case 'pandanus': return <Pandanus />;
    case 'naupaka': return <Naupaka />;
    case 'ti_plant': return <TiPlant />;
    case 'taro_patch': return <TaroPatch />;
    case 'bamboo_clump': return <BambooClump />;
    case 'lupine_patch': return <LupinePatch />;
    case 'moss_rock': return <MossRock />;
    case 'flax_bush': return <FlaxBush />;
    case 'cabbage_tree': return <CabbageTree />;
    case 'pohutukawa': return <Pohutukawa />;
    case 'date_palm': return <DatePalm />;
    case 'papyrus': return <Papyrus />;
    case 'orchid_pot': return <OrchidPot />;
    default: return null;
  }
}
