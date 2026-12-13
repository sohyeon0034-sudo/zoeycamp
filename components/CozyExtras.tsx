import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, Text } from '@react-three/drei';

export const COZY_ITEM_IDS = ['gingham_diary', 'birthday_cake', 'lily_phonograph', 'beach_pool'];

// ------------------------------------------------------------------ fire

/** Teardrop flame shape (lathe), base at y=0 and pointed tip at y=1. */
function useTeardrop() {
  return useMemo(() => {
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 16; i++) {
      const t = i / 16;
      const r = Math.sin(Math.PI * Math.min(1, t * 1.05)) * Math.pow(1 - t, 0.6) * 0.62 + (t < 0.02 ? 0 : 0);
      pts.push(new THREE.Vector2(Math.max(0.0001, r), t));
    }
    return new THREE.LatheGeometry(pts, 20);
  }, []);
}

/**
 * Lively flame: several soft tongues that each stretch, lean and flutter on their own rhythm, an additive glow,
 * a hot core and little embers drifting up. `size` scales the whole thing (1 ≈ campfire).
 */
export function LivelyFire({ size = 1, light = true, embers = true }: { size?: number; light?: boolean; embers?: boolean }) {
  const geo = useTeardrop();
  const tongues = useMemo(() => [
    { x: 0, z: 0, h: 0.62, w: 0.3, c: '#ff6a2b', ph: 0 },
    { x: 0.08, z: 0.04, h: 0.45, w: 0.22, c: '#ff8a2a', ph: 1.7 },
    { x: -0.08, z: -0.03, h: 0.5, w: 0.22, c: '#ff7a28', ph: 3.1 },
    { x: 0.02, z: -0.08, h: 0.4, w: 0.2, c: '#ff9a30', ph: 4.4 },
    { x: -0.04, z: 0.08, h: 0.38, w: 0.18, c: '#ff9a30', ph: 5.6 },
    { x: 0, z: 0, h: 0.4, w: 0.18, c: '#ffc94a', ph: 2.3 },
    { x: 0, z: 0, h: 0.24, w: 0.12, c: '#fff1a8', ph: 0.9 },
  ], []);
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  const emberRefs = useRef<(THREE.Mesh | null)[]>([]);
  const glow = useRef<THREE.Mesh>(null);
  const lightRef = useRef<THREE.PointLight>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    tongues.forEach((f, i) => {
      const m = refs.current[i]; if (!m) return;
      const n = Math.sin(t * 7.3 + f.ph) * 0.5 + Math.sin(t * 12.1 + f.ph * 2) * 0.3 + Math.sin(t * 3.1 + f.ph) * 0.2;
      m.scale.set(f.w * (1 - n * 0.12), f.h * (1 + n * 0.28), f.w * (1 - n * 0.12));
      m.rotation.z = Math.sin(t * 2.6 + f.ph) * 0.14 + Math.sin(t * 9 + f.ph) * 0.04;
      m.rotation.x = Math.cos(t * 2.2 + f.ph) * 0.12;
      m.position.x = f.x + Math.sin(t * 4 + f.ph) * 0.012;
    });
    emberRefs.current.forEach((m, i) => {
      if (!m) return;
      const ph = (t * 0.55 + i * 0.37) % 1;
      m.position.set(Math.sin(i * 2.1 + t * 1.3) * 0.12 * ph, 0.2 + ph * 0.9, Math.cos(i * 1.7 + t) * 0.1 * ph);
      m.scale.setScalar((1 - ph) * 0.9 + 0.1);
      (m.material as THREE.MeshBasicMaterial).opacity = 1 - ph;
    });
    if (glow.current) glow.current.scale.setScalar(1 + Math.sin(t * 9) * 0.05 + Math.sin(t * 5.3) * 0.04);
    if (lightRef.current) lightRef.current.intensity = 1.7 + Math.sin(t * 10) * 0.3 + Math.sin(t * 4.3) * 0.2;
  });
  return <group scale={size}>
    {tongues.map((f, i) => <mesh key={i} ref={el => { refs.current[i] = el; }} geometry={geo} position={[f.x, 0, f.z]} renderOrder={2 + i}>
      <meshBasicMaterial color={f.c} transparent opacity={i >= 5 ? 0.95 : 0.85} depthWrite={false} toneMapped={false} />
    </mesh>)}
    <mesh ref={glow} position={[0, 0.25, 0]} renderOrder={1}>
      <sphereGeometry args={[0.42, 16, 12]} />
      <meshBasicMaterial color="#ff9a3c" transparent opacity={0.16} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
    </mesh>
    {embers && Array.from({ length: 7 }, (_, i) => <mesh key={`e${i}`} ref={el => { emberRefs.current[i] = el; }}>
      <sphereGeometry args={[0.014, 6, 5]} />
      <meshBasicMaterial color="#ffd27a" transparent depthWrite={false} toneMapped={false} />
    </mesh>)}
    {light && <pointLight ref={lightRef} position={[0, 0.45, 0]} intensity={1.8} distance={5} color="#ffab70" decay={2} />}
  </group>;
}

// ------------------------------------------------------------------ mailbox

