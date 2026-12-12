import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

/**
 * Upgraded versions of the original simple props. Footprints and heights match the
 * originals (e.g. the camping table top stays at y≈0.54, mats stay 2×1.5 / r=1) so
 * sitting, food snapping and obstacles keep working.
 */
export const PICNIC_MAT_IDS = ['picnic_mat', 'orange_mat', 'picnic_mat_sky', 'picnic_mat_orange', 'picnic_mat_mint', 'picnic_mat_lemon'];
export const UPGRADED_PROP_IDS = ['picnic_mat_sky', 'picnic_mat_orange', 'picnic_mat_mint', 'picnic_mat_lemon', 'camping_chair', 'camping_table', 'lantern', 'teddy_bear', 'pond', 'camping_box', 'first_aid', 'books', 'game_console', 'picnic_mat', 'orange_mat', 'pot', 'marshmallow', 'coffee_cup'];

const Leg = ({ a, b, r = 0.018, color = '#5b6670' }: { a: [number, number, number]; b: [number, number, number]; r?: number; color?: string }) => {
  const { mid, q, len } = useMemo(() => {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A);
    return { mid: A.clone().add(B).multiplyScalar(0.5), q: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()), len: d.length() };
  }, [a.join(), b.join()]);
  return <mesh position={mid} quaternion={q}><cylinderGeometry args={[r, r, len, 8]} /><meshStandardMaterial color={color} metalness={0.4} roughness={0.5} /></mesh>;
};

function CampingChair() {
  const fabric = '#3f7d6a';
  return <group>
    {/* X-frame legs */}
    {[-0.24, 0.24].map(x => <group key={x}>
      <Leg a={[x, 0, 0.22]} b={[x, 0.45, -0.2]} />
      <Leg a={[x, 0, -0.22]} b={[x, 0.45, 0.2]} />
    </group>)}
    <Leg a={[-0.24, 0.45, 0.2]} b={[0.24, 0.45, 0.2]} />
    <Leg a={[-0.24, 0.45, -0.2]} b={[-0.24, 0.85, -0.3]} />
    <Leg a={[0.24, 0.45, -0.2]} b={[0.24, 0.85, -0.3]} />
    {/* Sagging canvas seat and back */}
    <mesh position={[0, 0.42, 0]} scale={[0.48, 0.06, 0.42]}><sphereGeometry args={[1, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} /><meshStandardMaterial color={fabric} side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, 0.66, -0.25]} rotation={[-0.22, 0, 0]}><boxGeometry args={[0.48, 0.38, 0.02]} /><meshStandardMaterial color={fabric} /></mesh>
    <mesh position={[0, 0.66, -0.235]} rotation={[-0.22, 0, 0]}><boxGeometry args={[0.48, 0.05, 0.022]} /><meshStandardMaterial color="#f2d16b" /></mesh>
    {/* Armrests with a cup holder */}
    {[-1, 1].map(s => <group key={s}>
      <mesh position={[s * 0.27, 0.6, -0.02]}><boxGeometry args={[0.07, 0.025, 0.42]} /><meshStandardMaterial color="#2f3a40" /></mesh>
      {s > 0 && <mesh position={[0.27, 0.6, 0.15]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.04, 0.008, 6, 14]} /><meshStandardMaterial color="#2f3a40" /></mesh>}
    </group>)}
  </group>;
}

function CampingTable() {
  return <group>
    {/* Slatted roll-top (top surface at y≈0.54) */}
    {Array.from({ length: 8 }, (_, i) => <mesh key={i} position={[-0.525 + i * 0.15, 0.51, 0]}><boxGeometry args={[0.14, 0.05, 0.8]} /><meshStandardMaterial color={i % 2 ? '#c98f55' : '#d49a5f'} /></mesh>)}
    <mesh position={[0, 0.475, 0]}><boxGeometry args={[1.22, 0.03, 0.82]} /><meshStandardMaterial color="#5b6670" metalness={0.4} /></mesh>
    {[-0.52, 0.52].map(x => <group key={x}>
      <Leg a={[x, 0, 0.34]} b={[x, 0.46, -0.3]} />
      <Leg a={[x, 0, -0.34]} b={[x, 0.46, 0.3]} />
    </group>)}
    <Leg a={[-0.52, 0.12, 0]} b={[0.52, 0.12, 0]} r={0.012} />
    {/* Mesh shelf underneath */}
    <mesh position={[0, 0.2, 0]}><boxGeometry args={[0.95, 0.01, 0.5]} /><meshStandardMaterial color="#7a8790" wireframe /></mesh>
  </group>;
}

