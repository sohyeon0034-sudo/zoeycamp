import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import type { MyAlbum, Memory } from '../services/myMedia';

/** A texture from a user's photo (data URL); null while there is none. */
export function useCoverTexture(url?: string) {
  const tex = useMemo(() => {
    if (!url) return null;
    const t = new THREE.TextureLoader().load(url);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }, [url]);
  useEffect(() => () => { tex?.dispose(); }, [tex]);
  return tex;
}

/** A flat picture: the photo when there is one, otherwise a soft fallback colour. */
function Picture({ url, w, h, fallback = '#e9dcc6', z = 0 }: { url?: string; w: number; h: number; fallback?: string; z?: number }) {
  const tex = useCoverTexture(url);
  return <mesh position={[0, 0, z]}><planeGeometry args={[w, h]} />{tex ? <meshBasicMaterial map={tex} toneMapped={false} /> : <meshStandardMaterial color={fallback} />}</mesh>;
}

/** Vinyl record (black grooves, the cover as the centre label). Spins when `spin`. */
function Vinyl({ cover, spin = false, r = 0.16 }: { cover?: string; spin?: boolean; r?: number }) {
  const g = useRef<THREE.Group>(null);
  const tex = useCoverTexture(cover);
  useFrame((_, dt) => { if (spin && g.current) g.current.rotation.y -= dt * 3.5; });
  return <group ref={g}>
    <mesh><cylinderGeometry args={[r, r, 0.006, 40]} /><meshStandardMaterial color="#141414" roughness={0.35} metalness={0.2} /></mesh>
    {[0.62, 0.78, 0.9].map(k => <mesh key={k} position={[0, 0.0035, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[r * k, r * k + 0.003, 40]} /><meshBasicMaterial color="#2a2a2a" /></mesh>)}
    <mesh position={[0, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[r * 0.38, 28]} />{tex ? <meshBasicMaterial map={tex} toneMapped={false} /> : <meshStandardMaterial color="#e86f5b" />}</mesh>
    <mesh position={[r * 0.15, 0.0045, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.006, 8]} /><meshBasicMaterial color="#eee" /></mesh>
  </group>;
}

/** CD: a shiny pastel-iridescent disc with the cover printed on its face. */
function CDisc({ cover, spin = false, r = 0.12 }: { cover?: string; spin?: boolean; r?: number }) {
  const g = useRef<THREE.Group>(null);
  const tex = useCoverTexture(cover);
  useFrame((_, dt) => { if (spin && g.current) g.current.rotation.y -= dt * 5; });
  return <group ref={g}>
    <mesh><cylinderGeometry args={[r, r, 0.004, 40]} /><meshStandardMaterial color="#dfe8f0" metalness={0.85} roughness={0.15} /></mesh>
    <mesh position={[0, 0.0025, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[r * 0.3, r * 0.95, 40]} />{tex ? <meshBasicMaterial map={tex} toneMapped={false} /> : <meshStandardMaterial color="#f6d7e7" metalness={0.5} roughness={0.2} />}</mesh>
    <mesh position={[0, 0.003, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[r * 0.12, 20]} /><meshBasicMaterial color="#c9ced6" /></mesh>
  </group>;
}

/** Turntable on a little wooden plinth, the record's sleeve leaning beside it. */
export function Turntable({ cover, playing = false }: { cover?: string; playing?: boolean }) {
  const arm = useRef<THREE.Group>(null);
  useFrame(() => { if (arm.current) arm.current.rotation.y = THREE.MathUtils.lerp(arm.current.rotation.y, playing ? 0.42 : 0, 0.08); });
  return <group>
    <mesh position={[0, 0.04, 0]} castShadow><boxGeometry args={[0.46, 0.08, 0.38]} /><meshStandardMaterial color="#b98552" roughness={0.6} /></mesh>
    <mesh position={[0, 0.082, 0]}><boxGeometry args={[0.44, 0.004, 0.36]} /><meshStandardMaterial color="#2b2b2b" roughness={0.5} /></mesh>
    <mesh position={[-0.04, 0.09, 0]}><cylinderGeometry args={[0.165, 0.165, 0.012, 36]} /><meshStandardMaterial color="#9aa0a6" metalness={0.6} roughness={0.3} /></mesh>
    <group position={[-0.04, 0.1, 0]}><Vinyl cover={cover} spin={playing} /></group>
    <group ref={arm} position={[0.17, 0.1, -0.13]}>
      <mesh><cylinderGeometry args={[0.022, 0.026, 0.03, 14]} /><meshStandardMaterial color="#c9ced6" metalness={0.7} roughness={0.3} /></mesh>
      <mesh position={[-0.05, 0.02, 0.09]} rotation={[0, -0.5, Math.PI / 2]}><cylinderGeometry args={[0.005, 0.005, 0.22, 8]} /><meshStandardMaterial color="#d9dde2" metalness={0.8} roughness={0.25} /></mesh>
      <mesh position={[-0.1, 0.02, 0.19]}><boxGeometry args={[0.03, 0.012, 0.04]} /><meshStandardMaterial color="#222" /></mesh>
    </group>
    <mesh position={[0.18, 0.088, 0.14]}><cylinderGeometry args={[0.014, 0.014, 0.01, 12]} /><meshStandardMaterial color="#ff7a5c" /></mesh>
    {/* sleeve */}
    <group position={[0.36, 0.17, -0.02]} rotation={[0, -0.45, -0.1]}>
      <mesh><boxGeometry args={[0.012, 0.34, 0.34]} /><meshStandardMaterial color="#efe6d6" /></mesh>
      <group position={[0.007, 0, 0]} rotation={[0, Math.PI / 2, 0]}><Picture url={cover} w={0.33} h={0.33} fallback="#f3b9a7" /></group>
    </group>
  </group>;
}

/** Portable CD player (lid open, disc spinning) with the jewel case standing beside it. */
export function CDPlayer({ cover, playing = false }: { cover?: string; playing?: boolean }) {
  return <group>
    <mesh position={[0, 0.025, 0]} castShadow><cylinderGeometry args={[0.15, 0.15, 0.05, 36]} /><meshStandardMaterial color="#eef1f4" roughness={0.3} metalness={0.2} /></mesh>
    <group position={[0, 0.052, 0]}><CDisc cover={cover} spin={playing} /></group>
    <group position={[0, 0.05, -0.15]} rotation={[-1.2, 0, 0]}><mesh position={[0, 0, 0.15]}><cylinderGeometry args={[0.15, 0.15, 0.012, 36]} /><meshStandardMaterial color="#cfe4f2" transparent opacity={0.55} /></mesh></group>
    <mesh position={[0.1, 0.052, 0.1]}><boxGeometry args={[0.05, 0.006, 0.02]} /><meshStandardMaterial color="#7fb8e0" /></mesh>
    {/* headphones lying by it */}
    <group position={[-0.2, 0.02, 0.1]} rotation={[-Math.PI / 2, 0, 0.6]}>
      <mesh><torusGeometry args={[0.07, 0.008, 6, 20, Math.PI]} /><meshStandardMaterial color="#f2c7d4" /></mesh>
      {[-1, 1].map(s => <mesh key={s} position={[s * 0.07, 0, 0]}><cylinderGeometry args={[0.03, 0.03, 0.02, 16]} /><meshStandardMaterial color="#f7dbe4" /></mesh>)}
    </group>
    <JewelCase cover={cover} position={[0.25, 0.1, -0.02]} rotation={[0, -0.5, 0]} />
  </group>;
}

/** CD jewel case standing up, the cover behind clear plastic. */
function JewelCase({ cover, position, rotation }: { cover?: string; position: [number, number, number]; rotation?: [number, number, number] }) {
  return <group position={position} rotation={rotation}>
    <group rotation={[-0.15, 0, 0]}>
      <mesh><boxGeometry args={[0.2, 0.18, 0.016]} /><meshStandardMaterial color="#20242b" /></mesh>
      <group position={[0.005, 0, 0.009]}><Picture url={cover} w={0.175} h={0.175} fallback="#b9d8ec" /></group>
      <mesh position={[0, 0, 0.011]}><planeGeometry args={[0.2, 0.18]} /><meshStandardMaterial color="#ffffff" transparent opacity={0.12} roughness={0.05} /></mesh>
    </group>
  </group>;
}

/**
 * 조개팟: an original pocket MP3 player — rounded pastel body, little screen, a touch ring with a pearl button
 * and a shell mark (no real brand's name or logo).
 */
export function ShellPod({ color = '#f6efe6', cover }: { color?: string; cover?: string }) {
  return <group>
    <mesh castShadow><boxGeometry args={[0.1, 0.16, 0.014]} /><meshStandardMaterial color={color} roughness={0.3} /></mesh>
    <group position={[0, 0.038, 0.0075]}><Picture url={cover} w={0.078} h={0.058} fallback="#c8e6e0" /></group>
    <mesh position={[0, -0.035, 0.0075]}><circleGeometry args={[0.032, 28]} /><meshStandardMaterial color="#e3d8ca" /></mesh>
    <mesh position={[0, -0.035, 0.008]}><circleGeometry args={[0.012, 20]} /><meshStandardMaterial color="#fffaf2" /></mesh>
    {/* earbud cable */}
    <mesh position={[0.03, 0.09, 0]} rotation={[0, 0, 0.3]}><cylinderGeometry args={[0.002, 0.002, 0.05, 6]} /><meshStandardMaterial color="#ffffff" /></mesh>
  </group>;
}

/** Music desk: a low wooden desk with a turntable, a CD stack, a 조개팟 and a speaker, wearing my own covers. */
export function MusicDesk({ albums = [], podCover }: { albums?: MyAlbum[]; podCover?: string }) {
  const lp = albums.filter(a => a.kind === 'LP'), cd = albums.filter(a => a.kind === 'CD');
  const wood = <meshStandardMaterial color="#c69466" roughness={0.65} />;
  return <group>
    {/* desk */}
    <mesh position={[0, 0.72, 0]} castShadow receiveShadow><boxGeometry args={[1.5, 0.05, 0.62]} />{wood}</mesh>
    {[[-0.7, -0.27], [0.7, -0.27], [-0.7, 0.27], [0.7, 0.27]].map(([x, z]) => <mesh key={`${x}${z}`} position={[x, 0.36, z]} castShadow><boxGeometry args={[0.05, 0.72, 0.05]} />{wood}</mesh>)}
    <mesh position={[0, 0.28, 0]}><boxGeometry args={[1.38, 0.03, 0.5]} />{wood}</mesh>
    {/* record crate under the desk, sleeves showing my LP covers */}
    <group position={[-0.35, 0.3, 0]}>
      <mesh position={[0, 0.12, 0]}><boxGeometry args={[0.44, 0.2, 0.4]} /><meshStandardMaterial color="#e8d5b5" transparent opacity={0.0} /></mesh>
      {[0, 1, 2].map(i => <group key={i} position={[-0.14 + i * 0.12, 0.17, 0]} rotation={[0, Math.PI / 2, -0.12]}>
        <mesh><boxGeometry args={[0.32, 0.32, 0.01]} /><meshStandardMaterial color="#efe6d6" /></mesh>
        <group position={[0, 0, 0.006]}><Picture url={lp[i + 1]?.cover ?? lp[i]?.cover} w={0.3} h={0.3} fallback={['#f3b9a7', '#a8cfc6', '#f2d48a'][i]} /></group>
      </group>)}
    </group>
    {/* on top */}
    <group position={[-0.38, 0.745, 0.02]}><Turntable cover={lp[0]?.cover} /></group>
    <group position={[0.2, 0.745, 0.08]}>
      {[0, 1, 2].map(i => <group key={i} position={[0, 0.009 + i * 0.018, 0]} rotation={[-Math.PI / 2, 0, 0.08 * (i - 1)]}>
        <mesh><boxGeometry args={[0.2, 0.18, 0.016]} /><meshStandardMaterial color="#20242b" /></mesh>
        {i === 2 && <group position={[0, 0, 0.009]}><Picture url={cd[0]?.cover} w={0.175} h={0.175} fallback="#b9d8ec" /></group>}
      </group>)}
    </group>
    <JewelCase cover={cd[1]?.cover ?? cd[0]?.cover} position={[0.22, 0.84, -0.18]} rotation={[0, 0, 0]} />
    <group position={[0.48, 0.752, 0.12]} rotation={[-Math.PI / 2 + 0.05, 0, 0.4]}><ShellPod cover={podCover} /></group>
    {/* speaker */}
    <group position={[0.6, 0.745, -0.15]}>
      <mesh position={[0, 0.14, 0]} castShadow><boxGeometry args={[0.2, 0.28, 0.18]} /><meshStandardMaterial color="#efe3cf" roughness={0.6} /></mesh>
      {[0.19, 0.08].map((y, i) => <mesh key={y} position={[0, y, 0.091]}><circleGeometry args={[i ? 0.06 : 0.035, 24]} /><meshStandardMaterial color="#8a7a66" /></mesh>)}
    </group>
    {/* little plant */}
    <group position={[0.02, 0.745, -0.2]}>
      <mesh position={[0, 0.05, 0]}><cylinderGeometry args={[0.05, 0.04, 0.1, 14]} /><meshStandardMaterial color="#f2efe9" /></mesh>
      {[0, 1, 2, 3].map(i => <mesh key={i} position={[Math.cos(i * 1.6) * 0.03, 0.14, Math.sin(i * 1.6) * 0.03]} rotation={[Math.cos(i * 1.6) * 0.5, 0, Math.sin(i * 1.6) * 0.5]} scale={[0.6, 1.2, 0.3]}><sphereGeometry args={[0.04, 8, 6]} /><meshStandardMaterial color="#7aa66a" /></mesh>)}
    </group>
  </group>;
}

const TAPE = ['#ffd6a5', '#cdeac0', '#bde0fe', '#ffc8dd', '#fff1a8'];
const NOTE = ['#fff4b8', '#ffd9e6', '#d8f3ea', '#e4ddff'];

/** Memory board: a cork board on an easel stand with my photos as polaroids and coloured memo slips. */
export function MemoryBoard({ memories = [] }: { memories?: Memory[] }) {
  const shown = memories.slice(-8);
  // Spread up to 8 polaroids over a 1.3 × 0.9 board with a gentle tilt each.
  const slots: [number, number, number][] = shown.length <= 4
    ? [[-0.36, 0.14, -0.07], [0.34, 0.12, 0.06], [-0.3, -0.2, 0.05], [0.32, -0.22, -0.06]]
    : [[-0.48, 0.2, -0.08], [-0.05, 0.23, 0.06], [0.45, 0.2, -0.05], [-0.46, -0.2, 0.07], [0.02, -0.2, -0.06], [0.48, -0.22, 0.08], [-0.24, 0.0, 0.1], [0.25, -0.01, -0.1]];
  return <group>
    {/* easel legs */}
    {[-0.55, 0.55].map(x => <mesh key={x} position={[x, 0.75, -0.08]} rotation={[0.12, 0, 0]} castShadow><boxGeometry args={[0.06, 1.5, 0.05]} /><meshStandardMaterial color="#b98552" /></mesh>)}
    <mesh position={[0, 0.7, -0.35]} rotation={[-0.35, 0, 0]}><boxGeometry args={[0.05, 1.4, 0.05]} /><meshStandardMaterial color="#b98552" /></mesh>
    <group position={[0, 1.15, 0]} rotation={[-0.12, 0, 0]}>
      <mesh castShadow><boxGeometry args={[1.5, 1.05, 0.06]} /><meshStandardMaterial color="#c99a6b" /></mesh>
      <mesh position={[0, 0, 0.031]}><planeGeometry args={[1.38, 0.93]} /><meshStandardMaterial color="#d6ad7c" roughness={0.95} /></mesh>
      {/* string lights along the top */}
      {Array.from({ length: 9 }, (_, i) => <mesh key={i} position={[-0.64 + i * 0.16, 0.47 - Math.sin((i / 8) * Math.PI) * 0.05, 0.05]}><sphereGeometry args={[0.018, 8, 6]} /><meshBasicMaterial color="#fff1b8" /></mesh>)}
      {shown.length === 0 && <group position={[0, 0, 0.04]}>
        <mesh rotation={[0, 0, 0.05]}><planeGeometry args={[0.36, 0.26]} /><meshStandardMaterial color={NOTE[0]} /></mesh>
      </group>}
      {shown.map((m, i) => {
        const [x, y, rz] = slots[i];
        return <group key={m.id} position={[x, y, 0.04 + i * 0.002]} rotation={[0, 0, rz]} scale={shown.length <= 4 ? 1.55 : 1.2}>
          {m.photo ? <>
            <mesh><planeGeometry args={[0.3, 0.35]} /><meshStandardMaterial color="#ffffff" /></mesh>
            <group position={[0, 0.03, 0.001]}><Picture url={m.photo} w={0.26} h={0.26} /></group>
          </> : <mesh><planeGeometry args={[0.28, 0.24]} /><meshStandardMaterial color={NOTE[i % NOTE.length]} /></mesh>}
          <mesh position={[0, m.photo ? 0.17 : 0.11, 0.003]} rotation={[0, 0, -rz * 0.6]}><planeGeometry args={[0.12, 0.035]} /><meshStandardMaterial color={TAPE[i % TAPE.length]} transparent opacity={0.85} /></mesh>
          {/* a few pen lines standing in for the handwritten memo */}
          {[0, 1].map(l => <mesh key={l} position={[-0.02 + l * 0.01, (m.photo ? -0.135 : 0.02) - l * 0.025, 0.002]}><planeGeometry args={[0.16 - l * 0.06, 0.006]} /><meshBasicMaterial color="#8a7766" /></mesh>)}
        </group>;
      })}
    </group>
  </group>;
}

const SPINES = ['#e8a798', '#9cc5bd', '#f0cf7e', '#b7a6d9', '#a9c6e8', '#e9b3c9'];

/**
 * Display bookshelf: a warm wooden case with three ledges where my books stand face-out (their covers showing),
 * a few spines tucked at the ends, a trailing plant and a little lamp on top.
 */
export function CoverBookshelf({ books = [] }: { books?: import('../services/myMedia').MyBook[] }) {
  const wood = <meshStandardMaterial color="#d2a678" roughness={0.6} />;
  const shown = books.slice(-9);
  const W = 1.3, H = 1.65, D = 0.34;
  return <group>
    {/* case */}
    <mesh position={[0, H / 2, -D / 2 + 0.01]} castShadow><boxGeometry args={[W, H, 0.02]} /><meshStandardMaterial color="#f3e6d3" /></mesh>
    {[-1, 1].map(s => <mesh key={s} position={[s * (W / 2 - 0.02), H / 2, 0]} castShadow><boxGeometry args={[0.04, H, D]} />{wood}</mesh>)}
    <mesh position={[0, H, 0]} castShadow><boxGeometry args={[W + 0.04, 0.04, D + 0.02]} />{wood}</mesh>
    {[0.04, 0.58, 1.12].map((y, row) => <group key={y}>
      <mesh position={[0, y, 0]} receiveShadow><boxGeometry args={[W - 0.04, 0.035, D]} />{wood}</mesh>
      {/* front lip that keeps face-out books from sliding */}
      <mesh position={[0, y + 0.04, D / 2 - 0.02]}><boxGeometry args={[W - 0.04, 0.05, 0.015]} />{wood}</mesh>
      {[0, 1, 2].map(col => {
        const b = shown[row * 3 + col];
        const x = -0.38 + col * 0.38;
        if (!b) return col === 2 ? <group key={col} position={[x + 0.06, y + 0.02, 0]}>{[0, 1, 2, 3].map(k => <mesh key={k} position={[k * 0.045 - 0.07, 0.17 - (k % 2) * 0.02, 0]}><boxGeometry args={[0.04, 0.34 - (k % 2) * 0.04, 0.24]} /><meshStandardMaterial color={SPINES[(row + k) % SPINES.length]} /></mesh>)}</group> : null;
        return <group key={col} position={[x, y + 0.02, 0.03]} rotation={[-0.16, 0, 0]}>
          <mesh position={[0, 0.215, -0.012]}><boxGeometry args={[0.3, 0.42, 0.025]} /><meshStandardMaterial color={SPINES[(row * 3 + col) % SPINES.length]} /></mesh>
          <group position={[0, 0.215, 0.002]}><Picture url={b.cover} w={0.29} h={0.41} fallback={SPINES[(row * 3 + col) % SPINES.length]} /></group>
        </group>;
      })}
    </group>)}
    {/* trailing plant and lamp on top */}
    <group position={[-0.42, H + 0.02, 0]}>
      <mesh position={[0, 0.07, 0]}><cylinderGeometry args={[0.08, 0.065, 0.14, 16]} /><meshStandardMaterial color="#f4f1ea" /></mesh>
      {Array.from({ length: 7 }, (_, i) => <mesh key={i} position={[Math.cos(i) * 0.07, 0.15 - (i % 3) * 0.09, 0.05 + Math.sin(i) * 0.05]} scale={[1, 0.6, 0.6]}><sphereGeometry args={[0.04, 8, 6]} /><meshStandardMaterial color={i % 2 ? '#7fae6e' : '#6a9a5c'} /></mesh>)}
    </group>
    <group position={[0.4, H + 0.02, 0]}>
      <mesh position={[0, 0.12, 0]}><cylinderGeometry args={[0.012, 0.03, 0.24, 10]} /><meshStandardMaterial color="#c9a46a" metalness={0.4} roughness={0.4} /></mesh>
      <mesh position={[0, 0.28, 0]}><coneGeometry args={[0.1, 0.12, 20, 1, true]} /><meshStandardMaterial color="#fff4dc" side={2} emissive="#ffe3a8" emissiveIntensity={0.35} /></mesh>
    </group>
  </group>;
}
