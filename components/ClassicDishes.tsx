import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

/**
 * The original kitchen recipes, redrawn in the same chunky toy style and scale as FoodProps
 * (plate radius ~0.25, resting on y = 0, front = +z). Every layer is a solid shape with a clear
 * height gap above the one below, so nothing z-fights or pokes through at table size.
 */
export const CLASSIC_DISH_IDS = ['pasta', 'omelet', 'riceball', 'grilled_fish', 'tteokbokki', 'takoyaki', 'shabu', 'ramen', 'med_salad', 'tomato_soup', 'tom_yum', 'lemon_pasta', 'seafood_boil', 'steak', 'coconut_shrimp'];

const M = (color: string, rough = 0.5, extra: Record<string, unknown> = {}) => <meshStandardMaterial color={color} roughness={rough} {...extra} />;

function Plate({ r = 0.25, color = '#ffffff', rim = '#e9e2d6' }: { r?: number; color?: string; rim?: string }) {
  return <group>
    <mesh position={[0, 0.015, 0]}><cylinderGeometry args={[r, r * 0.78, 0.03, 32]} />{M(color, 0.3)}</mesh>
    <mesh position={[0, 0.03, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[r * 0.96, 0.014, 8, 32]} />{M(rim, 0.3)}</mesh>
  </group>;
}

/** A deep bowl: solid outer wall (lathe with thickness), a foot ring and the liquid surface sitting inside. */
function Bowl({ r = 0.2, h = 0.15, color = '#ffffff', inner = '#ffffff', liquid, fill = 0.8 }: { r?: number; h?: number; color?: string; inner?: string; liquid?: string; fill?: number }) {
  const outer = [new THREE.Vector2(0.001, 0), new THREE.Vector2(r * 0.5, 0), new THREE.Vector2(r * 0.5, 0.02), new THREE.Vector2(r * 0.78, 0.05), new THREE.Vector2(r * 0.95, h * 0.6), new THREE.Vector2(r, h), new THREE.Vector2(r - 0.018, h), new THREE.Vector2(r * 0.9, h * 0.6), new THREE.Vector2(r * 0.6, 0.04), new THREE.Vector2(0.001, 0.035)];
  const lr = r * 0.78 + (r * 0.92 - r * 0.78) * fill; // inner radius at the liquid height
  return <group>
    <mesh><latheGeometry args={[outer, 32]} />{M(color, 0.3, { side: THREE.DoubleSide })}</mesh>
    <mesh position={[0, 0.036, 0]}><cylinderGeometry args={[r * 0.58, r * 0.58, 0.002, 24]} />{M(inner, 0.3)}</mesh>
    {liquid && <mesh position={[0, 0.04 + (h - 0.06) * fill, 0]}><cylinderGeometry args={[lr, r * 0.6, (h - 0.06) * fill, 32]} />{M(liquid, 0.15)}</mesh>}
  </group>;
}

function Steam({ y }: { y: number }) {
  const g = useRef<THREE.Group>(null);
  useFrame(({ clock }) => g.current?.children.forEach((c, i) => {
    const p = (clock.elapsedTime * 0.35 + i / 3) % 1;
    c.position.set(Math.sin(p * 5 + i * 2) * 0.05, y + p * 0.35, Math.cos(i * 2) * 0.05);
    c.scale.setScalar(0.04 + p * 0.06);
    ((c as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.35;
  }));
  return <group ref={g}>{[0, 1, 2].map(i => <mesh key={i}><sphereGeometry args={[1, 8, 6]} /><meshBasicMaterial color="#ffffff" transparent depthWrite={false} /></mesh>)}</group>;
}

function Egg({ halved = true }: { halved?: boolean }) {
  return <group>
    <mesh scale={[1, 0.75, 1.25]}><sphereGeometry args={[0.045, 14, 10, 0, Math.PI * 2, 0, halved ? Math.PI / 2 : Math.PI]} />{M('#fffdf6', 0.35)}</mesh>
    {halved && <mesh position={[0, 0.002, 0]}><cylinderGeometry args={[0.024, 0.024, 0.006, 14]} />{M('#ffb21f', 0.3)}</mesh>}
  </group>;
}

function Noodles({ r, y, color = '#f5d77a', n = 5 }: { r: number; y: number; color?: string; n?: number }) {
  return <group position={[0, y, 0]}>{Array.from({ length: n }, (_, i) => <mesh key={i} position={[Math.sin(i * 2.1) * 0.012, i * 0.006, Math.cos(i * 2.1) * 0.012]} rotation={[Math.PI / 2 + Math.sin(i) * 0.12, 0, i * 0.9]}><torusGeometry args={[r * (1 - i * 0.15), 0.013, 6, 28]} />{M(color, 0.45)}</mesh>)}</group>;
}

function Chopsticks({ x = 0.24, color = '#c99a64' }: { x?: number; color?: string }) {
  return <group position={[x, 0.02, 0.05]} rotation={[0, 0.3, 0]}>{[-0.012, 0.012].map(z => <mesh key={z} position={[0, 0, z]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.006, 0.009, 0.36, 6]} />{M(color)}</mesh>)}</group>;
}

function Ramen() {
  return <group>
    <Bowl r={0.22} h={0.17} color="#e2483e" inner="#fff6ea" liquid="#e98a3c" fill={0.75} />
    <Noodles r={0.11} y={0.155} />
    <group position={[-0.07, 0.165, 0.06]} rotation={[0, 0.4, 0]}><Egg /></group>
    {/* Fish-cake swirl and spring onions */}
    <group position={[0.08, 0.168, -0.04]}>
      <mesh><cylinderGeometry args={[0.035, 0.035, 0.012, 16]} />{M('#ffffff')}</mesh>
      <mesh position={[0, 0.007, 0]} rotation={[-Math.PI / 2, 0, 0]}><torusGeometry args={[0.015, 0.005, 4, 12, Math.PI * 1.6]} />{M('#ff7fa8')}</mesh>
    </group>
    {[[0.06, 0.07], [0.02, 0.09], [-0.1, -0.05], [-0.04, -0.09], [0.1, 0.03]].map(([x, z], i) => <mesh key={i} position={[x, 0.172, z]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.012, 0.005, 6, 10]} />{M('#4fae52')}</mesh>)}
    <mesh position={[-0.02, 0.17, -0.1]} rotation={[-Math.PI / 2 + 0.15, 0, 0.3]}><boxGeometry args={[0.08, 0.1, 0.006]} />{M('#1f3b2a', 0.7)}</mesh>
    <Chopsticks x={0.27} />
    <Steam y={0.2} />
  </group>;
}

function TomYum() {
  return <group>
    <Bowl r={0.22} h={0.15} color="#f4f1ea" inner="#f4f1ea" liquid="#f07a2a" fill={0.75} />
    {/* Shrimp curled on top */}
    {[0, 2.1, 4.2].map(a => <group key={a} position={[Math.cos(a) * 0.08, 0.15, Math.sin(a) * 0.08]} rotation={[0, -a, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.035, 0.018, 8, 14, Math.PI * 1.4]} />{M('#ff8a5c', 0.4)}</mesh>
      <mesh position={[0.035, 0, 0]} rotation={[0, 0, -0.4]}><coneGeometry args={[0.014, 0.03, 6]} />{M('#ff5a3a')}</mesh>
    </group>)}
    {/* Straw mushrooms, tomato wedges, lime, chilli, coriander */}
    {[[0.0, 0.0], [-0.05, 0.1]].map(([x, z], i) => <mesh key={`m${i}`} position={[x, 0.15, z]} scale={[1, 0.8, 1]}><sphereGeometry args={[0.026, 10, 8]} />{M('#d9c3a0')}</mesh>)}
    {[[0.1, 0.08], [-0.1, -0.06]].map(([x, z], i) => <mesh key={`t${i}`} position={[x, 0.15, z]} rotation={[0, i, Math.PI / 2]}><cylinderGeometry args={[0.025, 0.025, 0.02, 10, 1, false, 0, Math.PI]} />{M('#e0443a')}</mesh>)}
    {[[0.12, -0.06], [-0.13, 0.04]].map(([x, z], i) => <mesh key={`c${i}`} position={[x, 0.152, z]} rotation={[Math.PI / 2, 0, i * 1.3]}><capsuleGeometry args={[0.007, 0.04, 4, 6]} />{M('#d81f26', 0.3)}</mesh>)}
    {Array.from({ length: 6 }, (_, i) => <mesh key={`h${i}`} position={[Math.cos(i * 1.1) * 0.05, 0.158, Math.sin(i * 1.1) * 0.05 + 0.02]} rotation={[-Math.PI / 2, 0, i]} scale={[1, 0.7, 1]}><circleGeometry args={[0.014, 6]} /><meshStandardMaterial color="#3f9a3f" side={THREE.DoubleSide} /></mesh>)}
    <group position={[0.24, 0.02, 0.1]} rotation={[0, 0.4, 0]}>
      <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.04, 0.04, 0.03, 16, 1, false, 0, Math.PI]} />{M('#8fd14f')}</mesh>
    </group>
    {/* A sprig of lemongrass leaning on the rim */}
    <mesh position={[-0.16, 0.19, -0.04]} rotation={[0.2, 0, 0.6]}><cylinderGeometry args={[0.008, 0.01, 0.16, 6]} />{M('#c9d98a')}</mesh>
    <Steam y={0.18} />
  </group>;
}