/** Cute mint mailbox: arched top, a heart on the door, a red flag that pops up when there's mail, flowers at the post. */
export function PrettyMailbox({ isOpen = false }: { isOpen?: boolean }) {
  const flag = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (!flag.current) return;
    const target = isOpen ? 0 : -Math.PI / 2;
    flag.current.rotation.z += (target - flag.current.rotation.z) * Math.min(1, dt * 6);
  });
  const MINT = '#8fd9c4', MINT_D = '#6cc4ad', CREAM = '#fff6e6';
  return <group>
    {/* Post with a little flower bed */}
    <mesh position={[0, 0.42, 0]} castShadow><boxGeometry args={[0.09, 0.84, 0.09]} /><meshStandardMaterial color="#c99a6a" roughness={0.85} /></mesh>
    <mesh position={[0, 0.03, 0]}><cylinderGeometry args={[0.24, 0.27, 0.06, 20]} /><meshStandardMaterial color="#9a7350" /></mesh>
    {[0, 1, 2, 3, 4, 5].map(i => { const a = i * 1.05 + 0.3; return <group key={i} position={[Math.cos(a) * 0.17, 0.08, Math.sin(a) * 0.17]}>
      <mesh position={[0, 0.03, 0]}><sphereGeometry args={[0.05, 10, 8]} /><meshStandardMaterial color="#79c267" /></mesh>
      <mesh position={[0, 0.08, 0]}><sphereGeometry args={[0.028, 10, 8]} /><meshStandardMaterial color={['#ff9fb4', '#fff1a8', '#c9b6f7'][i % 3]} /></mesh>
    </group>; })}
    {/* Box: rounded body + half-cylinder arched roof */}
    <group position={[0, 0.95, 0]}>
      <RoundedBox args={[0.36, 0.24, 0.52]} radius={0.05} smoothness={4} castShadow><meshStandardMaterial color={MINT} roughness={0.45} /></RoundedBox>
      <mesh position={[0, 0.12, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.18, 0.18, 0.52, 24, 1, false, -Math.PI / 2, Math.PI]} /><meshStandardMaterial color={MINT} roughness={0.45} /></mesh>
      {/* Door on the front (+z) with a heart and knob */}
      <group position={[0, 0, 0.262]}>
        <mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.15, 0.15, 0.015, 24, 1, false, -Math.PI / 2, Math.PI]} /><meshStandardMaterial color={CREAM} /></mesh>
        <mesh position={[0, -0.04, 0]}><boxGeometry args={[0.3, 0.2, 0.015]} /><meshStandardMaterial color={CREAM} /></mesh>
        <group position={[0, 0.02, 0.012]} scale={0.6}>
          {[-1, 1].map(s => <mesh key={s} position={[s * 0.035, 0.02, 0]}><sphereGeometry args={[0.05, 14, 10]} /><meshStandardMaterial color="#ff7f9c" /></mesh>)}
          <mesh position={[0, -0.03, 0]} rotation={[0, 0, Math.PI / 4]}><boxGeometry args={[0.07, 0.07, 0.06]} /><meshStandardMaterial color="#ff7f9c" /></mesh>
        </group>
        <mesh position={[0.1, -0.08, 0.015]}><sphereGeometry args={[0.018, 10, 8]} /><meshStandardMaterial color="#f2c14e" metalness={0.4} roughness={0.3} /></mesh>
      </group>
      {/* Little band under the roof */}
      {[-1, 1].map(s => <mesh key={s} position={[s * 0.182, 0.06, 0]}><boxGeometry args={[0.006, 0.03, 0.5]} /><meshStandardMaterial color={MINT_D} /></mesh>)}
      {/* Flag */}
      <group position={[0.19, 0.0, -0.1]}>
        <group ref={flag} rotation={[0, 0, -Math.PI / 2]}>
          <mesh position={[0, 0.12, 0]}><boxGeometry args={[0.014, 0.24, 0.014]} /><meshStandardMaterial color="#e5484d" /></mesh>
          <mesh position={[0, 0.2, 0.05]}><boxGeometry args={[0.012, 0.08, 0.1]} /><meshStandardMaterial color="#ff5a5f" /></mesh>
        </group>
      </group>
      {isOpen && <group position={[0, 0.12, 0.15]} rotation={[-0.3, 0, 0.05]}>
        <mesh><boxGeometry args={[0.22, 0.14, 0.01]} /><meshStandardMaterial color="#fffaf0" /></mesh>
        <mesh position={[0, 0.02, 0.006]}><circleGeometry args={[0.02, 12]} /><meshStandardMaterial color="#ff7f9c" /></mesh>
      </group>}
    </group>
  </group>;
}

// ------------------------------------------------------------------ diary

function useGinghamTexture(a: string, b: string) {
  return useMemo(() => {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d')!;
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, 128, 128);
    const n = 8, s = 128 / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const r = i % 2 === 0, cc = j % 2 === 0;
      if (r && cc) g.fillStyle = a; else if (r || cc) g.fillStyle = b; else continue;
      g.fillRect(i * s, j * s, s, s);
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  }, [a, b]);
}

function Pencil() {
  return <group>
    <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.022, 0.022, 0.36, 6]} /><meshStandardMaterial color="#b8c4f0" roughness={0.4} /></mesh>
    <mesh position={[0.2, 0, 0]} rotation={[0, 0, -Math.PI / 2]}><coneGeometry args={[0.022, 0.05, 6]} /><meshStandardMaterial color="#f0d2a8" /></mesh>
    <mesh position={[0.232, 0, 0]} rotation={[0, 0, -Math.PI / 2]}><coneGeometry args={[0.008, 0.016, 6]} /><meshStandardMaterial color="#3a3a46" /></mesh>
    <mesh position={[-0.19, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.023, 0.023, 0.03, 10]} /><meshStandardMaterial color="#d7dbe0" metalness={0.5} /></mesh>
    <mesh position={[-0.22, 0, 0]} rotation={[0, 0, Math.PI / 2]}><capsuleGeometry args={[0.022, 0.02, 4, 10]} /><meshStandardMaterial color="#c8323f" /></mesh>
  </group>;
}

