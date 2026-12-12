import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

/**
 * Pet models in the same style as the cat: horizontal bodies, readable faces with eye
 * highlights, and small idle animations (breathing, blinking, tail and ear motion).
 * All face +z, standing on y = 0.
 */

function useIdle() {
  const phase = useMemo(() => Math.random() * 10, []);
  const body = useRef<THREE.Group>(null);
  const eyes = useRef<THREE.Group[]>([]);
  const tail = useRef<THREE.Group>(null);
  const ears = useRef<THREE.Group[]>([]);
  const head = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime + phase;
    if (body.current) body.current.scale.y = 1 + Math.sin(t * 2.2) * 0.02;
    const blink = (t % 3.8) < 0.12 ? 0.15 : 1;
    eyes.current.forEach(e => { if (e) e.scale.y = blink; });
    if (tail.current) tail.current.rotation.y = Math.sin(t * 7) * 0.45;
    ears.current.forEach((e, i) => { if (e) e.rotation.z = (i ? -1 : 1) * Math.max(0, Math.sin(t * 0.9 + i)) * 0.15; });
    if (head.current) head.current.rotation.set(Math.sin(t * 0.5) * 0.05, Math.sin(t * 0.33) * 0.25, Math.sin(t * 0.7) * 0.06);
  });
  return { body, eyes, tail, ears, head };
}

function Eyes({ refs, spacing, y, z, size = 0.026, color = '#1f1b18' }: { refs: React.MutableRefObject<THREE.Group[]>; spacing: number; y: number; z: number; size?: number; color?: string }) {
  return <>{[-1, 1].map((s, i) => <group key={s} ref={el => { if (el) refs.current[i] = el; }} position={[s * spacing, y, z]}>
    <mesh><sphereGeometry args={[size, 12, 10]} /><meshBasicMaterial color={color} /></mesh>
    <mesh position={[s * size * 0.25, size * 0.35, size * 0.7]}><sphereGeometry args={[size * 0.32, 6, 4]} /><meshBasicMaterial color="#ffffff" /></mesh>
  </group>)}</>;
}

/** Puffy cluster of spheres for curly coats (poodle, bichon, maltese). */
function Fluff({ count, radius, spread, color, center = [0, 0, 0], squash = [1, 1, 1] }: { count: number; radius: number; spread: number; color: string; center?: [number, number, number]; squash?: [number, number, number] }) {
  const puffs = useMemo(() => Array.from({ length: count }, (_, i) => {
    const a = i * 2.399, e = Math.asin(((i + 0.5) / count) * 2 - 1);
    return [Math.cos(a) * Math.cos(e) * spread * squash[0], Math.sin(e) * spread * squash[1], Math.sin(a) * Math.cos(e) * spread * squash[2]] as [number, number, number];
  }), [count, spread, squash[0], squash[1], squash[2]]);
  return <group position={center}>{puffs.map((p, i) => <mesh key={i} position={p}><sphereGeometry args={[radius, 10, 8]} /><meshToonMaterial color={color} /></mesh>)}</group>;
}

export const DOG_KINDS = ['Poodle', 'Bichon', 'Shiba', 'ShihTzu', 'Chihuahua', 'Cocker'];
export type DogKind = 'Poodle' | 'Bichon' | 'Shiba' | 'ShihTzu' | 'Chihuahua' | 'Cocker';

/** Long silky strands hanging straight down (shih tzu coat, spaniel ear feathering). */
function Drape({ width, depth, length, color, position, rotation = [0, 0, 0] }: { width: number; depth: number; length: number; color: string; position: [number, number, number]; rotation?: [number, number, number] }) {
  return <mesh position={position} rotation={rotation}><capsuleGeometry args={[Math.min(width, depth) / 2, length, 6, 12]} /><meshToonMaterial color={color} /></mesh>;
}

/** Wavy ear made of a few overlapping lobes (cocker spaniel). */
function WavyEar({ color, side }: { color: string; side: number }) {
  return <group>
    {[0, 1, 2, 3].map(i => <mesh key={i} position={[side * (0.01 + (i % 2) * 0.012), -0.04 - i * 0.045, 0]} scale={[0.55, 1, 0.45]}><sphereGeometry args={[0.05, 10, 8]} /><meshToonMaterial color={color} /></mesh>)}
  </group>;
}