function TomatoSoup() {
  return <group>
    <Plate r={0.27} color="#fff7ec" rim="#f1e2c8" />
    <group position={[0, 0.03, 0]}><Bowl r={0.19} h={0.12} color="#fff7ec" inner="#fff7ec" liquid="#d9432c" fill={0.8} /></group>
    <mesh position={[0, 0.142, 0]} rotation={[-Math.PI / 2, 0, 0]}><torusGeometry args={[0.04, 0.009, 6, 20, Math.PI * 1.5]} />{M('#fff6e8')}</mesh>
    {[[0.05, 0.03], [0.07, -0.01]].map(([x, z], i) => <mesh key={i} position={[x, 0.142, z]} rotation={[0, i, 0]} scale={[1, 0.3, 0.6]}><sphereGeometry args={[0.02, 8, 6]} />{M('#3f8a3a')}</mesh>)}
    {[-0.21, 0.21].map((x, i) => <mesh key={x} position={[x * 0.9, 0.055, 0.14 * (i ? -1 : 1)]} rotation={[0, 0.6, 0]}><boxGeometry args={[0.08, 0.035, 0.06]} />{M('#d9a35a', 0.7)}</mesh>)}
    <Steam y={0.17} />
  </group>;
}

function Shabu() {
  return <group>
    {/* Low two-handled hot pot on a little burner */}
    <mesh position={[0, 0.03, 0]}><cylinderGeometry args={[0.16, 0.18, 0.06, 24]} />{M('#2b2b2e', 0.4, { metalness: 0.4 })}</mesh>
    <mesh position={[0, 0.115, 0]}><cylinderGeometry args={[0.26, 0.22, 0.11, 32, 1, true]} />{M('#3f4a50', 0.35, { metalness: 0.6, side: THREE.DoubleSide })}</mesh>
    <mesh position={[0, 0.065, 0]}><cylinderGeometry args={[0.22, 0.22, 0.01, 32]} />{M('#3f4a50', 0.35, { metalness: 0.6 })}</mesh>
    <mesh position={[0, 0.17, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.255, 0.012, 6, 32]} />{M('#3f4a50', 0.35, { metalness: 0.6 })}</mesh>
    {[-1, 1].map(s => <mesh key={s} position={[s * 0.29, 0.15, 0]} rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[0.03, 0.01, 6, 12, Math.PI]} />{M('#2f3a40')}</mesh>)}
    <mesh position={[0, 0.12, 0]}><cylinderGeometry args={[0.24, 0.22, 0.09, 32]} />{M('#e8c98e', 0.15)}</mesh>
    {/* Fanned beef slices, mushrooms, carrot flowers, greens, tofu */}
    {Array.from({ length: 5 }, (_, i) => <mesh key={i} position={[Math.cos(i * 0.5 - 1) * 0.12, 0.172, Math.sin(i * 0.5 - 1) * 0.12]} rotation={[-Math.PI / 2 + 0.15, 0, i * 0.5]} scale={[1, 0.6, 1]}><cylinderGeometry args={[0.05, 0.05, 0.008, 14]} />{M('#d98c8c', 0.6)}</mesh>)}
    {[[-0.1, 0.06], [-0.05, 0.12]].map(([x, z], i) => <group key={`s${i}`} position={[x, 0.17, z]}>
      <mesh scale={[1, 0.6, 1]}><sphereGeometry args={[0.03, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />{M('#7a5636')}</mesh>
      <mesh position={[0, -0.015, 0]}><cylinderGeometry args={[0.01, 0.012, 0.03, 6]} />{M('#efe4cf')}</mesh>
    </group>)}
    {[[0.04, 0.13], [0.11, 0.08]].map(([x, z], i) => <mesh key={`k${i}`} position={[x, 0.172, z]}><cylinderGeometry args={[0.024, 0.024, 0.012, 5]} />{M('#f28c28')}</mesh>)}
    {[[-0.14, -0.06], [-0.07, -0.12]].map(([x, z], i) => <mesh key={`g${i}`} position={[x, 0.175, z]} rotation={[-Math.PI / 2, 0, i]} scale={[1.4, 1, 0.7]}><sphereGeometry args={[0.03, 8, 6]} />{M('#4f9a45')}</mesh>)}
    <mesh position={[0.02, 0.175, -0.13]}><boxGeometry args={[0.05, 0.03, 0.05]} />{M('#fbf6e8', 0.6)}</mesh>
    <Steam y={0.2} />
  </group>;
}

function MedSalad() {
  return <group>
    <Bowl r={0.24} h={0.11} color="#ffffff" inner="#ffffff" />
    {Array.from({ length: 12 }, (_, i) => <mesh key={i} position={[Math.cos(i * 0.9) * (0.06 + (i % 3) * 0.035), 0.08 + (i % 2) * 0.015, Math.sin(i * 0.9) * (0.06 + (i % 3) * 0.035)]} rotation={[0.5, i, 0.3]} scale={[1, 0.3, 0.8]}><sphereGeometry args={[0.05, 10, 6]} />{M(i % 3 ? '#7fbf5a' : '#5fa046')}</mesh>)}
    {[[0.06, 0.05], [-0.08, 0.03], [0.02, -0.09]].map(([x, z], i) => <mesh key={`t${i}`} position={[x, 0.12, z]}><sphereGeometry args={[0.024, 12, 10]} />{M('#e0443a', 0.25)}</mesh>)}
    {[[0.0, 0.02], [0.1, -0.03], [-0.04, 0.1]].map(([x, z], i) => <mesh key={`o${i}`} position={[x, 0.12, z]} scale={[1, 1, 1.3]}><sphereGeometry args={[0.014, 8, 6]} />{M('#2b2b2e', 0.25)}</mesh>)}
    {[[-0.05, -0.04], [0.08, 0.1], [-0.11, -0.08]].map(([x, z], i) => <mesh key={`f${i}`} position={[x, 0.125, z]} rotation={[0, i, 0]}><boxGeometry args={[0.035, 0.035, 0.035]} />{M('#fffbe8', 0.7)}</mesh>)}
    {[[0.12, 0.0], [-0.12, 0.1]].map(([x, z], i) => <mesh key={`c${i}`} position={[x, 0.11, z]} rotation={[0.3, 0, 0.2]}><cylinderGeometry args={[0.03, 0.03, 0.012, 14]} />{M('#b8d98a')}</mesh>)}
  </group>;
}

function Pasta() {
  return <group>
    <Plate r={0.26} color="#ffffff" rim="#cfe3f5" />
    <Noodles r={0.13} y={0.05} color="#f0c46a" n={6} />
    <mesh position={[0, 0.07, 0]} scale={[1, 0.3, 1]}><sphereGeometry args={[0.1, 16, 10]} />{M('#d9432c', 0.3)}</mesh>
    {[[0.07, 0.05], [-0.06, 0.07], [0.0, -0.08], [-0.08, -0.04]].map(([x, z], i) => <mesh key={i} position={[x, 0.1, z]}><sphereGeometry args={[0.025, 12, 10]} />{M('#e1442f', 0.25)}</mesh>)}
    {[[-0.09, 0.0, 0.4], [0.06, -0.05, -0.6], [0.09, 0.08, 1.2]].map(([x, z, r], i) => <mesh key={`a${i}`} position={[x, 0.1, z]} rotation={[Math.PI / 2, 0, r]}><cylinderGeometry args={[0.009, 0.011, 0.11, 6]} />{M('#6aa84f')}</mesh>)}
    <mesh position={[0.01, 0.125, 0.01]} scale={[1, 0.4, 1]}><sphereGeometry args={[0.022, 8, 6]} />{M('#fffbe8')}</mesh>
    {[[0.02, 0.03], [-0.03, -0.01]].map(([x, z], i) => <mesh key={`b${i}`} position={[x, 0.13, z]} rotation={[-Math.PI / 2, 0, i]} scale={[1, 0.6, 1]}><circleGeometry args={[0.02, 8]} /><meshStandardMaterial color="#3f9a3f" side={THREE.DoubleSide} /></mesh>)}
    <mesh position={[0.22, 0.04, 0.06]} rotation={[Math.PI / 2, 0, 0.3]}><cylinderGeometry args={[0.007, 0.007, 0.3, 6]} />{M('#d9dde2', 0.3, { metalness: 0.7 })}</mesh>
  </group>;
}

function Omelet() {
  return <group>
    <mesh position={[0, 0.015, 0]}><boxGeometry args={[0.46, 0.03, 0.26]} />{M('#ffffff', 0.3)}</mesh>
    {[-0.15, -0.05, 0.05, 0.15].map((x, i) => <group key={x} position={[x, 0.08, 0]} rotation={[0, 0, Math.PI / 2]}>
      <mesh><cylinderGeometry args={[0.05, 0.05, 0.085, 20]} />{M('#f7d35a', 0.5)}</mesh>
      {/* Spiral layers on the cut face */}
      {[0.035, 0.02].map(r => <mesh key={r} position={[0, 0.043, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[r, 0.004, 4, 18]} />{M('#e3a92e')}</mesh>)}
      {i === 0 && [0.035, 0.02].map(r => <mesh key={`b${r}`} position={[0, -0.043, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[r, 0.004, 4, 18]} />{M('#e3a92e')}</mesh>)}
    </group>)}
    <mesh position={[0, 0.135, 0]} scale={[3, 0.35, 0.6]}><sphereGeometry args={[0.035, 10, 6]} />{M('#d8322b', 0.3)}</mesh>
    <mesh position={[0.18, 0.05, 0.09]} scale={[1, 0.8, 1]}><sphereGeometry args={[0.03, 10, 8]} />{M('#4f9a45')}</mesh>
  </group>;
}

function RiceBalls() {
  return <group>
    <Plate r={0.25} color="#fdf7ea" rim="#e8dcc2" />
    {[[-0.09, -0.25], [0.09, 0.25]].map(([x, r], i) => <group key={i} position={[x, 0.1, 0]} rotation={[0, r, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.09, 0.09, 0.07, 3, 1]} />{M('#fffaf0', 0.8)}</mesh>
      {[-1, 1].map(s => <mesh key={s} position={[0, -0.03, s * 0.0365]}><boxGeometry args={[0.07, 0.06, 0.003]} />{M('#1f3b2a', 0.7)}</mesh>)}
      <mesh position={[0, -0.03, 0]}><boxGeometry args={[0.07, 0.06, 0.07]} />{M('#1f3b2a', 0.7)}</mesh>
      <mesh position={[0, 0.0, 0.037]}><sphereGeometry args={[0.012, 8, 6]} />{M('#d84a5f')}</mesh>
    </group>)}
    {[[0.0, 0.15], [0.04, 0.16]].map(([x, z], i) => <mesh key={i} position={[x, 0.04, z]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.02, 0.02, 0.01, 12]} />{M('#ffe06b')}</mesh>)}
  </group>;
}

function GrilledFish() {
  return <group>
    <mesh position={[0, 0.015, 0]}><boxGeometry args={[0.5, 0.03, 0.24]} />{M('#eaf4fb', 0.3)}</mesh>
    <group position={[0, 0.065, 0]}>
      <mesh scale={[0.17, 0.04, 0.065]}><sphereGeometry args={[1, 22, 12]} />{M('#c98a45', 0.5)}</mesh>
      <mesh position={[0.06, 0.005, 0]} scale={[0.1, 0.037, 0.062]}><sphereGeometry args={[1, 16, 10]} />{M('#e2b06a', 0.5)}</mesh>
      <mesh position={[-0.19, 0, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.3]}><coneGeometry args={[0.06, 0.07, 4]} />{M('#a86a30')}</mesh>
      {[-0.07, -0.02, 0.03].map(x => <mesh key={x} position={[x, 0.038, 0]} rotation={[0, 0.5, 0]}><boxGeometry args={[0.01, 0.008, 0.08]} />{M('#5a3414', 0.9)}</mesh>)}
      <mesh position={[0.13, 0.018, 0.04]}><sphereGeometry args={[0.009, 8, 6]} />{M('#1b1b1b', 0.2)}</mesh>
    </group>
    {[[0.16, 0.08], [0.2, 0.06]].map(([x, z], i) => <mesh key={i} position={[x, 0.05, z]} rotation={[0, i * 0.6, 0]}><sphereGeometry args={[0.035, 12, 8, 0, Math.PI]} />{M('#ffe14d', 0.35, { side: THREE.DoubleSide })}</mesh>)}
    <mesh position={[-0.17, 0.05, 0.08]}><sphereGeometry args={[0.03, 8, 6]} />{M('#4f9a45')}</mesh>
    <mesh position={[-0.13, 0.045, 0.09]} scale={[1, 0.5, 1]}><sphereGeometry args={[0.025, 8, 6]} />{M('#fff6e8')}</mesh>
  </group>;
}

function Tteokbokki() {
  return <group>
    <mesh position={[0, 0.03, 0]}><cylinderGeometry args={[0.25, 0.22, 0.06, 28]} />{M('#2b2b2e', 0.4, { metalness: 0.3 })}</mesh>
    <mesh position={[0, 0.065, 0]}><cylinderGeometry args={[0.225, 0.225, 0.012, 28]} />{M('#d63b2b', 0.2)}</mesh>
    {Array.from({ length: 11 }, (_, i) => <mesh key={i} position={[Math.cos(i * 2.4) * (0.06 + (i % 3) * 0.04), 0.085, Math.sin(i * 2.4) * (0.06 + (i % 3) * 0.04)]} rotation={[Math.PI / 2, 0, i * 0.8]}><capsuleGeometry args={[0.019, 0.07, 4, 10]} />{M('#ff8f6b', 0.3)}</mesh>)}
    {[0, 1].map(i => <mesh key={`o${i}`} position={[-0.08 + i * 0.13, 0.085, -0.06 + i * 0.09]} rotation={[0, i, 0.1]}><boxGeometry args={[0.09, 0.012, 0.05]} />{M('#e8b36a')}</mesh>)}
    <group position={[0.05, 0.09, 0.05]} rotation={[0, 0.3, 0]}><Egg /></group>
    {[[-0.08, 0.1], [0.12, -0.05], [-0.13, -0.02]].map(([x, z], i) => <mesh key={`g${i}`} position={[x, 0.095, z]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.012, 0.005, 6, 10]} />{M('#4fae52')}</mesh>)}
    {Array.from({ length: 8 }, (_, i) => <mesh key={`s${i}`} position={[Math.cos(i * 1.7) * 0.15, 0.093, Math.sin(i * 1.7) * 0.15]}><sphereGeometry args={[0.005, 6, 4]} />{M('#fff6e0')}</mesh>)}
    <Steam y={0.14} />
  </group>;
}

function Takoyaki() {
  return <group>
    {/* Paper boat */}
    <mesh position={[0, 0.02, 0]}><boxGeometry args={[0.4, 0.04, 0.22]} />{M('#f2e6c9', 0.9)}</mesh>
    {[-1, 1].map(s => <mesh key={s} position={[0, 0.055, s * 0.115]} rotation={[s * 0.35, 0, 0]}><boxGeometry args={[0.4, 0.07, 0.008]} />{M('#f2e6c9', 0.9)}</mesh>)}
    {Array.from({ length: 6 }, (_, i) => <group key={i} position={[-0.12 + (i % 3) * 0.12, 0.085, i < 3 ? -0.05 : 0.05]}>
      <mesh><sphereGeometry args={[0.052, 16, 12]} />{M('#c98a45', 0.5)}</mesh>
      <mesh position={[0, 0.035, 0]} scale={[1, 0.35, 1]}><sphereGeometry args={[0.045, 12, 8]} />{M('#4a2a15', 0.2)}</mesh>
      {[-0.015, 0.015].map(z => <mesh key={z} position={[0, 0.05, z]} rotation={[0, 0.5, 0]}><boxGeometry args={[0.07, 0.006, 0.008]} />{M('#fff6d6', 0.3)}</mesh>)}
      {[0, 1, 2].map(k => <mesh key={`b${k}`} position={[Math.cos(k * 2 + i) * 0.02, 0.058, Math.sin(k * 2 + i) * 0.02]} rotation={[0.4, k + i, 0.3]}><boxGeometry args={[0.022, 0.003, 0.016]} />{M('#d97a5a', 0.8)}</mesh>)}
      <mesh position={[0.01, 0.06, -0.01]}><sphereGeometry args={[0.006, 6, 4]} />{M('#4f9a45')}</mesh>
    </group>)}
    <mesh position={[0.17, 0.13, 0.03]} rotation={[0, 0, -0.6]}><cylinderGeometry args={[0.004, 0.004, 0.18, 4]} />{M('#d9c08a')}</mesh>
    <Steam y={0.15} />
  </group>;
}

/** Lemon butter pasta: glossy pale spaghetti nest, lemon slices and zest, parsley and cracked pepper. */
function LemonPasta() {
  return <group>
    <Plate r={0.26} color="#ffffff" rim="#ffe58a" />
    <Noodles r={0.14} y={0.05} color="#f7e2a0" n={7} />
    <mesh position={[0, 0.07, 0]} scale={[1, 0.25, 1]}><sphereGeometry args={[0.11, 16, 10]} />{M('#fff1b8', 0.15, { transparent: true, opacity: 0.8 })}</mesh>
    {[[0.08, 0.06, 0.3], [-0.07, 0.07, -0.4]].map(([x, z, r], i) => <group key={i} position={[x, 0.11, z]} rotation={[-1.2, 0, r]}>
      <mesh><cylinderGeometry args={[0.04, 0.04, 0.01, 18]} />{M('#ffe14d', 0.35)}</mesh>
      <mesh position={[0, 0.006, 0]}><cylinderGeometry args={[0.032, 0.032, 0.002, 18]} />{M('#fff6c4', 0.35)}</mesh>
    </group>)}
    {Array.from({ length: 10 }, (_, i) => <mesh key={`z${i}`} position={[Math.cos(i * 2.3) * 0.07, 0.12, Math.sin(i * 2.3) * 0.07]} rotation={[0, i, Math.PI / 2]}><capsuleGeometry args={[0.003, 0.012, 3, 4]} />{M('#ffd21f')}</mesh>)}
    {Array.from({ length: 8 }, (_, i) => <mesh key={`p${i}`} position={[Math.cos(i * 1.7) * 0.05, 0.122, Math.sin(i * 1.7) * 0.05]}><boxGeometry args={[0.012, 0.004, 0.01]} />{M('#3f9a3f')}</mesh>)}
    {Array.from({ length: 8 }, (_, i) => <mesh key={`k${i}`} position={[Math.cos(i * 2.9) * 0.09, 0.118, Math.sin(i * 2.9) * 0.09]}><sphereGeometry args={[0.004, 5, 4]} />{M('#2b2b2e')}</mesh>)}
    <mesh position={[0.01, 0.12, -0.02]} rotation={[0, 0.5, 0]}><boxGeometry args={[0.04, 0.02, 0.04]} />{M('#fff0b0', 0.4)}</mesh>
    <mesh position={[0.22, 0.04, 0.06]} rotation={[Math.PI / 2, 0, 0.3]}><cylinderGeometry args={[0.007, 0.007, 0.3, 6]} />{M('#d9dde2', 0.3, { metalness: 0.7 })}</mesh>
  </group>;
}

function Crab({ s = 1 }: { s?: number }) {
  return <group scale={s}>
    <mesh scale={[1, 0.45, 0.8]}><sphereGeometry args={[0.08, 16, 10]} />{M('#e8502e', 0.4)}</mesh>
    {[-1, 1].map(side => <group key={side}>
      {[0, 1, 2].map(k => <mesh key={k} position={[side * 0.085, -0.01, -0.03 + k * 0.03]} rotation={[0, side * (0.3 - k * 0.3), side * 0.8]}><capsuleGeometry args={[0.009, 0.06, 4, 6]} />{M('#e04a2a', 0.4)}</mesh>)}
      <mesh position={[side * 0.07, 0.01, 0.08]} rotation={[0, 0, side * 0.3]} scale={[1, 0.7, 1.2]}><sphereGeometry args={[0.03, 10, 8]} />{M('#e8502e', 0.4)}</mesh>
    </group>)}
    {[-0.02, 0.02].map(x => <mesh key={x} position={[x, 0.04, 0.05]}><sphereGeometry args={[0.008, 6, 5]} />{M('#1b1b1b', 0.2)}</mesh>)}
  </group>;
}

/** Seafood boil dumped on butcher paper: crab, shrimp, corn, potatoes, sausage, lemon, Cajun dusting. */
function SeafoodBoil() {
  return <group>
    <mesh position={[0, 0.005, 0]}><boxGeometry args={[0.6, 0.01, 0.42]} />{M('#d9b98a', 0.95)}</mesh>
    <group position={[0, 0.045, -0.02]}><Crab s={1.3} /></group>
    {[[0.16, 0.08, 0.3], [0.19, -0.06, -0.4], [-0.15, 0.1, 1.2], [0.05, 0.13, 2.2], [-0.2, -0.08, 2.8]].map(([x, z, r], i) => <mesh key={`s${i}`} position={[x, 0.03, z]} rotation={[Math.PI / 2, 0, r]}><torusGeometry args={[0.03, 0.016, 8, 12, Math.PI * 1.4]} />{M('#ff7a4a', 0.4)}</mesh>)}
    {[[-0.17, -0.1, 0.4], [0.13, -0.15, -0.3]].map(([x, z, r], i) => <group key={`c${i}`} position={[x, 0.03, z]} rotation={[0, r, Math.PI / 2]}>
      <mesh><capsuleGeometry args={[0.028, 0.07, 6, 10]} />{M('#ffd84a', 0.5)}</mesh>
      {Array.from({ length: 5 }, (_, k) => <mesh key={k} position={[0.02, -0.04 + k * 0.02, 0]}><boxGeometry args={[0.006, 0.004, 0.05]} />{M('#e8b52a')}</mesh>)}
    </group>)}
    {[[-0.05, 0.14], [0.22, 0.12], [-0.22, 0.02]].map(([x, z], i) => <mesh key={`p${i}`} position={[x, 0.03, z]} scale={[1, 0.8, 1]}><sphereGeometry args={[0.03, 10, 8]} />{M('#e8c78a', 0.7)}</mesh>)}
    {[[0.06, -0.15], [-0.1, 0.05]].map(([x, z], i) => <mesh key={`k${i}`} position={[x, 0.025, z]} rotation={[0, i, 0]}><cylinderGeometry args={[0.022, 0.022, 0.018, 12]} />{M('#b4532a', 0.5)}</mesh>)}
    <mesh position={[0.24, 0.025, -0.15]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.03, 0.03, 0.025, 14, 1, false, 0, Math.PI]} />{M('#ffe14d', 0.35)}</mesh>
    {Array.from({ length: 18 }, (_, i) => <mesh key={`d${i}`} position={[Math.cos(i * 2.3) * 0.2, 0.06, Math.sin(i * 2.3) * 0.14]}><sphereGeometry args={[0.004, 4, 3]} />{M('#c0392b')}</mesh>)}
    <Steam y={0.1} />
  </group>;
}