/** Red gingham diary with a pencil, on a little round side table. */
export function GinghamDiary() {
  const tex = useGinghamTexture('#d9434f', '#eb9aa1');
  return <group>
    {/* Side table */}
    <mesh position={[0, 0.52, 0]} castShadow><cylinderGeometry args={[0.38, 0.38, 0.05, 28]} /><meshStandardMaterial color="#e7c48b" roughness={0.7} /></mesh>
    <mesh position={[0, 0.26, 0]}><cylinderGeometry args={[0.04, 0.05, 0.5, 10]} /><meshStandardMaterial color="#c99a6a" /></mesh>
    <mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.18, 0.2, 0.04, 20]} /><meshStandardMaterial color="#c99a6a" /></mesh>
    <group position={[0, 0.545, 0]} rotation={[0, 0.35, 0]}>
      {/* Pages */}
      <mesh position={[0.01, 0.028, 0]}><boxGeometry args={[0.4, 0.04, 0.5]} /><meshStandardMaterial color="#fbf6ee" /></mesh>
      {/* Back cover, front cover (gingham), spine */}
      <mesh position={[0, 0.005, 0]}><boxGeometry args={[0.43, 0.01, 0.53]} /><meshStandardMaterial color="#d9434f" /></mesh>
      <mesh position={[0, 0.053, 0]}><boxGeometry args={[0.43, 0.01, 0.53]} /><meshStandardMaterial map={tex} /></mesh>
      <mesh position={[-0.2, 0.029, 0]}><boxGeometry args={[0.05, 0.058, 0.535]} /><meshStandardMaterial color="#a8303b" /></mesh>
      <mesh position={[0.02, 0.059, -0.05]}><boxGeometry args={[0.16, 0.003, 0.08]} /><meshStandardMaterial color="#fffaf0" /></mesh>
      <group position={[0.06, 0.085, 0.1]} rotation={[0, 0.55, 0]}><Pencil /></group>
    </group>
  </group>;
}

// ------------------------------------------------------------------ birthday cake

/** Two-tier-high white birthday cake with sprinkle-dotted piping, blue candles and "Happy Birthday" in blue icing. */
/** Party confetti raining down plus a few balloons drifting up, for ~7 seconds after `since`. */
function PartyBurst({ since }: { since: number }) {
  const bits = useRef<(THREE.Mesh | null)[]>([]);
  const balloons = useRef<(THREE.Group | null)[]>([]);
  const g = useRef<THREE.Group>(null);
  const seeds = useMemo(() => Array.from({ length: 60 }, (_, i) => ({ x: Math.sin(i * 12.9898) * 0.9, z: Math.cos(i * 78.233) * 0.9, sp: 0.6 + (i % 7) * 0.08, ph: i * 0.7, c: ['#ff8fb1', '#7fd3ff', '#ffd86b', '#b89cff', '#7fe0a8', '#ff9a4a'][i % 6] })), []);
  useFrame(({ clock }) => {
    const t = (Date.now() - since) / 1000;
    if (g.current) g.current.visible = t < 7.5;
    if (t > 7.5) return;
    seeds.forEach((sd, i) => {
      const m = bits.current[i]; if (!m) return;
      const y = 2.6 - ((t * sd.sp + (i % 5) * 0.2) % 2.6);
      m.position.set(sd.x + Math.sin(clock.elapsedTime * 2 + sd.ph) * 0.08, y, sd.z);
      m.rotation.set(clock.elapsedTime * 3 + sd.ph, clock.elapsedTime * 2, sd.ph);
    });
    balloons.current.forEach((b, i) => { if (b) b.position.set(Math.sin(i * 2.1) * 0.55, 1.1 + t * 0.35 + i * 0.1, Math.cos(i * 2.1) * 0.45); });
  });
  return <group ref={g}>
    {seeds.map((sd, i) => <mesh key={i} ref={el => { bits.current[i] = el; }}><planeGeometry args={[0.035, 0.05]} /><meshBasicMaterial color={sd.c} side={THREE.DoubleSide} toneMapped={false} /></mesh>)}
    {['#ff8fb1', '#7fd3ff', '#ffd86b'].map((c, i) => <group key={c} ref={el => { balloons.current[i] = el; }}>
      <mesh scale={[1, 1.15, 1]}><sphereGeometry args={[0.13, 18, 14]} /><meshStandardMaterial color={c} roughness={0.25} /></mesh>
      <mesh position={[0, -0.16, 0]}><coneGeometry args={[0.02, 0.03, 8]} /><meshStandardMaterial color={c} /></mesh>
      <mesh position={[0, -0.42, 0]}><cylinderGeometry args={[0.002, 0.002, 0.5, 4]} /><meshStandardMaterial color="#ffffff" /></mesh>
    </group>)}
  </group>;
}