/**
 * Dogs share one skeleton (body, four legs, head, tail) but each breed has its own coat:
 * - Poodle: apricot, clipped short body with pompoms on head, ears, tail and ankles.
 * - Bichon: pure white cotton-ball coat, a big round "bubble" head.
 * - Shiba: short smooth coat with cream markings and a curled tail.
 * - Shih tzu: silky white/gold coat that drapes to the ground, topknot with a bow.
 * - Chihuahua: tiny smooth fawn body, apple head, huge ears and eyes.
 * - Cocker spaniel: golden, long wavy ears and feathered legs.
 */
export function DogModel({ kind }: { kind: DogKind }) {
  const { body, eyes, tail, ears, head } = useIdle();
  const cfg = {
    Poodle: { coat: '#e9b98a', light: '#f3d2ae', scale: 1, legLen: 0.16, headSize: 0.12 },
    Bichon: { coat: '#ffffff', light: '#fbf7f0', scale: 0.95, legLen: 0.11, headSize: 0.15 },
    Shiba: { coat: '#e0913f', light: '#fff3e2', scale: 1, legLen: 0.12, headSize: 0.14 },
    ShihTzu: { coat: '#fdf8ef', light: '#d9a25a', scale: 0.9, legLen: 0.08, headSize: 0.14 },
    Chihuahua: { coat: '#e2b57a', light: '#f6e2c4', scale: 0.7, legLen: 0.12, headSize: 0.15 },
    Cocker: { coat: '#d8a15a', light: '#ecc58d', scale: 1.05, legLen: 0.12, headSize: 0.135 },
  }[kind];
  const { coat, light } = cfg;
  const smooth = kind === 'Shiba' || kind === 'Chihuahua';
  const bodyY = cfg.legLen + 0.13;
  const legs: Array<[number, number]> = [[0.08, 0.14], [-0.08, 0.14], [0.08, -0.15], [-0.08, -0.15]];
  return <group scale={cfg.scale}>
    {/* Body */}
    <group ref={body}>
      {kind === 'Bichon' && <Fluff count={18} radius={0.1} spread={0.12} color={coat} center={[0, bodyY, 0]} squash={[1, 0.85, 1.4]} />}
      {kind === 'Poodle' && <>
        <mesh position={[0, bodyY, -0.03]} rotation={[Math.PI / 2, 0, 0]}><capsuleGeometry args={[0.1, 0.24, 8, 14]} /><meshToonMaterial color={coat} /></mesh>
        {/* Fluffy "mane" over the chest and shoulders */}
        <Fluff count={10} radius={0.075} spread={0.09} color={light} center={[0, bodyY + 0.02, 0.1]} squash={[1, 1, 0.8]} />
      </>}
      {smooth && <>
        <mesh position={[0, bodyY, 0]} rotation={[Math.PI / 2, 0, 0]}><capsuleGeometry args={[kind === 'Chihuahua' ? 0.1 : 0.13, 0.24, 8, 16]} /><meshToonMaterial color={coat} /></mesh>
        <mesh position={[0, bodyY - 0.03, 0.1]} scale={[0.75, 0.85, 0.85]}><sphereGeometry args={[0.12, 14, 10]} /><meshToonMaterial color={light} /></mesh>
      </>}
      {kind === 'ShihTzu' && <>
        <mesh position={[0, bodyY + 0.02, 0]} rotation={[Math.PI / 2, 0, 0]}><capsuleGeometry args={[0.13, 0.22, 8, 16]} /><meshToonMaterial color={coat} /></mesh>
        <mesh position={[0, bodyY + 0.1, -0.05]} scale={[1, 0.35, 1.3]}><sphereGeometry args={[0.12, 12, 8]} /><meshToonMaterial color={light} /></mesh>
        {/* Silky skirt of hair reaching the ground */}
        {[-0.12, -0.04, 0.04, 0.12].map(x => [-1, 1].map(zs => <Drape key={`${x}${zs}`} width={0.07} depth={0.07} length={0.12} color={coat} position={[x, 0.09, zs * 0.12]} />))}
      </>}
      {kind === 'Cocker' && <>
        <mesh position={[0, bodyY, 0]} rotation={[Math.PI / 2, 0, 0]}><capsuleGeometry args={[0.13, 0.26, 8, 16]} /><meshToonMaterial color={coat} /></mesh>
        {/* Feathering under the belly */}
        {[-0.1, 0, 0.1].map(z => <Drape key={z} width={0.1} depth={0.08} length={0.06} color={light} position={[0, bodyY - 0.13, z]} />)}
      </>}
    </group>
    {/* Legs */}
    {legs.map(([x, z], i) => <group key={i} position={[x, 0, z]}>
      {kind === 'ShihTzu' ? null : <mesh position={[0, cfg.legLen / 2 + 0.03, 0]}><capsuleGeometry args={[kind === 'Chihuahua' ? 0.025 : kind === 'Poodle' ? 0.028 : 0.04, cfg.legLen, 6, 10]} /><meshToonMaterial color={kind === 'Bichon' ? light : coat} /></mesh>}
      {kind === 'Poodle' && <Fluff count={5} radius={0.035} spread={0.025} color={light} center={[0, 0.045, 0]} />}
      {kind === 'Bichon' && <Fluff count={5} radius={0.045} spread={0.035} color={coat} center={[0, 0.07, 0]} squash={[1, 1.6, 1]} />}
      {kind === 'Cocker' && <Drape width={0.07} depth={0.05} length={0.07} color={light} position={[0, 0.09, -0.03]} />}
      {kind !== 'Poodle' && kind !== 'Bichon' && kind !== 'ShihTzu' && <mesh position={[0, 0.025, 0.012]} scale={[1, 0.6, 1.25]}><sphereGeometry args={[kind === 'Chihuahua' ? 0.032 : 0.045, 10, 8]} /><meshToonMaterial color={kind === 'Shiba' ? light : coat} /></mesh>}
    </group>)}
    {/* Head */}
    <group ref={head} position={[0, bodyY + 0.2, 0.24]}>
      {kind === 'Bichon'
        ? <Fluff count={16} radius={0.085} spread={0.11} color={coat} />
        : <mesh scale={kind === 'Chihuahua' ? [1.1, 1, 1.05] : [1.05, 0.95, 1]}><sphereGeometry args={[cfg.headSize, 18, 14]} /><meshToonMaterial color={coat} /></mesh>}
      {kind === 'Poodle' && <Fluff count={8} radius={0.06} spread={0.055} color={light} center={[0, 0.12, -0.02]} />}
      {kind === 'ShihTzu' && <>
        <mesh position={[0, 0.02, 0.02]} scale={[1.05, 0.95, 0.95]}><sphereGeometry args={[0.145, 16, 12]} /><meshToonMaterial color={light} /></mesh>
        <mesh position={[0, 0.16, -0.02]}><sphereGeometry args={[0.05, 10, 8]} /><meshToonMaterial color={light} /></mesh>
        {[-1, 1].map(s => <mesh key={s} position={[s * 0.035, 0.205, -0.02]} rotation={[0, 0, s * -Math.PI / 2]} scale={[1, 1, 0.45]}><coneGeometry args={[0.025, 0.05, 10]} /><meshToonMaterial color="#ff5a8a" /></mesh>)}
        {/* Mustache / beard */}
        {[-1, 1].map(s => <Drape key={`b${s}`} width={0.05} depth={0.04} length={0.07} color={coat} position={[s * 0.04, -0.09, 0.12]} rotation={[0.2, 0, s * 0.2]} />)}
      </>}
      {/* Muzzle: short for bichon/shih tzu/chihuahua, longer for poodle/shiba/cocker */}
      {kind !== 'Bichon' && <mesh position={[0, -0.04, kind === 'ShihTzu' || kind === 'Chihuahua' ? 0.12 : 0.13]} scale={kind === 'Poodle' || kind === 'Cocker' ? [0.85, 0.7, 1.3] : [1, 0.75, 0.8]}><sphereGeometry args={[0.06, 12, 10]} /><meshToonMaterial color={kind === 'ShihTzu' ? coat : light} /></mesh>}
      <mesh position={[0, -0.015, kind === 'Bichon' ? 0.2 : kind === 'Poodle' || kind === 'Cocker' ? 0.205 : 0.17]} scale={[1.3, 0.9, 0.8]}><sphereGeometry args={[0.022, 10, 8]} /><meshBasicMaterial color="#2a2420" /></mesh>
      {kind !== 'ShihTzu' && <mesh position={[0, -0.07, 0.16]} rotation={[0.4, 0, 0]} scale={[1, 0.4, 0.6]}><sphereGeometry args={[0.022, 8, 6]} /><meshBasicMaterial color="#f08a9a" /></mesh>}
      <Eyes refs={eyes} spacing={kind === 'Chihuahua' ? 0.065 : 0.055} y={0.03} z={kind === 'Bichon' ? 0.16 : 0.125} size={kind === 'Chihuahua' ? 0.033 : 0.024} />
      {/* Ears */}
      {[-1, 1].map((s, i) => <group key={s} ref={el => { if (el) ears.current[i] = el; }} position={[s * (kind === 'Chihuahua' ? 0.11 : kind === 'Shiba' ? 0.08 : 0.12), kind === 'Chihuahua' ? 0.11 : kind === 'Shiba' ? 0.12 : 0.03, -0.01]}>
        {kind === 'Shiba' && <><mesh rotation={[-0.1, 0, s * -0.15]}><coneGeometry args={[0.055, 0.11, 4]} /><meshToonMaterial color={coat} /></mesh>
          <mesh position={[0, -0.005, 0.017]} rotation={[-0.1, 0, s * -0.15]}><coneGeometry args={[0.032, 0.075, 4]} /><meshBasicMaterial color="#f6c2a8" /></mesh></>}
        {kind === 'Chihuahua' && <group rotation={[0, 0, s * -0.55]}><mesh scale={[1, 1, 0.3]}><coneGeometry args={[0.075, 0.16, 12]} /><meshToonMaterial color={coat} /></mesh>
          <mesh position={[0, -0.01, 0.012]} scale={[1, 1, 0.2]}><coneGeometry args={[0.05, 0.12, 12]} /><meshBasicMaterial color="#f6c2b0" /></mesh></group>}
        {kind === 'Poodle' && <Fluff count={5} radius={0.045} spread={0.035} color={light} center={[0, -0.07, 0]} squash={[0.7, 1.6, 0.7]} />}
        {kind === 'Bichon' && <Fluff count={4} radius={0.05} spread={0.03} color={coat} center={[0, -0.03, 0]} />}
        {kind === 'ShihTzu' && <Drape width={0.06} depth={0.05} length={0.16} color={light} position={[0, -0.1, 0]} />}
        {kind === 'Cocker' && <WavyEar color={light} side={s} />}
      </group>)}
    </group>
    {/* Tail */}
    <group ref={tail} position={[0, bodyY + 0.07, -0.24]}>
      {kind === 'Shiba' && <mesh position={[0, 0.08, -0.03]} rotation={[0.5, 0, 0]}><torusGeometry args={[0.07, 0.035, 8, 16, Math.PI * 1.6]} /><meshToonMaterial color={coat} /></mesh>}
      {kind === 'Poodle' && <><mesh position={[0, 0.05, -0.01]} rotation={[-0.4, 0, 0]}><cylinderGeometry args={[0.015, 0.02, 0.1, 6]} /><meshToonMaterial color={coat} /></mesh><Fluff count={6} radius={0.04} spread={0.035} color={light} center={[0, 0.12, -0.03]} /></>}
      {kind === 'Bichon' && <Fluff count={7} radius={0.05} spread={0.05} color={coat} center={[0, 0.07, -0.02]} />}
      {kind === 'ShihTzu' && <Fluff count={6} radius={0.05} spread={0.05} color={light} center={[0, 0.09, 0.02]} squash={[1, 1, 1.4]} />}
      {kind === 'Chihuahua' && <mesh position={[0, 0.06, -0.03]} rotation={[0.6, 0, 0]}><torusGeometry args={[0.06, 0.013, 6, 14, Math.PI]} /><meshToonMaterial color={coat} /></mesh>}
      {kind === 'Cocker' && <><mesh position={[0, 0.03, -0.04]} rotation={[-0.9, 0, 0]}><capsuleGeometry args={[0.025, 0.08, 4, 8]} /><meshToonMaterial color={coat} /></mesh><Drape width={0.05} depth={0.04} length={0.05} color={light} position={[0, 0.0, -0.07]} /></>}
    </group>
  </group>;
}