/** Steak on a wooden board: seared crust, sliced to show a pink centre, butter, asparagus and fries. */
function Steak() {
  return <group>
    <mesh position={[0, 0.02, 0]}><boxGeometry args={[0.56, 0.04, 0.36]} />{M('#b98a5a', 0.8)}</mesh>
    <group position={[-0.03, 0.07, 0]}>
      <mesh scale={[1.25, 0.42, 0.9]}><sphereGeometry args={[0.12, 20, 12]} />{M('#6b3420', 0.55)}</mesh>
      {[-0.07, -0.02, 0.03, 0.08].map(x => <mesh key={x} position={[x, 0.048, 0]} rotation={[0, 0.5, 0]}><boxGeometry args={[0.008, 0.004, 0.16]} />{M('#3a1a0e', 0.9)}</mesh>)}
      {/* Two cut slices leaning off the end, pink inside */}
      {[0, 1].map(i => <group key={i} position={[0.17 + i * 0.045, -0.005, 0.02]} rotation={[0, 0, -0.35]}>
        <mesh><boxGeometry args={[0.035, 0.085, 0.14]} />{M('#6b3420', 0.55)}</mesh>
        <mesh position={[0.018, 0, 0]}><boxGeometry args={[0.002, 0.065, 0.12]} />{M('#e0707a', 0.4)}</mesh>
      </group>)}
      <mesh position={[-0.02, 0.055, 0.01]} rotation={[0, 0.4, 0]}><boxGeometry args={[0.04, 0.018, 0.04]} />{M('#ffe58a', 0.3)}</mesh>
      <mesh position={[0.02, 0.06, -0.03]} rotation={[0.3, 0, 0.5]}><boxGeometry args={[0.004, 0.06, 0.02]} />{M('#4f8a3a')}</mesh>
    </group>
    {[0, 1, 2, 3].map(i => <mesh key={`a${i}`} position={[-0.12 + i * 0.02, 0.055, -0.13]} rotation={[0, 0.2, Math.PI / 2]}><cylinderGeometry args={[0.009, 0.011, 0.2, 6]} />{M('#6aa84f')}</mesh>)}
    {Array.from({ length: 7 }, (_, i) => <mesh key={`f${i}`} position={[0.18 + (i % 3) * 0.02, 0.05 + (i % 2) * 0.01, -0.1 + i * 0.012]} rotation={[0.3, i, 0.5]}><boxGeometry args={[0.014, 0.014, 0.08]} />{M('#f2c25a', 0.6)}</mesh>)}
    <mesh position={[0.21, 0.055, 0.14]}><cylinderGeometry args={[0.028, 0.024, 0.03, 12]} />{M('#ffffff')}</mesh>
    <mesh position={[0.21, 0.071, 0.14]}><cylinderGeometry args={[0.024, 0.024, 0.004, 12]} />{M('#d8322b', 0.2)}</mesh>
    <Steam y={0.13} />
  </group>;
}