export function BirthdayCake({ slices = 8, party = 0 }: { slices?: number; party?: number }) {
  const candles = useMemo(() => [[0, 0.17], [0.15, 0.1], [0.17, -0.06], [0.05, -0.17], [-0.12, -0.13], [-0.18, 0.04], [-0.08, 0.15], [0.04, 0]].map(([x, z]) => [x * 1.1, z * 1.1] as [number, number]), []);
  const beads = (r: number, y: number, n: number, s: number) => Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return <group key={`${y}${i}`} position={[Math.cos(a) * r, y, Math.sin(a) * r]} rotation={[0, -a, 0]}>
      <mesh scale={[0.7, 0.75, 1]}><sphereGeometry args={[s, 10, 8]} /><meshStandardMaterial color="#f4e4c8" roughness={0.6} /></mesh>
      {[0, 1, 2].map(k => <mesh key={k} position={[s * 0.5, s * (0.35 - k * 0.3), s * (k - 1) * 0.5]}><sphereGeometry args={[s * 0.16, 5, 4]} /><meshStandardMaterial color={['#ffb3c7', '#a7d3f2', '#ffe08a'][(i + k) % 3]} /></mesh>)}
    </group>;
  });
  return <group>
    {/* Low round table with a white cloth */}
    <mesh position={[0, 0.3, 0]} castShadow><cylinderGeometry args={[0.5, 0.52, 0.6, 28]} /><meshStandardMaterial color="#fffaf3" roughness={0.9} /></mesh>
    <mesh position={[0, 0.6, 0]}><cylinderGeometry args={[0.52, 0.52, 0.02, 28]} /><meshStandardMaterial color="#ffe1ea" /></mesh>
    {/* Octagon cake board */}
    <mesh position={[0, 0.62, 0]}><cylinderGeometry args={[0.4, 0.4, 0.015, 8]} /><meshStandardMaterial color="#ffffff" roughness={0.3} /></mesh>
    <group position={[0, 0.63, 0]}>
      {slices > 0 && <group>
        {/* Cake body: a wedge is missing for every slice eaten */}
        <mesh position={[0, 0.13, 0]} castShadow><cylinderGeometry args={[0.32, 0.32, 0.26, 36, 1, false, 0, (Math.PI * 2 * slices) / 8]} /><meshStandardMaterial color="#fffbf2" roughness={0.75} side={THREE.DoubleSide} /></mesh>
        {slices < 8 && [0, (Math.PI * 2 * slices) / 8].map((a, i) => <group key={i} rotation={[0, a - Math.PI / 2, 0]}>
          {/* Cut face: sponge layers with cream and strawberry jam */}
          {[0.04, 0.12, 0.2].map((y, k) => <mesh key={k} position={[0.16, y, 0.0005 * (i ? -1 : 1)]} rotation={[0, i ? Math.PI : 0, 0]}><planeGeometry args={[0.32, 0.07]} /><meshStandardMaterial color="#ffe7b0" side={THREE.DoubleSide} /></mesh>)}
          {[0.08, 0.16].map((y, k) => <mesh key={`c${k}`} position={[0.16, y, 0.001 * (i ? -1 : 1)]} rotation={[0, i ? Math.PI : 0, 0]}><planeGeometry args={[0.32, 0.016]} /><meshStandardMaterial color={k ? '#ff8fa8' : '#fffbf2'} side={THREE.DoubleSide} /></mesh>)}
          <mesh position={[0.16, 0.245, 0]} rotation={[0, i ? Math.PI : 0, 0]}><planeGeometry args={[0.32, 0.03]} /><meshStandardMaterial color="#fffbf2" side={THREE.DoubleSide} /></mesh>
        </group>)}
        {slices >= 6 && <>{beads(0.32, 0.02, 26, 0.035)}{beads(0.29, 0.265, 24, 0.03)}</>}
        {slices === 8 && <Text position={[0, 0.262, 0.02]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.075} color="#5aa7e6" anchorX="center" anchorY="middle" maxWidth={0.4} textAlign="center" lineHeight={1}>{'Happy\nBirthday'}</Text>}
        {slices === 8 && candles.map(([x, z], i) => <group key={i} position={[x, 0.26, z]}>
          <mesh position={[0, 0.08, 0]}><cylinderGeometry args={[0.009, 0.009, 0.16, 8]} /><meshStandardMaterial color="#4f9ee8" roughness={0.4} /></mesh>
          <mesh position={[0, 0.165, 0]}><cylinderGeometry args={[0.0015, 0.0015, 0.015, 4]} /><meshStandardMaterial color="#3a3a46" /></mesh>
          <group position={[0, 0.17, 0]}><LivelyFire size={0.06} light={false} embers={false} /></group>
        </group>)}
      </group>}
      {slices <= 0 && [0, 1, 2, 3, 4].map(i => <mesh key={i} position={[Math.cos(i * 1.3) * 0.12, 0.012, Math.sin(i * 1.3) * 0.1]}><sphereGeometry args={[0.012, 6, 5]} /><meshStandardMaterial color="#ffe7b0" /></mesh>)}
    </group>
    {party > 0 && <PartyBurst since={party} />}
    <pointLight position={[0, 1.1, 0]} intensity={0.5} distance={2} color="#ffcf8a" />
  </group>;
}

// ------------------------------------------------------------------ phonograph