export function KoalaModel() {
  const { body, eyes, ears, head } = useIdle();
  const grey = '#9aa4ad';
  return <group>
    {/* Sitting upright, hugging a short eucalyptus branch */}
    <group ref={body}>
      <mesh position={[0, 0.25, 0]} scale={[1, 1.1, 0.9]}><sphereGeometry args={[0.2, 18, 14]} /><meshToonMaterial color={grey} /></mesh>
      <mesh position={[0, 0.22, 0.12]} scale={[0.75, 0.95, 0.5]}><sphereGeometry args={[0.15, 14, 10]} /><meshToonMaterial color="#e7e9ea" /></mesh>
    </group>
    {[-1, 1].map(s => <mesh key={s} position={[s * 0.12, 0.06, 0.1]} scale={[1, 0.7, 1.3]}><sphereGeometry args={[0.06, 10, 8]} /><meshToonMaterial color={grey} /></mesh>)}
    {[-1, 1].map(s => <mesh key={`a${s}`} position={[s * 0.13, 0.3, 0.15]} rotation={[1.2, 0, s * -0.4]}><capsuleGeometry args={[0.045, 0.12, 6, 8]} /><meshToonMaterial color={grey} /></mesh>)}
    <mesh position={[0, 0.32, 0.24]} rotation={[0, 0, 1.3]}><cylinderGeometry args={[0.015, 0.02, 0.4, 6]} /><meshStandardMaterial color="#7a5a3a" /></mesh>
    {[[-0.12, 0.4], [0.1, 0.25]].map(([x, y], i) => <mesh key={i} position={[x, y, 0.26]} scale={[0.04, 0.012, 0.025]}><sphereGeometry args={[1, 8, 6]} /><meshStandardMaterial color="#8fb7a0" /></mesh>)}
    <group ref={head} position={[0, 0.55, 0.04]}>
      <mesh scale={[1.15, 1, 0.95]}><sphereGeometry args={[0.17, 18, 14]} /><meshToonMaterial color={grey} /></mesh>
      {[-1, 1].map((s, i) => <group key={s} ref={el => { if (el) ears.current[i] = el; }} position={[s * 0.17, 0.08, -0.02]}>
        <mesh scale={[1, 1, 0.45]}><sphereGeometry args={[0.09, 14, 10]} /><meshToonMaterial color={grey} /></mesh>
        <mesh position={[0, 0, 0.03]} scale={[1, 1, 0.3]}><sphereGeometry args={[0.065, 12, 8]} /><meshToonMaterial color="#f3f4f5" /></mesh>
      </group>)}
      <mesh position={[0, -0.02, 0.15]} scale={[0.8, 1.1, 0.7]}><sphereGeometry args={[0.055, 12, 10]} /><meshBasicMaterial color="#3a3a3f" /></mesh>
      <Eyes refs={eyes} spacing={0.075} y={0.04} z={0.14} size={0.02} />
    </group>
  </group>;
}