/** Coconut shrimp: shaggy golden fried shrimp in a coconut-shell bowl with a sweet chilli dip. */
function CoconutShrimp() {
  return <group>
    <Plate r={0.26} color="#fff6e8" rim="#f3d9a4" />
    {Array.from({ length: 5 }, (_, i) => { const a = (i / 5) * Math.PI * 1.4 - 0.4; return <group key={i} position={[Math.cos(a) * 0.12 - 0.03, 0.06, Math.sin(a) * 0.12]} rotation={[0, -a, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.04, 0.022, 8, 14, Math.PI * 1.3]} />{M('#e8b05a', 0.9)}</mesh>
      {Array.from({ length: 6 }, (_, k) => <mesh key={k} position={[Math.cos(k) * 0.04, 0.015, Math.sin(k) * 0.04]} rotation={[k, k * 2, 0]}><boxGeometry args={[0.02, 0.004, 0.006]} />{M('#fff6e0', 0.9)}</mesh>)}
      <mesh position={[0.035, 0, -0.03]} rotation={[0, 0.6, 0]} scale={[1, 0.3, 1]}><coneGeometry args={[0.02, 0.03, 6]} />{M('#ff5a3a', 0.4)}</mesh>
    </group>; })}
    <group position={[0.13, 0.03, 0.12]}>
      <mesh><sphereGeometry args={[0.055, 14, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />{M('#7a5236', 0.9, { side: THREE.DoubleSide })}</mesh>
      <mesh position={[0, -0.005, 0]}><cylinderGeometry args={[0.05, 0.05, 0.004, 16]} />{M('#ff6a3a', 0.2)}</mesh>
    </group>
    <mesh position={[-0.16, 0.035, 0.12]} rotation={[0, 0.4, 0]}><cylinderGeometry args={[0.03, 0.03, 0.02, 14, 1, false, 0, Math.PI]} />{M('#8fd14f', 0.4)}</mesh>
    <mesh position={[0.0, 0.04, -0.17]} rotation={[-Math.PI / 2, 0, 0.3]} scale={[1, 1.8, 1]}><circleGeometry args={[0.04, 10]} /><meshStandardMaterial color="#4f9a3a" side={THREE.DoubleSide} /></mesh>
  </group>;
}

export function ClassicDish({ meal }: { meal: string }) {
  switch (meal) {
    case 'ramen': return <Ramen />;
    case 'tom_yum': return <TomYum />;
    case 'tomato_soup': return <TomatoSoup />;
    case 'shabu': return <Shabu />;
    case 'med_salad': return <MedSalad />;
    case 'pasta': return <Pasta />;
    case 'seafood_boil': return <SeafoodBoil />;
    case 'steak': return <Steak />;
    case 'coconut_shrimp': return <CoconutShrimp />;
    case 'lemon_pasta': return <LemonPasta />;
    case 'omelet': return <Omelet />;
    case 'riceball': return <RiceBalls />;
    case 'grilled_fish': return <GrilledFish />;
    case 'tteokbokki': return <Tteokbokki />;
    case 'takoyaki': return <Takoyaki />;
    default: return null;
  }
}