/** Wooden record-player table with a spinning record, a crank, and a big white lily for a horn. */
export function LilyPhonograph() {
  const disc = useRef<THREE.Group>(null);
  useFrame((_, dt) => { if (disc.current) disc.current.rotation.y -= dt * 1.6; });
  const WOOD = '#8a5a3c', WOOD_D = '#6e4630';
  return <group>
    {/* Table: top, apron with a medallion, square legs and little fretwork brackets */}
    <mesh position={[0, 0.9, 0]} castShadow><boxGeometry args={[0.66, 0.05, 0.66]} /><meshStandardMaterial color={WOOD} roughness={0.6} /></mesh>
    <mesh position={[0, 0.8, 0]}><boxGeometry args={[0.58, 0.16, 0.58]} /><meshStandardMaterial color={WOOD_D} roughness={0.7} /></mesh>
    <mesh position={[0, 0.8, 0.292]}><cylinderGeometry args={[0.04, 0.04, 0.01, 16]} /><meshStandardMaterial color="#c9d3e6" metalness={0.5} roughness={0.3} /></mesh>
    <mesh position={[0, 0.8, 0.294]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.045, 0.006, 6, 18]} /><meshStandardMaterial color="#d9b25a" metalness={0.5} /></mesh>
    {[[-0.27, -0.27], [0.27, -0.27], [-0.27, 0.27], [0.27, 0.27]].map(([x, z]) => <group key={`${x}${z}`}>
      <mesh position={[x, 0.36, z]}><boxGeometry args={[0.05, 0.72, 0.05]} /><meshStandardMaterial color={WOOD} /></mesh>
      {[[Math.sign(-x), 0], [0, Math.sign(-z)]].map(([dx, dz], k) => <mesh key={k} position={[x + dx * 0.06, 0.66, z + dz * 0.06]} rotation={[dz * 0.7, 0, -dx * 0.7]}><boxGeometry args={[0.02, 0.12, 0.02]} /><meshStandardMaterial color={WOOD} /></mesh>)}
    </group>)}
    {/* Turntable */}
    <group position={[0.02, 0.93, 0.05]}>
      <mesh><cylinderGeometry args={[0.26, 0.26, 0.02, 32]} /><meshStandardMaterial color="#c9a35a" metalness={0.4} roughness={0.4} /></mesh>
      <group ref={disc} position={[0, 0.015, 0]}>
        <mesh><cylinderGeometry args={[0.24, 0.24, 0.008, 40]} /><meshStandardMaterial color="#1f1f26" roughness={0.25} metalness={0.2} /></mesh>
        {[0.2, 0.16, 0.12].map(r => <mesh key={r} position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[r, r + 0.004, 40]} /><meshStandardMaterial color="#3a3a44" /></mesh>)}
        <mesh position={[0, 0.006, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.07, 24]} /><meshStandardMaterial color="#f4ead2" /></mesh>
        <mesh position={[0.03, 0.007, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.012, 10]} /><meshStandardMaterial color="#ff8fa8" /></mesh>
        <mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.006, 0.006, 0.03, 8]} /><meshStandardMaterial color="#d9b25a" /></mesh>
      </group>
    </group>
    {/* Tone arm */}
    <group position={[0.27, 0.95, -0.18]}>
      <mesh><cylinderGeometry args={[0.03, 0.035, 0.05, 14]} /><meshStandardMaterial color="#e8d4a0" /></mesh>
      <mesh position={[-0.08, 0.04, 0.08]} rotation={[0, Math.PI / 4, Math.PI / 2]}><cylinderGeometry args={[0.008, 0.008, 0.24, 8]} /><meshStandardMaterial color="#e8d4a0" /></mesh>
      <mesh position={[-0.16, 0.02, 0.16]}><boxGeometry args={[0.03, 0.02, 0.04]} /><meshStandardMaterial color="#e8d4a0" /></mesh>
    </group>
    {/* Crank on the side */}
    <group position={[0.34, 0.82, 0]}>
      <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.01, 0.01, 0.08, 8]} /><meshStandardMaterial color="#e8d4a0" /></mesh>
      <mesh position={[0.04, 0.06, 0]}><boxGeometry args={[0.015, 0.13, 0.015]} /><meshStandardMaterial color="#e8d4a0" /></mesh>
      <mesh position={[0.07, 0.12, 0]} rotation={[0, 0, Math.PI / 2]}><capsuleGeometry args={[0.018, 0.04, 6, 10]} /><meshStandardMaterial color="#f2e4b8" /></mesh>
    </group>
    {/* Lily horn: neck from the back corner, six white petals opening toward the front-left */}
    <group position={[-0.2, 0.93, -0.22]}>
      <mesh position={[0, 0.15, 0]}><cylinderGeometry args={[0.02, 0.025, 0.3, 10]} /><meshStandardMaterial color="#c9a35a" metalness={0.4} /></mesh>
      <group position={[0, 0.34, 0]} rotation={[0.5, -0.6, 0.35]}>
        <mesh position={[0, 0.06, 0]}><cylinderGeometry args={[0.05, 0.02, 0.16, 16, 1, true]} /><meshStandardMaterial color="#f3f0e4" side={THREE.DoubleSide} /></mesh>
        {Array.from({ length: 6 }, (_, i) => <group key={i} rotation={[0, i * Math.PI / 3, 0]}>
          <group position={[0.04, 0.12, 0]} rotation={[0, 0, -0.75]}>
            <mesh position={[0, 0.13, 0]} scale={[0.07, 0.15, 0.015]}><sphereGeometry args={[1, 16, 10]} /><meshStandardMaterial color={i % 2 ? '#fbf9f0' : '#f1eedb'} roughness={0.5} side={THREE.DoubleSide} /></mesh>
          </group>
        </group>)}
        {Array.from({ length: 5 }, (_, i) => <group key={`s${i}`} rotation={[0, i * 1.256, 0]}>
          <mesh position={[0.03, 0.2, 0]} rotation={[0, 0, -0.3]}><cylinderGeometry args={[0.004, 0.004, 0.18, 5]} /><meshStandardMaterial color="#e8dca0" /></mesh>
          <mesh position={[0.058, 0.29, 0]} rotation={[0, 0, Math.PI / 2]}><capsuleGeometry args={[0.009, 0.03, 4, 6]} /><meshStandardMaterial color="#8a4a2a" /></mesh>
        </group>)}
      </group>
      {/* Green leaf behind */}
      <group position={[0.16, 0.05, -0.02]} rotation={[-0.15, 0, -0.1]}>
        <mesh position={[0, 0.22, 0]} scale={[0.08, 0.24, 0.015]}><sphereGeometry args={[1, 14, 10]} /><meshStandardMaterial color="#4f9a55" roughness={0.6} /></mesh>
        <mesh position={[0, 0.22, 0.014]}><boxGeometry args={[0.006, 0.42, 0.003]} /><meshStandardMaterial color="#a9d08a" /></mesh>
      </group>
    </group>
  </group>;
}

// ------------------------------------------------------------------ beach-view pool

