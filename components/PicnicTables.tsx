import React from 'react';
import * as THREE from 'three';
import { RoundedBox } from '@react-three/drei';

/** Extra picnic table designs. All share the classic table's footprint (2.0 × 1.2, top at y 0.56,
 *  benches 0.8 from the centre with seat top ≈0.34) so cooking and sitting work the same. */
export const PICNIC_TABLE_VARIANTS = ['picnic_table_bistro', 'picnic_table_gingham', 'picnic_table_log'];

const wood = (c: string) => <meshStandardMaterial color={c} roughness={0.85} />;

/** White-washed bistro table: rounded slab top, curvy legs and two cushioned benches. */
function Bistro() {
  return <group>
    <RoundedBox args={[2.0, 0.08, 1.2]} radius={0.04} smoothness={3} position={[0, 0.52, 0]} castShadow><meshStandardMaterial color="#fbf6ee" roughness={0.6} /></RoundedBox>
    {[-0.8, 0.8].map(x => <group key={x} position={[x, 0, 0]}>
      <mesh position={[0, 0.25, 0]}><cylinderGeometry args={[0.05, 0.08, 0.48, 12]} /><meshStandardMaterial color="#e9ddc9" /></mesh>
      <mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.2, 0.22, 0.04, 16]} /><meshStandardMaterial color="#e9ddc9" /></mesh>
    </group>)}
    {[-1, 1].map(s => <group key={s} position={[0, 0, s * 0.8]}>
      <RoundedBox args={[1.9, 0.07, 0.34]} radius={0.03} smoothness={3} position={[0, 0.28, 0]}><meshStandardMaterial color="#fbf6ee" roughness={0.6} /></RoundedBox>
      <RoundedBox args={[1.8, 0.06, 0.3]} radius={0.03} smoothness={3} position={[0, 0.33, 0]}><meshStandardMaterial color="#ffc7c2" roughness={0.9} /></RoundedBox>
      {[-0.8, 0.8].map(x => <mesh key={x} position={[x, 0.13, 0]}><cylinderGeometry args={[0.035, 0.045, 0.26, 10]} /><meshStandardMaterial color="#e9ddc9" /></mesh>)}
    </group>)}
    {/* Little vase of daisies */}
    <mesh position={[0.55, 0.64, -0.2]}><cylinderGeometry args={[0.05, 0.04, 0.16, 12]} /><meshStandardMaterial color="#a9dccb" roughness={0.2} /></mesh>
    {[[-0.03, 0], [0.03, 0.02], [0, -0.03]].map(([dx, dz], i) => <mesh key={i} position={[0.55 + dx, 0.76 + i * 0.02, -0.2 + dz]}><sphereGeometry args={[0.03, 8, 6]} /><meshStandardMaterial color={i === 1 ? '#ffd45a' : '#ffffff'} /></mesh>)}
  </group>;
}