function Lantern() {
  const flame = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const f = 1 + Math.sin(clock.elapsedTime * 9) * 0.06 + Math.sin(clock.elapsedTime * 23) * 0.04;
    if (flame.current) flame.current.scale.set(1, f, 1);
  });
  return <group>
    <mesh position={[0, 0.05, 0]}><cylinderGeometry args={[0.15, 0.17, 0.1, 18]} /><meshStandardMaterial color="#2f4f46" metalness={0.5} roughness={0.4} /></mesh>
    <mesh position={[0, 0.1, 0]}><cylinderGeometry args={[0.13, 0.15, 0.03, 18]} /><meshStandardMaterial color="#c9a14e" metalness={0.7} roughness={0.3} /></mesh>
    {/* Glass globe with a wire cage */}
    <mesh position={[0, 0.3, 0]}><cylinderGeometry args={[0.11, 0.12, 0.34, 18, 1, true]} /><meshStandardMaterial color="#fff6d8" transparent opacity={0.28} side={THREE.DoubleSide} /></mesh>
    {[0, 1, 2, 3].map(i => <mesh key={i} position={[Math.cos(i * Math.PI / 2) * 0.125, 0.3, Math.sin(i * Math.PI / 2) * 0.125]}><cylinderGeometry args={[0.006, 0.006, 0.34, 4]} /><meshStandardMaterial color="#2f4f46" /></mesh>)}
    <mesh ref={flame} position={[0, 0.28, 0]}><coneGeometry args={[0.03, 0.1, 10]} /><meshStandardMaterial color="#ffd27a" emissive="#ffb347" emissiveIntensity={2} /></mesh>
    <mesh position={[0, 0.5, 0]}><coneGeometry args={[0.17, 0.1, 18]} /><meshStandardMaterial color="#2f4f46" metalness={0.5} roughness={0.4} /></mesh>
    <mesh position={[0, 0.62, 0]}><torusGeometry args={[0.07, 0.01, 6, 16, Math.PI]} /><meshStandardMaterial color="#c9a14e" metalness={0.7} /></mesh>
  </group>;
}

function TeddyBear() {
  const fur = '#b5805a', light = '#e9c9a5';
  return <group>
    <mesh position={[0, 0.22, 0]} scale={[1, 1.05, 0.9]}><sphereGeometry args={[0.2, 18, 14]} /><meshToonMaterial color={fur} /></mesh>
    <mesh position={[0, 0.2, 0.13]} scale={[0.7, 0.8, 0.4]}><sphereGeometry args={[0.15, 14, 10]} /><meshToonMaterial color={light} /></mesh>
    {[-1, 1].map(s => <group key={s}>
      <mesh position={[s * 0.12, 0.06, 0.12]} rotation={[1.2, 0, 0]}><capsuleGeometry args={[0.06, 0.1, 6, 10]} /><meshToonMaterial color={fur} /></mesh>
      <mesh position={[s * 0.12, 0.06, 0.2]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.045, 0.045, 0.01, 12]} /><meshToonMaterial color={light} /></mesh>
      <mesh position={[s * 0.2, 0.28, 0.05]} rotation={[0.4, 0, s * -0.6]}><capsuleGeometry args={[0.05, 0.12, 6, 10]} /><meshToonMaterial color={fur} /></mesh>
    </group>)}
    <group position={[0, 0.5, 0.02]}>
      <mesh><sphereGeometry args={[0.16, 18, 14]} /><meshToonMaterial color={fur} /></mesh>
      {[-1, 1].map(s => <group key={s} position={[s * 0.12, 0.12, 0]}>
        <mesh scale={[1, 1, 0.6]}><sphereGeometry args={[0.06, 12, 10]} /><meshToonMaterial color={fur} /></mesh>
        <mesh position={[0, 0, 0.02]} scale={[1, 1, 0.4]}><sphereGeometry args={[0.035, 10, 8]} /><meshToonMaterial color={light} /></mesh>
      </group>)}
      <mesh position={[0, -0.04, 0.13]} scale={[1, 0.8, 0.7]}><sphereGeometry args={[0.065, 12, 10]} /><meshToonMaterial color={light} /></mesh>
      <mesh position={[0, -0.02, 0.18]} scale={[1.3, 0.9, 0.8]}><sphereGeometry args={[0.018, 8, 6]} /><meshBasicMaterial color="#3a2a22" /></mesh>
      {[-1, 1].map(s => <mesh key={`e${s}`} position={[s * 0.06, 0.03, 0.14]}><sphereGeometry args={[0.018, 8, 6]} /><meshBasicMaterial color="#1b1b1b" /></mesh>)}
    </group>
    {/* Ribbon bow */}
    <group position={[0, 0.36, 0.12]}>
      {[-1, 1].map(s => <mesh key={s} position={[s * 0.04, 0, 0]} rotation={[0, 0, s * -Math.PI / 2]} scale={[1, 1, 0.45]}><coneGeometry args={[0.035, 0.07, 10]} /><meshToonMaterial color="#e85d75" /></mesh>)}
      <mesh><sphereGeometry args={[0.018, 8, 6]} /><meshToonMaterial color="#e85d75" /></mesh>
    </group>
  </group>;
}