/** Infinity pool that spills toward the sea: cream stone deck, glassy aqua water, loungers, a parasol and a float. */
export function BeachPool() {
  const water = useRef<THREE.MeshStandardMaterial>(null);
  const ring = useRef<THREE.Group>(null);
  const caustics = useMemo(() => {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const g = c.getContext('2d')!;
    const grd = g.createLinearGradient(0, 0, 0, 256); grd.addColorStop(0, '#6fe0e6'); grd.addColorStop(1, '#2fb7d6');
    g.fillStyle = grd; g.fillRect(0, 0, 256, 256);
    g.strokeStyle = 'rgba(255,255,255,0.45)'; g.lineWidth = 2.5;
    for (let i = 0; i < 40; i++) { g.beginPath(); const x = (i * 53) % 256, y = (i * 97) % 256; g.ellipse(x, y, 18 + (i % 5) * 4, 8 + (i % 3) * 3, i, 0, Math.PI * 1.4); g.stroke(); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 1.3); t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  useFrame(({ clock }, dt) => {
    caustics.offset.x += dt * 0.02; caustics.offset.y += dt * 0.013;
    if (ring.current) { ring.current.position.y = 0.36 + Math.sin(clock.elapsedTime * 1.4) * 0.012; ring.current.rotation.y += dt * 0.08; }
  });
  const STONE = '#f3e7d2', TEAK = '#c99a6a';
  const W = 3.4, D = 2.0; // water size
  return <group>
    {/* Deck slab */}
    <mesh position={[0, 0.15, -0.35]} receiveShadow castShadow><boxGeometry args={[W + 0.8, 0.3, D + 1.3]} /><meshStandardMaterial color={STONE} roughness={0.85} /></mesh>
    {/* Water (front edge is the infinity lip, flush and glassy) */}
    <mesh position={[0, 0.305, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[W, D]} /><meshStandardMaterial ref={water} map={caustics} transparent opacity={0.92} roughness={0.08} metalness={0.1} /></mesh>
    {/* Coping on three sides */}
    {[[0, -D / 2 - 0.08, W + 0.16, 0.16], [-W / 2 - 0.08, 0, 0.16, D], [W / 2 + 0.08, 0, 0.16, D]].map(([x, z, w, d], i) => <mesh key={i} position={[x, 0.32, z]}><boxGeometry args={[w, 0.04, d]} /><meshStandardMaterial color="#fffaf0" roughness={0.6} /></mesh>)}
    {/* Infinity spill: a thin sheet of water over the front wall */}
    <mesh position={[0, 0.16, D / 2 + 0.415]} ><boxGeometry args={[W + 0.8, 0.3, 0.02]} /><meshStandardMaterial color="#7fd8e2" transparent opacity={0.7} roughness={0.1} /></mesh>
    {/* Steps & ladder */}
    {[0, 1, 2].map(i => <mesh key={i} position={[-W / 2 + 0.35, 0.27 - i * 0.07, -D / 2 + 0.15 + i * 0.16]}><boxGeometry args={[0.6, 0.02, 0.16]} /><meshStandardMaterial color="#e6f7f6" transparent opacity={0.8} /></mesh>)}
    {[-0.15, 0.15].map(x => <mesh key={x} position={[W / 2 - 0.3 + x, 0.48, -D / 2 - 0.02]} rotation={[0.3, 0, 0]}><torusGeometry args={[0.14, 0.012, 6, 14, Math.PI]} /><meshStandardMaterial color="#e4e9ec" metalness={0.7} roughness={0.2} /></mesh>)}
    {/* Pink donut float */}
    <group ref={ring} position={[0.5, 0.36, 0.2]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.2, 0.08, 12, 28]} /><meshStandardMaterial color="#ffb3c7" roughness={0.35} /></mesh>
      {Array.from({ length: 10 }, (_, i) => { const a = i * 0.63; return <mesh key={i} position={[Math.cos(a) * 0.2, 0.08, Math.sin(a) * 0.2]} rotation={[0, -a, 0.3]}><capsuleGeometry args={[0.008, 0.03, 4, 6]} /><meshStandardMaterial color={['#ffffff', '#7fd3ff', '#ffe08a'][i % 3]} /></mesh>; })}
    </group>
    {/* Two loungers on the back deck */}
    {[-0.9, 0.2].map(x => <group key={x} position={[x, 0.3, -D / 2 - 0.55]} rotation={[0, Math.PI, 0]}>
      <mesh position={[0, 0.12, 0]}><boxGeometry args={[0.55, 0.05, 0.9]} /><meshStandardMaterial color={TEAK} /></mesh>
      <mesh position={[0, 0.15, -0.05]}><boxGeometry args={[0.5, 0.05, 0.7]} /><meshStandardMaterial color="#ffffff" /></mesh>
      <mesh position={[0, 0.3, 0.38]} rotation={[-0.9, 0, 0]}><boxGeometry args={[0.5, 0.05, 0.4]} /><meshStandardMaterial color="#ffffff" /></mesh>
      <mesh position={[0, 0.18, -0.3]}><boxGeometry args={[0.5, 0.02, 0.1]} /><meshStandardMaterial color="#7fd3ff" /></mesh>
      {[[-0.22, -0.38], [0.22, -0.38], [-0.22, 0.38], [0.22, 0.38]].map(([lx, lz]) => <mesh key={`${lx}${lz}`} position={[lx, 0.05, lz]}><boxGeometry args={[0.04, 0.1, 0.04]} /><meshStandardMaterial color={TEAK} /></mesh>)}
    </group>)}
    {/* Parasol */}
    <group position={[1.45, 0.3, -D / 2 - 0.55]}>
      <mesh position={[0, 0.8, 0]}><cylinderGeometry args={[0.02, 0.02, 1.6, 8]} /><meshStandardMaterial color="#f3ead6" /></mesh>
      <mesh position={[0, 1.55, 0]}><coneGeometry args={[0.75, 0.3, 16, 1, true]} /><meshStandardMaterial color="#ffffff" side={THREE.DoubleSide} /></mesh>
      {Array.from({ length: 8 }, (_, i) => <mesh key={i} position={[Math.cos(i * 0.785 + 0.39) * 0.5, 1.48, Math.sin(i * 0.785 + 0.39) * 0.5]} rotation={[0, -(i * 0.785 + 0.39), 0]}><boxGeometry args={[0.02, 0.15, 0.32]} /><meshStandardMaterial color={i % 2 ? '#7fd3ff' : '#ffffff'} /></mesh>)}
      <mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.15, 0.17, 0.05, 14]} /><meshStandardMaterial color="#d8d0c0" /></mesh>
    </group>
    {/* Potted palms at the front corners */}
    {[-1, 1].map(s => <group key={s} position={[s * (W / 2 + 0.25), 0.3, D / 2 + 0.2]}>
      <mesh position={[0, 0.12, 0]}><cylinderGeometry args={[0.13, 0.1, 0.24, 14]} /><meshStandardMaterial color="#fffaf0" /></mesh>
      {Array.from({ length: 6 }, (_, i) => <group key={i} position={[0, 0.25, 0]} rotation={[0, i * 1.05, 0]}><mesh position={[0, 0.1, 0.14]} rotation={[0.9, 0, 0]} scale={[0.06, 0.2, 0.01]}><sphereGeometry args={[1, 10, 8]} /><meshStandardMaterial color="#5fb357" /></mesh></group>)}
    </group>)}
  </group>;
}