export function QuokkaModel() {
  const { body, eyes, ears, head } = useIdle();
  const fur = '#a7805b';
  return <group>
    <group ref={body}>
      <mesh position={[0, 0.22, 0]} scale={[1, 1.1, 1.15]}><sphereGeometry args={[0.17, 16, 12]} /><meshToonMaterial color={fur} /></mesh>
      <mesh position={[0, 0.2, 0.1]} scale={[0.7, 0.9, 0.5]}><sphereGeometry args={[0.13, 12, 10]} /><meshToonMaterial color="#d8bd98" /></mesh>
    </group>
    {/* Big hind feet and short tail */}
    {[-1, 1].map(s => <mesh key={s} position={[s * 0.09, 0.03, 0.04]} scale={[0.6, 0.4, 1.5]}><sphereGeometry args={[0.07, 10, 8]} /><meshToonMaterial color="#8a6646" /></mesh>)}
    {[-1, 1].map(s => <mesh key={`p${s}`} position={[s * 0.07, 0.25, 0.16]} rotation={[1, 0, 0]}><capsuleGeometry args={[0.025, 0.06, 4, 8]} /><meshToonMaterial color="#8a6646" /></mesh>)}
    <mesh position={[0, 0.1, -0.2]} rotation={[-1, 0, 0]}><capsuleGeometry args={[0.04, 0.2, 6, 8]} /><meshToonMaterial color={fur} /></mesh>
    <group ref={head} position={[0, 0.45, 0.06]}>
      <mesh scale={[1, 0.95, 1.05]}><sphereGeometry args={[0.13, 16, 12]} /><meshToonMaterial color={fur} /></mesh>
      <mesh position={[0, -0.04, 0.1]} scale={[1, 0.75, 0.9]}><sphereGeometry args={[0.06, 12, 10]} /><meshToonMaterial color="#d8bd98" /></mesh>
      <mesh position={[0, -0.01, 0.155]} scale={[1.2, 0.8, 0.8]}><sphereGeometry args={[0.018, 8, 6]} /><meshBasicMaterial color="#2a2420" /></mesh>
      {/* The famous quokka smile */}
      <mesh position={[0, -0.06, 0.145]} rotation={[0.3, 0, Math.PI]}><torusGeometry args={[0.022, 0.005, 6, 12, Math.PI]} /><meshBasicMaterial color="#3a2a22" /></mesh>
      <Eyes refs={eyes} spacing={0.05} y={0.03} z={0.11} size={0.02} />
      {[-1, 1].map((s, i) => <group key={s} ref={el => { if (el) ears.current[i] = el; }} position={[s * 0.08, 0.1, -0.01]}>
        <mesh scale={[1, 1, 0.5]}><sphereGeometry args={[0.04, 10, 8]} /><meshToonMaterial color={fur} /></mesh>
        <mesh position={[0, 0, 0.012]} scale={[1, 1, 0.3]}><sphereGeometry args={[0.026, 8, 6]} /><meshToonMaterial color="#e8b7a0" /></mesh>
      </group>)}
    </group>
  </group>;
}