function Pond() {
  const pads = useMemo(() => [[0.4, -0.5, 0.18], [-0.6, 0.3, 0.14], [0.2, 0.6, 0.12], [-0.3, -0.7, 0.1]], []);
  const fish = useRef<THREE.Group>(null);
  useFrame(({ clock }) => { if (fish.current) fish.current.rotation.y = clock.elapsedTime * 0.5; });
  return <group>
    <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[1.5, 40]} /><meshStandardMaterial color="#2f8fa8" roughness={0.15} /></mesh>
    <mesh position={[0, 0.007, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[1.15, 40]} /><meshStandardMaterial color="#5fc4d8" roughness={0.1} transparent opacity={0.8} /></mesh>
    {Array.from({ length: 22 }, (_, i) => { const a = i / 22 * Math.PI * 2; return <mesh key={i} position={[Math.cos(a) * 1.55, 0.06, Math.sin(a) * 1.55]} rotation={[0.2, i, 0.1]} scale={[1.2, 0.6, 1]}><dodecahedronGeometry args={[0.13 + (i % 3) * 0.03, 0]} /><meshStandardMaterial color={i % 2 ? '#9aa39a' : '#b4bbb2'} flatShading /></mesh>; })}
    {pads.map(([x, z, r], i) => <group key={i} position={[x, 0.015, z]}>
      <mesh rotation={[-Math.PI / 2, 0, i]}><circleGeometry args={[r, 18, 0.3, Math.PI * 2 - 0.4]} /><meshStandardMaterial color="#4f9a45" side={THREE.DoubleSide} /></mesh>
      {i % 2 === 0 && <group position={[0.02, 0.03, 0]}>{Array.from({ length: 6 }, (_, k) => <mesh key={k} position={[Math.cos(k) * 0.03, 0, Math.sin(k) * 0.03]} rotation={[0.5, k, 0]} scale={[0.02, 0.04, 0.01]}><sphereGeometry args={[1, 6, 4]} /><meshStandardMaterial color="#ffc2d6" /></mesh>)}</group>}
    </group>)}
    <group ref={fish}>{[0, 2.1, 4.2].map(a => <mesh key={a} position={[Math.cos(a) * 0.6, -0.01, Math.sin(a) * 0.6]} rotation={[0, -a, 0]} scale={[0.04, 0.02, 0.1]}><sphereGeometry args={[1, 8, 6]} /><meshStandardMaterial color={a > 3 ? '#ffffff' : '#ff8a3d'} /></mesh>)}</group>
    {[[-1.3, 0.6], [-1.2, 0.85], [1.25, -0.7]].map(([x, z], i) => <mesh key={`r${i}`} position={[x, 0.25, z]}><cylinderGeometry args={[0.01, 0.012, 0.5, 4]} /><meshStandardMaterial color="#6f8a3e" /></mesh>)}
  </group>;
}