export function CozyItem({ kind, state }: { kind: string; state?: any }) {
  switch (kind) {
    case 'gingham_diary': return <GinghamDiary />;
    case 'birthday_cake': return <BirthdayCake slices={state?.slices ?? 8} party={state?.party ?? 0} />;
    case 'lily_phonograph': return <LilyPhonograph />;
    case 'beach_pool': return <BeachPool />;
    default: return null;
  }
}

// ------------------------------------------------------------------ birthday goose

export const birthdayToday = () => {
  const b = localStorage.getItem('zoey-birthday');
  if (!b) return false;
  const d = new Date();
  const today = `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  return b === today && localStorage.getItem('zoey-cake-year') !== String(d.getFullYear());
};

function Goose({ flap }: { flap: React.MutableRefObject<number> }) {
  const wings = useRef<(THREE.Group | null)[]>([]);
  useFrame(({ clock }) => {
    const a = Math.sin(clock.elapsedTime * 7) * 0.7 * flap.current;
    wings.current.forEach((w, i) => { if (w) w.rotation.z = (i ? -1 : 1) * (0.2 + a); });
  });
  const WHITE = '#fbfbf7';
  return <group>
    <mesh scale={[0.32, 0.26, 0.5]} castShadow><sphereGeometry args={[1, 20, 16]} /><meshStandardMaterial color={WHITE} roughness={0.6} /></mesh>
    <mesh position={[0, 0.06, -0.48]} rotation={[0.6, 0, 0]} scale={[0.1, 0.08, 0.16]}><coneGeometry args={[1, 1.4, 10]} /><meshStandardMaterial color={WHITE} /></mesh>
    {/* Neck stretched forward, head and orange beak */}
    {[0, 1, 2, 3].map(i => <mesh key={i} position={[0, 0.12 + i * 0.03, 0.42 + i * 0.1]}><sphereGeometry args={[0.09 - i * 0.008, 12, 10]} /><meshStandardMaterial color={WHITE} /></mesh>)}
    <mesh position={[0, 0.24, 0.8]} scale={[0.1, 0.09, 0.12]}><sphereGeometry args={[1, 14, 12]} /><meshStandardMaterial color={WHITE} /></mesh>
    <mesh position={[0, 0.22, 0.95]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.6]}><coneGeometry args={[0.045, 0.14, 10]} /><meshStandardMaterial color="#ffa53a" /></mesh>
    {[-1, 1].map(s => <group key={s}>
      <mesh position={[s * 0.07, 0.27, 0.86]}><sphereGeometry args={[0.016, 8, 6]} /><meshStandardMaterial color="#26262e" /></mesh>
      <mesh position={[s * 0.08, 0.23, 0.84]}><sphereGeometry args={[0.016, 8, 6]} /><meshStandardMaterial color="#ffb3c7" transparent opacity={0.7} /></mesh>
    </group>)}
    {/* Wings */}
    {[-1, 1].map((s, i) => <group key={s} ref={el => { wings.current[i] = el; }} position={[s * 0.22, 0.12, 0]}>
      <mesh position={[s * 0.38, 0, -0.02]} scale={[0.42, 0.04, 0.26]}><sphereGeometry args={[1, 16, 10]} /><meshStandardMaterial color={WHITE} roughness={0.6} /></mesh>
      <mesh position={[s * 0.68, -0.005, -0.1]} scale={[0.14, 0.03, 0.12]}><sphereGeometry args={[1, 10, 8]} /><meshStandardMaterial color="#e9ecef" /></mesh>
    </group>)}
    {/* Tucked orange feet */}
    {[-0.08, 0.08].map(x => <mesh key={x} position={[x, -0.22, -0.3]} rotation={[1.2, 0, 0]}><coneGeometry args={[0.04, 0.1, 6]} /><meshStandardMaterial color="#ffa53a" /></mesh>)}
  </group>;
}

function CakeBox() {
  return <group>
    <RoundedBox args={[0.42, 0.32, 0.42]} radius={0.03} smoothness={3}><meshStandardMaterial color="#ffd1dc" roughness={0.6} /></RoundedBox>
    <mesh position={[0, 0, 0]}><boxGeometry args={[0.43, 0.33, 0.06]} /><meshStandardMaterial color="#ffffff" /></mesh>
    <mesh position={[0, 0, 0]}><boxGeometry args={[0.06, 0.33, 0.43]} /><meshStandardMaterial color="#ffffff" /></mesh>
    {[-1, 1].map(s => <mesh key={s} position={[s * 0.06, 0.2, 0]} rotation={[0, 0, s * 0.6]} scale={[1, 0.6, 0.5]}><torusGeometry args={[0.06, 0.02, 8, 14]} /><meshStandardMaterial color="#ffffff" /></mesh>)}
  </group>;
}

/** A sealed envelope with a heart sticker (what the goose brings with a letter). */
function Envelope() {
  return <group position={[0, 0.05, 0]} rotation={[-0.25, 0, 0]}>
    <mesh><boxGeometry args={[0.36, 0.24, 0.02]} /><meshStandardMaterial color="#fffaf0" /></mesh>
    <mesh position={[0, 0.045, 0.012]} rotation={[0, 0, Math.PI / 4]} scale={[1, 1, 0.1]}><boxGeometry args={[0.18, 0.18, 0.02]} /><meshStandardMaterial color="#f6ead3" /></mesh>
    <mesh position={[0, -0.01, 0.016]}><circleGeometry args={[0.03, 16]} /><meshStandardMaterial color="#ff7a8a" /></mesh>
  </group>;
}

/**
 * A white goose flies in from over the sea carrying a cake box from its beak, sets it down in front of the player,
 * then flies off. `onDrop` fires when the box touches down (the caller places the real cake there).
 */
export function GooseDelivery({ target, onDrop, onDone, load = 'cake' }: { target: [number, number, number]; onDrop: () => void; onDone: () => void; load?: 'cake' | 'letter' }) {
  const goose = useRef<THREE.Group>(null);
  const box = useRef<THREE.Group>(null);
  const flap = useRef(1);
  const t0 = useRef<number | null>(null);
  const dropped = useRef(false);
  const [tx, , tz] = target;
  const from = useMemo(() => new THREE.Vector3(tx - 16, 8, tz - 12), [tx, tz]);
  const hover = useMemo(() => new THREE.Vector3(tx, 1.9, tz), [tx, tz]);
  const away = useMemo(() => new THREE.Vector3(tx + 16, 9, tz + 6), [tx, tz]);
  const tmp = useMemo(() => new THREE.Vector3(), []);
  const ease = (x: number) => x * x * (3 - 2 * x);
  useFrame(({ clock }) => {
    if (t0.current === null) t0.current = clock.elapsedTime;
    const t = clock.elapsedTime - t0.current;
    const g = goose.current, b = box.current; if (!g || !b) return;
    let look: THREE.Vector3 | null = null;
    if (t < 5) { const k = ease(t / 5); tmp.lerpVectors(from, hover, k); tmp.y += Math.sin(k * Math.PI) * 1.5; look = hover; flap.current = 1; }
    else if (t < 7) { tmp.copy(hover); tmp.y += Math.sin(t * 3) * 0.05; flap.current = 0.6; }
    else if (t < 12) { const k = ease((t - 7) / 5); tmp.lerpVectors(hover, away, k); look = away; flap.current = 1; }
    else { onDone(); return; }
    if (look) { const yaw = Math.atan2(look.x - g.position.x, look.z - g.position.z); if (Number.isFinite(yaw) && g.position.distanceToSquared(look) > 0.01) g.rotation.y += Math.atan2(Math.sin(yaw - g.rotation.y), Math.cos(yaw - g.rotation.y)) * 0.08; }
    g.position.copy(tmp);
    g.position.y += Math.sin(t * 7) * 0.04;
    // The box hangs under the beak until it's lowered and released at 6s.
    if (t < 5.6) { b.visible = true; b.position.set(g.position.x + Math.sin(g.rotation.y) * 0.9, g.position.y - 0.5, g.position.z + Math.cos(g.rotation.y) * 0.9); }
    else if (t < 6.4) { const k = ease((t - 5.6) / 0.8); b.position.y = THREE.MathUtils.lerp(hover.y - 0.5, 0.16, k); }
    else if (!dropped.current) { dropped.current = true; b.visible = false; onDrop(); }
  });
  return <group>
    <group ref={goose} position={from.toArray()}><group scale={1.1}><Goose flap={flap} /></group></group>
    <group ref={box}>{load === 'letter' ? <Envelope /> : <CakeBox />}</group>
  </group>;
}

// ------------------------------------------------------------------ umbrella

/** Pastel dome umbrella canopy: rim at y≈-0.12 with radius ≈0.62 (same footprint as the old cone), polka dots, scalloped trim. */
export function CuteUmbrellaCanopy({ color = '#ffa8bf', dot = '#ffffff', trim = '#fff4f7' }: { color?: string; dot?: string; trim?: string }) {
  const R = 0.8, theta = Math.asin(0.62 / R), cy = -0.12 - R * Math.cos(theta);
  const dots = useMemo(() => {
    const out: { p: THREE.Vector3; q: THREE.Quaternion }[] = [];
    const up = new THREE.Vector3(0, 0, 1);
    [[0.35, 6, 0], [0.62, 10, 0.3], [0.15, 1, 0]].forEach(([el, n, off]) => {
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + off, t = el * theta;
        const nrm = new THREE.Vector3(Math.sin(t) * Math.cos(a), Math.cos(t), Math.sin(t) * Math.sin(a));
        out.push({ p: nrm.clone().multiplyScalar(R + 0.003), q: new THREE.Quaternion().setFromUnitVectors(up, nrm) });
      }
    });
    return out;
  }, []);
  return <group>
    <group position={[0, cy, 0]}>
      <mesh castShadow><sphereGeometry args={[R, 36, 18, 0, Math.PI * 2, 0, theta]} /><meshStandardMaterial color={color} side={THREE.DoubleSide} roughness={0.5} /></mesh>
      {dots.map((d, i) => <mesh key={i} position={d.p} quaternion={d.q}><circleGeometry args={[0.045, 16]} /><meshStandardMaterial color={dot} roughness={0.5} /></mesh>)}
    </group>
    {/* Scalloped ruffle around the rim */}
    {Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2; return <mesh key={i} position={[Math.cos(a) * 0.61, -0.13, Math.sin(a) * 0.61]} rotation={[0, -a, 0]} scale={[0.6, 0.55, 1]}><sphereGeometry args={[0.13, 14, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} /><meshStandardMaterial color={trim} side={THREE.DoubleSide} roughness={0.6} /></mesh>; })}
    {/* Tip and little heart topper */}
    <mesh position={[0, 0.2, 0]}><cylinderGeometry args={[0.012, 0.014, 0.08, 8]} /><meshStandardMaterial color="#f5f0e6" /></mesh>
    <mesh position={[0, 0.25, 0]}><sphereGeometry args={[0.03, 12, 10]} /><meshStandardMaterial color="#ffd86b" metalness={0.3} roughness={0.35} /></mesh>
  </group>;
}

/** Curved cane handle with a ribbon bow (sits at the bottom of the shaft). */
export function CuteUmbrellaHandle({ color = '#ffa8bf' }: { color?: string }) {
  return <group>
    <mesh position={[0.035, 0, 0]} rotation={[0, 0, Math.PI]}><torusGeometry args={[0.035, 0.013, 8, 16, Math.PI]} /><meshStandardMaterial color="#c99a6a" roughness={0.5} /></mesh>
    <group position={[0, 0.08, 0.015]}>
      {[-1, 1].map(s => <mesh key={s} position={[s * 0.025, 0, 0]} rotation={[0, 0, s * 0.5]} scale={[1, 0.6, 0.4]}><sphereGeometry args={[0.025, 10, 8]} /><meshStandardMaterial color={color} /></mesh>)}
      <mesh><sphereGeometry args={[0.012, 8, 6]} /><meshStandardMaterial color={color} /></mesh>
    </group>
  </group>;
}