/** Natural pine table dressed with a red-and-white gingham cloth that drapes over the sides. */
let ginghamTex: THREE.Texture | null = null;
const gingham = () => {
  if (ginghamTex) return ginghamTex;
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d')!;
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, 128, 128);
  g.fillStyle = 'rgba(240,96,104,0.5)';
  for (let p = 0; p < 128; p += 32) { g.fillRect(p, 0, 16, 128); g.fillRect(0, p, 128, 16); }
  ginghamTex = new THREE.CanvasTexture(c); ginghamTex.colorSpace = THREE.SRGBColorSpace;
  ginghamTex.wrapS = ginghamTex.wrapT = THREE.RepeatWrapping; ginghamTex.repeat.set(4, 3);
  return ginghamTex;
};
function Gingham() {
  const pine = '#e2b77d', dark = '#b98953';
  return <group>
    <mesh position={[0, 0.5, 0]} castShadow><boxGeometry args={[2.0, 0.07, 1.2]} />{wood(pine)}</mesh>
    {/* Cloth: top sheet plus draped sides */}
    <mesh position={[0, 0.54, 0]}><boxGeometry args={[1.7, 0.015, 1.24]} /><meshStandardMaterial map={gingham()} roughness={0.95} /></mesh>
    {[-1, 1].map(s => <mesh key={s} position={[0, 0.46, s * 0.625]}><boxGeometry args={[1.7, 0.17, 0.012]} /><meshStandardMaterial map={gingham()} roughness={0.95} /></mesh>)}
    {/* A-frame legs */}
    {[-0.75, 0.75].map(x => [-1, 1].map(s => <mesh key={`${x}${s}`} position={[x, 0.24, s * 0.28]} rotation={[s * 0.55, 0, 0]}><boxGeometry args={[0.08, 0.58, 0.08]} />{wood(dark)}</mesh>))}
    {[-1, 1].map(s => <group key={s} position={[0, 0, s * 0.8]}>
      <mesh position={[0, 0.3, 0]} castShadow><boxGeometry args={[2.0, 0.07, 0.3]} />{wood(pine)}</mesh>
      {[-0.8, 0.8].map(x => <mesh key={x} position={[x, 0.14, 0]}><boxGeometry args={[0.07, 0.26, 0.24]} />{wood(dark)}</mesh>)}
    </group>)}
    {/* Picnic basket */}
    <group position={[-0.55, 0.62, 0.1]}>
      <mesh><boxGeometry args={[0.3, 0.14, 0.2]} />{wood('#c99a5b')}</mesh>
      <mesh position={[0, 0.08, 0]} rotation={[0, 0, 0]}><torusGeometry args={[0.1, 0.012, 6, 14, Math.PI]} />{wood('#a87c45')}</mesh>
    </group>
  </group>;
}

/** Rustic split-log table on stumps, with round stump stools instead of benches. */
function LogTable() {
  const bark = '#7a5638', cut = '#e6c79a';
  return <group>
    {/* Thick split-log slab: pale cut face on top, bark on the rounded sides */}
    <mesh position={[0, 0.47, 0]} castShadow><boxGeometry args={[2.0, 0.1, 1.1]} />{wood(cut)}</mesh>
    {[-1, 1].map(s => <mesh key={s} position={[0, 0.44, s * 0.55]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.6]}><cylinderGeometry args={[0.08, 0.08, 2.0, 10]} /><meshStandardMaterial color={bark} roughness={1} /></mesh>)}
    {[-1, 1].map(s => <mesh key={`e${s}`} position={[s * 1.0, 0.47, 0]}><boxGeometry args={[0.02, 0.1, 1.1]} /><meshStandardMaterial color="#d2ad7a" /></mesh>)}
    {[-0.5, 0.1, 0.6].map(x => <mesh key={`g${x}`} position={[x, 0.521, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.18, 0.19, 24, 1, 0, Math.PI]} /><meshStandardMaterial color="#c9a274" /></mesh>)}
    {[-0.7, 0.7].map(x => <mesh key={x} position={[x, 0.11, 0]}><cylinderGeometry args={[0.2, 0.24, 0.24, 12]} /><meshStandardMaterial color={bark} roughness={1} /></mesh>)}
    {/* Stump stools on both sides */}
    {[-1, 1].flatMap(s => [-0.55, 0.55].map(x => <group key={`${s}${x}`} position={[x, 0, s * 0.8]}>
      <mesh position={[0, 0.15, 0]}><cylinderGeometry args={[0.2, 0.23, 0.3, 14]} /><meshStandardMaterial color={bark} roughness={1} /></mesh>
      <mesh position={[0, 0.305, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.2, 18]} />{wood(cut)}</mesh>
      <mesh position={[0, 0.306, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.1, 0.11, 18]} /><meshStandardMaterial color="#c9a274" /></mesh>
    </group>))}
    {/* Moss and a tiny mushroom */}
    <mesh position={[-0.75, 0.24, 0.2]} scale={[1, 0.4, 1]}><sphereGeometry args={[0.08, 8, 6]} /><meshStandardMaterial color="#8fae6e" /></mesh>
    <mesh position={[0.72, 0.28, -0.22]}><sphereGeometry args={[0.05, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#f07a6a" /></mesh>
  </group>;
}

export function PicnicTableVariant({ id }: { id: string }) {
  if (id === 'picnic_table_bistro') return <Bistro />;
  if (id === 'picnic_table_gingham') return <Gingham />;
  return <LogTable />;
}