function CampingBox() {
  return <group>
    <mesh position={[0, 0.22, 0]}><boxGeometry args={[0.6, 0.44, 0.4]} /><meshStandardMaterial color="#5d7a55" roughness={0.7} /></mesh>
    <mesh position={[0, 0.47, 0]}><boxGeometry args={[0.64, 0.06, 0.44]} /><meshStandardMaterial color="#4a6444" /></mesh>
    {[-1, 1].map(s => <mesh key={s} position={[s * 0.31, 0.35, 0]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.05, 0.012, 6, 12, Math.PI]} /><meshStandardMaterial color="#2f3a33" /></mesh>)}
    {[-0.18, 0.18].map(x => <mesh key={x} position={[x, 0.44, 0.205]}><boxGeometry args={[0.05, 0.06, 0.02]} /><meshStandardMaterial color="#c9ced2" metalness={0.6} /></mesh>)}
    <mesh position={[0, 0.25, 0.202]}><boxGeometry args={[0.28, 0.1, 0.005]} /><meshStandardMaterial color="#f4ead2" /></mesh>
  </group>;
}

function FirstAid() {
  return <group>
    <mesh position={[0, 0.15, 0]}><boxGeometry args={[0.4, 0.28, 0.24]} /><meshStandardMaterial color="#ffffff" roughness={0.5} /></mesh>
    <mesh position={[0, 0.15, 0]}><boxGeometry args={[0.41, 0.04, 0.25]} /><meshStandardMaterial color="#d9dde1" /></mesh>
    <mesh position={[0, 0.31, 0]} rotation={[0, 0, 0]}><torusGeometry args={[0.06, 0.012, 6, 14, Math.PI]} /><meshStandardMaterial color="#d63b3b" /></mesh>
    <mesh position={[0, 0.17, 0.122]}><boxGeometry args={[0.12, 0.035, 0.005]} /><meshStandardMaterial color="#d63b3b" /></mesh>
    <mesh position={[0, 0.17, 0.122]}><boxGeometry args={[0.035, 0.12, 0.005]} /><meshStandardMaterial color="#d63b3b" /></mesh>
  </group>;
}

function Books() {
  const books = [{ c: '#c0614a', w: 0.3, h: 0.07 }, { c: '#4f7fa8', w: 0.28, h: 0.06 }, { c: '#e2b04a', w: 0.26, h: 0.08 }, { c: '#6a9a6a', w: 0.24, h: 0.05 }];
  let y = 0;
  return <group>
    {books.map((b, i) => { const cy = y + b.h / 2; y += b.h; return <group key={i} position={[(i % 2 ? 0.02 : -0.015), cy, 0]} rotation={[0, (i - 1.5) * 0.12, 0]}>
      <mesh><boxGeometry args={[b.w, b.h, 0.38]} /><meshStandardMaterial color={b.c} /></mesh>
      <mesh position={[0.005, 0, 0]}><boxGeometry args={[b.w - 0.02, b.h - 0.015, 0.385]} /><meshStandardMaterial color="#fbf5e6" /></mesh>
      <mesh position={[-b.w / 2 + 0.005, 0, 0]}><boxGeometry args={[0.012, b.h + 0.002, 0.39]} /><meshStandardMaterial color={b.c} /></mesh>
    </group>; })}
    <mesh position={[0.02, y + 0.012, 0.05]} rotation={[0, 0.4, 0]}><cylinderGeometry args={[0.04, 0.035, 0.08, 12]} /><meshStandardMaterial color="#ffffff" /></mesh>
  </group>;
}

function GameConsole() {
  return <group>
    <mesh position={[0, 0.04, 0]}><boxGeometry args={[0.34, 0.03, 0.2]} /><meshStandardMaterial color="#2f3640" /></mesh>
    <mesh position={[0, 0.056, 0]}><boxGeometry args={[0.26, 0.004, 0.16]} /><meshStandardMaterial color="#8fd0dc" emissive="#5fb8cc" emissiveIntensity={0.6} /></mesh>
    {[-1, 1].map(s => <group key={s} position={[s * 0.22, 0.04, 0]}>
      <mesh><boxGeometry args={[0.1, 0.035, 0.2]} /><meshStandardMaterial color={s < 0 ? '#3fb7e0' : '#ff5a5a'} /></mesh>
      <mesh position={[0, 0.022, s < 0 ? 0.04 : -0.03]}><cylinderGeometry args={[0.018, 0.018, 0.012, 10]} /><meshStandardMaterial color="#2f3640" /></mesh>
      {[0, 1, 2, 3].map(k => <mesh key={k} position={[Math.cos(k * Math.PI / 2) * 0.022, 0.022, (s < 0 ? -0.04 : 0.04) + Math.sin(k * Math.PI / 2) * 0.022]}><cylinderGeometry args={[0.008, 0.008, 0.01, 8]} /><meshStandardMaterial color="#2f3640" /></mesh>)}
    </group>)}
  </group>;
}