export function TurtleModel() {
  const head = useRef<THREE.Group>(null);
  const legs = useRef<THREE.Group[]>([]);
  const eyes = useRef<THREE.Group[]>([]);
  const phase = useMemo(() => Math.random() * 10, []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime + phase;
    if (head.current) { head.current.position.z = 0.27 + Math.sin(t * 0.6) * 0.03; head.current.rotation.y = Math.sin(t * 0.4) * 0.3; }
    legs.current.forEach((l, i) => { if (l) l.rotation.y = Math.sin(t * 1.5 + i * 1.6) * 0.2; });
    const blink = (t % 4) < 0.12 ? 0.15 : 1;
    eyes.current.forEach(e => { if (e) e.scale.y = blink; });
  });
  const shell = '#5f8a3e';
  return <group>
    {/* Domed shell with scute plates and a rim */}
    <mesh position={[0, 0.1, 0]} scale={[1, 0.62, 1.15]}><sphereGeometry args={[0.22, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshToonMaterial color={shell} /></mesh>
    <mesh position={[0, 0.1, 0]} scale={[1, 0.25, 1.15]}><torusGeometry args={[0.21, 0.025, 8, 28]} /><meshToonMaterial color="#86a55a" /></mesh>
    {[[0, 0.235, 0], [0.09, 0.2, 0.09], [-0.09, 0.2, 0.09], [0.09, 0.2, -0.09], [-0.09, 0.2, -0.09], [0, 0.21, 0.15], [0, 0.21, -0.15]].map((p, i) => <mesh key={i} position={p as [number, number, number]} scale={[1, 0.25, 1]}><cylinderGeometry args={[0.05, 0.055, 0.04, 6]} /><meshToonMaterial color="#7da650" /></mesh>)}
    <mesh position={[0, 0.06, 0]} scale={[0.95, 0.2, 1.1]}><sphereGeometry args={[0.2, 14, 8]} /><meshToonMaterial color="#e7d79b" /></mesh>
    {[[0.16, 0.16], [-0.16, 0.16], [0.15, -0.15], [-0.15, -0.15]].map(([x, z], i) => <group key={i} ref={el => { if (el) legs.current[i] = el; }} position={[x, 0.04, z]}>
      <mesh scale={[1, 0.6, 1.2]}><sphereGeometry args={[0.05, 10, 8]} /><meshToonMaterial color="#a3b47a" /></mesh>
    </group>)}
    <mesh position={[0, 0.06, -0.26]} rotation={[-1.2, 0, 0]}><coneGeometry args={[0.025, 0.07, 6]} /><meshToonMaterial color="#a3b47a" /></mesh>
    <group ref={head} position={[0, 0.1, 0.27]}>
      <mesh scale={[0.9, 0.8, 1.1]}><sphereGeometry args={[0.07, 14, 10]} /><meshToonMaterial color="#a3b47a" /></mesh>
      <Eyes refs={eyes} spacing={0.035} y={0.02} z={0.055} size={0.012} />
      <mesh position={[0, -0.015, 0.07]} rotation={[0.2, 0, Math.PI]}><torusGeometry args={[0.015, 0.003, 4, 10, Math.PI]} /><meshBasicMaterial color="#3a4a2a" /></mesh>
    </group>
  </group>;
}

export function BirdModel() {
  const wings = useRef<THREE.Group[]>([]);
  const head = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const eyes = useRef<THREE.Group[]>([]);
  const phase = useMemo(() => Math.random() * 10, []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime + phase;
    const flap = Math.sin(t * 0.8) > 0.85 ? Math.sin(t * 22) * 0.6 : 0;
    wings.current.forEach((w, i) => { if (w) w.rotation.z = (i ? -1 : 1) * (0.1 + Math.abs(flap)); });
    if (head.current) head.current.rotation.set(Math.max(0, Math.sin(t * 1.7)) * 0.3, Math.sin(t * 0.9) * 0.6, 0);
    if (body.current) body.current.position.y = Math.abs(Math.sin(t * 0.6)) > 0.97 ? 0.04 : 0;
    const blink = (t % 3.4) < 0.1 ? 0.15 : 1;
    eyes.current.forEach(e => { if (e) e.scale.y = blink; });
  });
  return <group ref={body}>
    {[-1, 1].map(s => <group key={s} position={[s * 0.04, 0, 0]}>
      <mesh position={[0, 0.05, 0]}><cylinderGeometry args={[0.007, 0.007, 0.1, 4]} /><meshStandardMaterial color="#f0a040" /></mesh>
      <mesh position={[0, 0.003, 0.02]} scale={[1, 0.3, 1.6]}><sphereGeometry args={[0.018, 6, 4]} /><meshStandardMaterial color="#f0a040" /></mesh>
    </group>)}
    <mesh position={[0, 0.17, 0]} rotation={[0.35, 0, 0]} scale={[0.85, 0.9, 1.25]}><sphereGeometry args={[0.1, 16, 12]} /><meshToonMaterial color="#ffffff" /></mesh>
    <mesh position={[0, 0.14, 0.05]} scale={[0.75, 0.8, 0.7]}><sphereGeometry args={[0.09, 12, 10]} /><meshToonMaterial color="#fdf6ec" /></mesh>
    {[-1, 1].map((s, i) => <group key={s} ref={el => { if (el) wings.current[i] = el; }} position={[s * 0.08, 0.19, -0.01]}>
      <mesh position={[s * 0.01, -0.03, -0.02]} rotation={[0.4, 0, 0]} scale={[0.3, 0.75, 1.3]}><sphereGeometry args={[0.07, 10, 8]} /><meshToonMaterial color="#eef1f4" /></mesh>
    </group>)}
    <mesh position={[0, 0.13, -0.14]} rotation={[-0.6, 0, 0]} scale={[0.9, 0.2, 1.4]}><sphereGeometry args={[0.06, 10, 6]} /><meshToonMaterial color="#e6ebef" /></mesh>
    <group ref={head} position={[0, 0.29, 0.06]}>
      <mesh><sphereGeometry args={[0.065, 14, 12]} /><meshToonMaterial color="#ffffff" /></mesh>
      <mesh position={[0, -0.005, 0.07]} rotation={[Math.PI / 2, 0, 0]}><coneGeometry args={[0.018, 0.05, 8]} /><meshStandardMaterial color="#f0a040" /></mesh>
      <Eyes refs={eyes} spacing={0.04} y={0.015} z={0.045} size={0.011} />
      {[-1, 1].map(s => <mesh key={s} position={[s * 0.048, -0.012, 0.035]} scale={[1, 0.7, 0.4]}><sphereGeometry args={[0.014, 6, 4]} /><meshBasicMaterial color="#ffc2cf" /></mesh>)}
    </group>
  </group>;
}