function PicnicMat() {
  // Red-and-cream gingham blanket (2 × 1.5) with a basket and a fruit bowl.
  const cells = useMemo(() => { const out: Array<[number, number, boolean]> = []; for (let i = 0; i < 8; i++) for (let j = 0; j < 6; j++) if ((i + j) % 2 === 0) out.push([-0.875 + i * 0.25, -0.625 + j * 0.25, (i % 2) === 0]); return out; }, []);
  return <group>
    <mesh position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[2, 1.5]} /><meshStandardMaterial color="#fbf2e2" side={THREE.DoubleSide} /></mesh>
    {cells.map(([x, z, dark], i) => <mesh key={i} position={[x, 0.01, z]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.25, 0.25]} /><meshStandardMaterial color={dark ? '#e0605a' : '#f0a49a'} /></mesh>)}
    <group position={[0.7, 0.012, -0.45]}>
      <mesh position={[0, 0.1, 0]}><boxGeometry args={[0.36, 0.2, 0.26]} /><meshStandardMaterial color="#c9995a" /></mesh>
      <mesh position={[0, 0.22, 0]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.12, 0.015, 6, 14, Math.PI]} /><meshStandardMaterial color="#a77b4f" /></mesh>
    </group>
    <group position={[-0.7, 0.012, 0.45]}>
      <mesh position={[0, 0.04, 0]}><cylinderGeometry args={[0.14, 0.09, 0.08, 16]} /><meshStandardMaterial color="#ffffff" /></mesh>
      {[[0, '#e0443a'], [1.6, '#ffb347'], [3.2, '#8fd14f']].map(([a, c], i) => <mesh key={i} position={[Math.cos(a as number) * 0.06, 0.1, Math.sin(a as number) * 0.06]}><sphereGeometry args={[0.045, 10, 8]} /><meshStandardMaterial color={c as string} /></mesh>)}
    </group>
  </group>;
}

function OrangeMat() {
  // Round woven rattan mat (r = 1) with concentric rings and a cushion.
  return <group>
    <mesh position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[1, 40]} /><meshStandardMaterial color="#e8b07a" /></mesh>
    {[0.25, 0.5, 0.75, 0.97].map(r => <mesh key={r} position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[r - 0.03, r, 48]} /><meshStandardMaterial color="#d28c55" /></mesh>)}
    <mesh position={[0.45, 0.07, -0.35]} scale={[1, 0.4, 1]}><sphereGeometry args={[0.22, 16, 10]} /><meshStandardMaterial color="#e17055" /></mesh>
  </group>;
}

function CookingPot() {
  const steam = useRef<THREE.Mesh[]>([]);
  useFrame(({ clock }) => steam.current.forEach((m, i) => { if (!m) return; const p = (clock.elapsedTime * 0.4 + i / 3) % 1; m.position.set(Math.sin(i * 2 + p * 4) * 0.05, 0.5 + p * 0.4, 0); m.scale.setScalar(0.04 + p * 0.06); (m.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.35; }));
  return <group>
    <mesh position={[0, 0.22, 0]}><cylinderGeometry args={[0.24, 0.21, 0.34, 24]} /><meshStandardMaterial color="#3f4a50" metalness={0.6} roughness={0.35} /></mesh>
    <mesh position={[0, 0.39, 0]}><torusGeometry args={[0.24, 0.015, 8, 28]} /><meshStandardMaterial color="#5c6a72" metalness={0.6} /></mesh>
    <mesh position={[0, 0.37, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.23, 24]} /><meshStandardMaterial color="#c97b3a" /></mesh>
    {[[0.08, 0.05, '#f2d16b'], [-0.07, 0.02, '#e0443a'], [0.0, -0.09, '#6aa84f']].map(([x, z, c], i) => <mesh key={i} position={[x as number, 0.38, z as number]}><sphereGeometry args={[0.03, 8, 6]} /><meshStandardMaterial color={c as string} /></mesh>)}
    {[-1, 1].map(s => <mesh key={s} position={[s * 0.27, 0.33, 0]} rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[0.04, 0.012, 6, 12, Math.PI]} /><meshStandardMaterial color="#2f3a40" /></mesh>)}
    {[0, 1, 2].map(i => <mesh key={i} ref={el => { if (el) steam.current[i] = el; }}><sphereGeometry args={[1, 8, 6]} /><meshBasicMaterial color="#ffffff" transparent depthWrite={false} /></mesh>)}
  </group>;
}