/** Little hen: round cream-white body, red comb and wattle, orange beak and legs, pecking at the ground now and then. */
export function ChickenModel() {
  const head = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const wings = useRef<THREE.Group[]>([]);
  const eyes = useRef<THREE.Group[]>([]);
  const phase = useMemo(() => Math.random() * 10, []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime + phase;
    // Peck: a quick bob of the head down to the ground every few seconds.
    const cyc = t % 4.2, peck = cyc < 0.6 ? Math.sin((cyc / 0.6) * Math.PI * 2) ** 2 : 0;
    if (head.current) { head.current.rotation.set(peck * 0.9, Math.sin(t * 1.3) * 0.35 * (1 - peck), 0); head.current.position.set(0, 0.3 - peck * 0.08, 0.1 + peck * 0.06); }
    if (body.current) body.current.rotation.x = peck * 0.25;
    const flap = (t % 6.5) < 0.5 ? Math.abs(Math.sin(t * 24)) * 0.7 : 0;
    wings.current.forEach((w, i) => { if (w) w.rotation.z = (i ? -1 : 1) * (0.05 + flap); });
    const blink = (t % 3.1) < 0.1 ? 0.15 : 1;
    eyes.current.forEach(e => { if (e) e.scale.y = blink; });
  });
  return <group>
    {[-1, 1].map(s => <group key={s} position={[s * 0.045, 0, 0.01]}>
      <mesh position={[0, 0.045, 0]}><cylinderGeometry args={[0.008, 0.008, 0.09, 5]} /><meshStandardMaterial color="#f29a2e" /></mesh>
      {[-0.4, 0, 0.4].map(a => <mesh key={a} position={[Math.sin(a) * 0.02, 0.004, Math.cos(a) * 0.02]} rotation={[0, a, 0]}><boxGeometry args={[0.007, 0.006, 0.04]} /><meshStandardMaterial color="#f29a2e" /></mesh>)}
    </group>)}
    <group ref={body}>
      <mesh position={[0, 0.18, 0]} scale={[0.95, 0.9, 1.15]}><sphereGeometry args={[0.11, 18, 14]} /><meshToonMaterial color="#fffaf0" /></mesh>
      <mesh position={[0, 0.15, 0.05]} scale={[0.8, 0.8, 0.7]}><sphereGeometry args={[0.095, 14, 10]} /><meshToonMaterial color="#fff3df" /></mesh>
      {/* Perky tail feathers */}
      {[-0.03, 0, 0.03].map((x, i) => <mesh key={x} position={[x, 0.27 - Math.abs(x), -0.12]} rotation={[-0.5, 0, x * 6]} scale={[0.5, 1.3, 0.5]}><sphereGeometry args={[0.04, 10, 8]} /><meshToonMaterial color={i === 1 ? '#fffaf0' : '#f6ead6'} /></mesh>)}
      {[-1, 1].map((s, i) => <group key={s} ref={el => { if (el) wings.current[i] = el; }} position={[s * 0.095, 0.2, -0.01]}>
        <mesh position={[s * 0.005, -0.03, 0]} rotation={[0.3, 0, 0]} scale={[0.3, 0.7, 1.2]}><sphereGeometry args={[0.075, 10, 8]} /><meshToonMaterial color="#f4ecdc" /></mesh>
      </group>)}
    </group>
    <group ref={head} position={[0, 0.3, 0.1]}>
      <mesh><sphereGeometry args={[0.06, 14, 12]} /><meshToonMaterial color="#fffaf0" /></mesh>
      {/* Comb: three red bumps; wattle under the beak */}
      {[-0.02, 0, 0.02].map((z, i) => <mesh key={z} position={[0, 0.06 + (i === 1 ? 0.01 : 0), z]}><sphereGeometry args={[0.018, 10, 8]} /><meshToonMaterial color="#e83a3a" /></mesh>)}
      <mesh position={[0, -0.035, 0.05]} scale={[0.7, 1.2, 0.6]}><sphereGeometry args={[0.014, 8, 6]} /><meshToonMaterial color="#e83a3a" /></mesh>
      <mesh position={[0, -0.005, 0.068]} rotation={[Math.PI / 2, 0, 0]}><coneGeometry args={[0.016, 0.035, 8]} /><meshStandardMaterial color="#f5a623" /></mesh>
      <Eyes refs={eyes} spacing={0.045} y={0.012} z={0.042} size={0.01} />
      {[-1, 1].map(s => <mesh key={s} position={[s * 0.045, -0.014, 0.03]} scale={[1, 0.7, 0.4]}><sphereGeometry args={[0.013, 6, 4]} /><meshBasicMaterial color="#ffb3c1" /></mesh>)}
    </group>
  </group>;
}