function MarshmallowSkewers() {
  return <group>
    {[-0.08, 0.08].map((x, i) => <group key={x} position={[x, 0, 0]} rotation={[0, 0, (i ? -1 : 1) * 0.15]}>
      <mesh position={[0, 0.3, 0]}><cylinderGeometry args={[0.008, 0.01, 0.6, 6]} /><meshStandardMaterial color="#a77b4f" /></mesh>
      {[0.42, 0.52].map((y, k) => <mesh key={y} position={[0, y, 0]}><cylinderGeometry args={[0.045, 0.045, 0.075, 14]} /><meshStandardMaterial color={k ? '#fffaf0' : '#e6b06a'} roughness={0.6} /></mesh>)}
    </group>)}
    <mesh position={[0, 0.015, 0]}><cylinderGeometry args={[0.12, 0.12, 0.03, 14]} /><meshStandardMaterial color="#8a6544" /></mesh>
  </group>;
}

function CoffeeCup() {
  const steam = useRef<THREE.Mesh[]>([]);
  useFrame(({ clock }) => steam.current.forEach((m, i) => { if (!m) return; const p = (clock.elapsedTime * 0.35 + i / 2) % 1; m.position.set(Math.sin(p * 5 + i) * 0.02, 0.33 + p * 0.25, 0); m.scale.setScalar(0.02 + p * 0.03); (m.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.4; }));
  return <group>
    <mesh position={[0, 0.13, 0]}><cylinderGeometry args={[0.08, 0.065, 0.26, 18]} /><meshStandardMaterial color="#f7f3ea" /></mesh>
    <mesh position={[0, 0.12, 0]}><cylinderGeometry args={[0.083, 0.07, 0.1, 18]} /><meshStandardMaterial color="#b98a57" /></mesh>
    <mesh position={[0, 0.27, 0]}><cylinderGeometry args={[0.086, 0.086, 0.025, 18]} /><meshStandardMaterial color="#ffffff" /></mesh>
    <mesh position={[0.03, 0.285, 0.03]}><cylinderGeometry args={[0.012, 0.012, 0.01, 8]} /><meshStandardMaterial color="#5a4030" /></mesh>
    {[0, 1].map(i => <mesh key={i} ref={el => { if (el) steam.current[i] = el; }}><sphereGeometry args={[1, 8, 6]} /><meshBasicMaterial color="#ffffff" transparent depthWrite={false} /></mesh>)}
  </group>;
}

export function UpgradedProp({ kind }: { kind: string }) {
  switch (kind) {
    case 'camping_chair': return <CampingChair />;
    case 'camping_table': return <CampingTable />;
    case 'lantern': return <Lantern />;
    case 'teddy_bear': return <TeddyBear />;
    case 'pond': return <Pond />;
    case 'camping_box': return <CampingBox />;
    case 'first_aid': return <FirstAid />;
    case 'books': return <Books />;
    case 'game_console': return <GameConsole />;
    case 'picnic_mat': return <PicnicMat />;
    case 'orange_mat': return <OrangeMat />;
    case 'picnic_mat_sky': case 'picnic_mat_orange': case 'picnic_mat_mint': case 'picnic_mat_lemon': return <PatternMat id={kind} />;
    case 'pot': return <CookingPot />;
    case 'marshmallow': return <MarshmallowSkewers />;
    case 'coffee_cup': return <CoffeeCup />;
    default: return null;
  }
}

const matCache = new Map<string, THREE.Texture>();
function matTexture(id: string) {
  const hit = matCache.get(id); if (hit) return hit;
  const c = document.createElement('canvas'); c.width = 512; c.height = 384;
  const g = c.getContext('2d')!;
  const W = 512, H = 384;
  if (id === 'picnic_mat_sky') {
    // Sky blue with two plum stripes near each side.
    g.fillStyle = '#9fd6f2'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#8b3f8f';
    for (const x of [34, 64, W - 34 - 14, W - 64 - 14]) g.fillRect(x, 0, 14, H);
    g.fillStyle = 'rgba(255,255,255,0.18)'; for (let y = 0; y < H; y += 8) g.fillRect(0, y, W, 2);
  } else if (id === 'picnic_mat_orange') {
    // Tangerine with a white flower-and-dot print and a cream border.
    g.fillStyle = '#ff9a3c'; g.fillRect(0, 0, W, H);
    for (let y = 30; y < H; y += 64) for (let x = ((y / 64) | 0) % 2 ? 62 : 30; x < W; x += 64) {
      g.fillStyle = '#ffffff';
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; g.beginPath(); g.ellipse(x + Math.cos(a) * 8, y + Math.sin(a) * 8, 7, 4.5, a, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = '#ffe3b8'; g.beginPath(); g.arc(x, y, 3.5, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.8)'; g.beginPath(); g.arc(x + 32, y + 30, 3, 0, Math.PI * 2); g.fill();
    }
    g.strokeStyle = '#fff3e2'; g.lineWidth = 16; g.strokeRect(8, 8, W - 16, H - 16);
  } else if (id === 'picnic_mat_mint') {
    g.fillStyle = '#f4fffa'; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(120,214,180,0.45)';
    for (let p = 0; p < W; p += 48) g.fillRect(p, 0, 24, H);
    for (let p = 0; p < H; p += 48) g.fillRect(0, p, W, 24);
  } else {
    g.fillStyle = '#fff3a8'; g.fillRect(0, 0, W, H);
    for (let y = 40; y < H; y += 96) for (let x = ((y / 96) | 0) % 2 ? 90 : 40; x < W; x += 100) {
      g.fillStyle = '#ffffff';
      for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; g.beginPath(); g.ellipse(x + Math.cos(a) * 13, y + Math.sin(a) * 13, 9, 4.5, a, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = '#ffb627'; g.beginPath(); g.arc(x, y, 6, 0, Math.PI * 2); g.fill();
    }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; matCache.set(id, t);
  return t;
}

/** Fabric picnic blanket (2 × 1.5) with fringe, a basket and a jug of lemonade. */
function PatternMat({ id }: { id: string }) {
  const tex = useMemo(() => matTexture(id), [id]);
  const fringe = id === 'picnic_mat_sky' ? '#8b3f8f' : id === 'picnic_mat_orange' ? '#fff3e2' : id === 'picnic_mat_mint' ? '#78d6b4' : '#ffffff';
  return <group>
    <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[2, 1.5]} /><meshStandardMaterial map={tex} roughness={1} side={THREE.DoubleSide} /></mesh>
    {[-1, 1].map(s => Array.from({ length: 14 }, (_, i) => <mesh key={`${s}${i}`} position={[s * 1.04, 0.012, -0.65 + i * 0.1]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.08, 0.025]} /><meshStandardMaterial color={fringe} side={THREE.DoubleSide} /></mesh>))}
    <group position={[0.68, 0.012, -0.42]}>
      <mesh position={[0, 0.1, 0]}><boxGeometry args={[0.34, 0.18, 0.24]} /><meshStandardMaterial color="#d8aa6a" roughness={1} /></mesh>
      <mesh position={[0, 0.2, 0]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.11, 0.014, 6, 14, Math.PI]} /><meshStandardMaterial color="#b0844f" /></mesh>
    </group>
    <group position={[-0.66, 0.012, 0.42]}>
      <mesh position={[0, 0.11, 0]}><cylinderGeometry args={[0.07, 0.08, 0.22, 14]} /><meshStandardMaterial color="#fff6b8" transparent opacity={0.8} roughness={0.15} /></mesh>
      <mesh position={[0.02, 0.24, 0]}><sphereGeometry args={[0.03, 8, 6]} /><meshStandardMaterial color="#ffe14d" /></mesh>
    </group>
  </group>;
}
