import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Billboard } from '@react-three/drei';

/**
 * Lively faces and little comic effects for the chibi character:
 *  - HappyEyes / HappyMouth: "^ ^" smiles (happy), chewing "ω" with puffed cheeks (yummy), "> <" squeeze (joy)
 *  - HeadEmotes: floating hearts, music notes, sparkles or sauna steam above the head
 *  - OutfitPoof: a cartoon cloud burst with stars and "뿅!" when the outfit changes automatically
 */

export type FaceMood = 'happy' | 'yummy' | 'joy' | 'full';
export type EmoteKind = 'hearts' | 'notes' | 'sparkles' | 'steam';

const INK = '#2a1a12';

/** Soft radial puff (warm steam rising off the head) instead of a hard ball. */
let puffTex: THREE.Texture | null = null;
function softPuff() {
  if (puffTex) return puffTex;
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,255,255,1)'); grad.addColorStop(0.5, 'rgba(255,255,255,.5)'); grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad; g.fillRect(0, 0, 64, 64);
  puffTex = new THREE.CanvasTexture(c); return puffTex;
}

/** Arched "^ ^" eyes; joy squeezes them into "> <". */
/** One eye of the ">  <" joy face: two strokes that meet in a rounded point toward the nose. */
function JoyChevron({ side }: { side: number }) {
  const L = 0.036, T = 0.0095, ang = 0.6;
  const apex = -side * L * Math.cos(ang) / 2; // point faces the nose
  return <group>
    {[1, -1].map(k => {
      const dx = side * Math.cos(ang), dy = k * Math.sin(ang);
      return <group key={k}>
        <mesh position={[apex + dx * L / 2, dy * L / 2, 0]} rotation={[0, 0, Math.atan2(dy, dx)]}><boxGeometry args={[L, T, 0.003]} /><meshBasicMaterial color={INK} /></mesh>
        <mesh position={[apex + dx * L, dy * L, 0.0016]}><circleGeometry args={[T / 2, 10]} /><meshBasicMaterial color={INK} /></mesh>
      </group>;
    })}
    <mesh position={[apex, 0, 0.0016]}><circleGeometry args={[T / 2 * 1.05, 12]} /><meshBasicMaterial color={INK} /></mesh>
  </group>;
}

export function HappyEyes({ mood }: { mood: FaceMood }) {
  return <group>{[-1, 1].map(side => <group key={side} position={[side * 0.083, 0.008, 0.006]}>
    {mood === 'joy'
      ? <JoyChevron side={side} />
      : <mesh rotation={[0, 0, 0]}><torusGeometry args={[0.026, 0.0075, 6, 16, Math.PI]} /><meshBasicMaterial color={INK} /></mesh>}
    {mood !== 'joy' && <mesh position={[side * 0.028, 0.012, 0]} rotation={[0, 0, side * -0.7]}><boxGeometry args={[0.014, 0.006, 0.003]} /><meshBasicMaterial color={INK} /></mesh>}
  </group>)}</group>;
}

/**
 * Sauna flush: cheeks redden and spread the longer the sauna session runs (span = [start, end] ms),
 * with a little sweat drop on the temple once it gets properly hot.
 */
export function SaunaFlush({ span }: { span: [number, number] }) {
  const cheeks = useRef<THREE.Group>(null);
  const drop = useRef<THREE.Group>(null);
  const mats = useRef<THREE.MeshStandardMaterial[]>([]);
  const pale = useMemo(() => new THREE.Color('#ffb3c0'), []), hot = useMemo(() => new THREE.Color('#ff5468'), []);
  useFrame(({ clock }) => {
    const [a, b] = span; const k = Math.max(0.15, Math.min(1, (Date.now() - a) / Math.max(1, b - a)));
    if (cheeks.current) cheeks.current.scale.setScalar(0.9 + k * 0.6);
    mats.current.forEach(m => { if (!m) return; m.color.copy(pale).lerp(hot, k); m.emissive.copy(m.color); m.opacity = 0.45 + k * 0.4; });
    if (drop.current) { drop.current.visible = k > 0.5; const p = (clock.elapsedTime * 0.4) % 1; drop.current.position.y = 0.06 - p * 0.05; drop.current.scale.setScalar(1 - p * 0.3); }
  });
  return <group>
    {[-1, 1].map(s => <group key={s} position={[s * 0.112, -0.03, -0.004]}><group ref={s < 0 ? cheeks : undefined}>
      <mesh scale={[1.6, 0.85, 0.4]}><sphereGeometry args={[0.026, 12, 8]} /><meshStandardMaterial ref={el => { if (el) mats.current[s < 0 ? 0 : 1] = el; }} color="#ffb3c0" emissiveIntensity={0.3} transparent depthWrite={false} /></mesh>
    </group></group>)}
    {/* Pink across the nose bridge */}
    <mesh position={[0, -0.025, 0.004]} scale={[2.2, 0.5, 0.3]}><sphereGeometry args={[0.016, 10, 6]} /><meshBasicMaterial color="#ff8a9a" transparent opacity={0.35} depthWrite={false} /></mesh>
    <group ref={drop} position={[0.15, 0.06, -0.02]}>
      <mesh><sphereGeometry args={[0.011, 10, 8]} /><meshStandardMaterial color="#bfe8ff" transparent opacity={0.85} roughness={0.1} /></mesh>
      <mesh position={[0, 0.012, 0]}><coneGeometry args={[0.0095, 0.018, 10]} /><meshStandardMaterial color="#bfe8ff" transparent opacity={0.85} roughness={0.1} /></mesh>
    </group>
  </group>;
}

/** Big blush ovals (stronger than the default blush) for happy faces. */
export function BigBlush({ color = '#ff8fa8' }: { color?: string }) {
  return <group>{[-1, 1].map(s => <mesh key={s} position={[s * 0.115, -0.03, -0.004]} scale={[1.5, 0.8, 0.4]}><sphereGeometry args={[0.024, 12, 8]} /><meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.3} transparent opacity={0.75} /></mesh>)}</group>;
}

export function HappyMouth({ mood }: { mood: FaceMood }) {
  const chew = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (chew.current) { const k = Math.abs(Math.sin(clock.elapsedTime * 7)); chew.current.scale.set(1 + k * 0.15, 0.7 + k * 0.5, 1); }
  });
  if (mood === 'yummy') return <group position={[0, -0.066, 0.014]}>
    <group ref={chew}>{[-1, 1].map(s => <mesh key={s} position={[s * 0.011, 0, 0]} rotation={[0, 0, Math.PI]}><torusGeometry args={[0.011, 0.003, 6, 12, Math.PI]} /><meshBasicMaterial color="#5a2a22" /></mesh>)}</group>
    {/* Puffed, chewing cheek and a crumb */}
    <mesh position={[0.07, 0.01, -0.012]} scale={[1, 0.9, 0.6]}><sphereGeometry args={[0.03, 12, 10]} /><meshBasicMaterial color="#ffc2b8" /></mesh>
    <mesh position={[-0.03, -0.015, 0.002]}><sphereGeometry args={[0.005, 6, 5]} /><meshBasicMaterial color="#e9b26a" /></mesh>
  </group>;
  // Full tummy: a contented closed "ω" smile.
  if (mood === 'full') return <group position={[0, -0.062, 0.014]}>
    {[-1, 1].map(s => <mesh key={s} position={[s * 0.012, 0, 0]} rotation={[0, 0, Math.PI]}><torusGeometry args={[0.012, 0.0032, 6, 12, Math.PI]} /><meshBasicMaterial color="#5a2a22" /></mesh>)}
  </group>;
  // Open "D" smile; joy is wider with a tongue.
  const w = mood === 'joy' ? 1.35 : 1.1;
  return <group position={[0, -0.064, 0.014]}>
    <mesh rotation={[0, 0, Math.PI]} scale={[w, 0.95, 1]}><circleGeometry args={[0.026, 18, 0, Math.PI]} /><meshBasicMaterial color="#7a2a2a" side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, -0.014, 0.001]} scale={[w * 0.8, 0.5, 1]}><circleGeometry args={[0.014, 14]} /><meshBasicMaterial color="#ff8f9f" /></mesh>
    <mesh position={[0, -0.0025, 0.0015]} scale={[w, 1, 1]}><boxGeometry args={[0.04, 0.005, 0.001]} /><meshBasicMaterial color="#ffffff" /></mesh>
  </group>;
}

function HeartShape({ color }: { color: string }) {
  return <group>
    {[-1, 1].map(s => <mesh key={s} position={[s * 0.026, 0.012, 0]} scale={[1, 1, 0.5]}><sphereGeometry args={[0.032, 14, 10]} /><meshBasicMaterial color={color} /></mesh>)}
    <mesh position={[0, -0.022, 0]} rotation={[0, 0, Math.PI]} scale={[1, 1, 0.5]}><coneGeometry args={[0.055, 0.06, 4]} /><meshBasicMaterial color={color} /></mesh>
  </group>;
}

function NoteShape({ color }: { color: string }) {
  return <group>
    <mesh scale={[1.2, 0.9, 0.6]}><sphereGeometry args={[0.022, 12, 10]} /><meshBasicMaterial color={color} /></mesh>
    <mesh position={[0.022, 0.045, 0]}><boxGeometry args={[0.008, 0.09, 0.008]} /><meshBasicMaterial color={color} /></mesh>
    <mesh position={[0.038, 0.082, 0]} rotation={[0, 0, -0.6]}><boxGeometry args={[0.035, 0.012, 0.008]} /><meshBasicMaterial color={color} /></mesh>
  </group>;
}

function StarShape({ color }: { color: string }) {
  return <group>{[0, Math.PI / 2].map(r => <mesh key={r} rotation={[0, 0, r]} scale={[1, 0.22, 0.4]}><sphereGeometry args={[0.04, 10, 6]} /><meshBasicMaterial color={color} /></mesh>)}</group>;
}

/** Little symbols drifting up and fading above the head, on a loop. */
export function HeadEmotes({ kind }: { kind: EmoteKind }) {
  const items = useRef<THREE.Group[]>([]);
  const n = kind === 'steam' ? 5 : 3;
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    items.current.forEach((g, i) => {
      if (!g) return;
      const life = ((t * (kind === 'steam' ? 0.45 : 0.6) + i / n) % 1);
      const side = i % 2 ? 1 : -1;
      g.position.set(side * (0.18 + life * 0.08) + Math.sin(t * 2 + i) * 0.03, 0.22 + life * 0.38, 0);
      const pop = life < 0.15 ? life / 0.15 : 1;
      const s = (kind === 'steam' ? 0.6 + life * 1.4 : 1) * pop * (1 - Math.max(0, life - 0.75) * 4);
      g.scale.setScalar(Math.max(0.001, s));
      g.rotation.z = kind === 'sparkles' ? t * 2 + i : Math.sin(t * 3 + i) * 0.25;
    });
  });
  const colors = kind === 'hearts' ? ['#ff5c8a', '#ff8fb1', '#ff6f91'] : kind === 'notes' ? ['#7a8cff', '#ff8fb1', '#57c7b6'] : ['#ffd84a', '#ffffff', '#ffe98a'];
  return <group>{Array.from({ length: n }, (_, i) => <group key={i} ref={el => { if (el) items.current[i] = el; }}>
    {kind === 'hearts' && <HeartShape color={colors[i % 3]} />}
    {kind === 'notes' && <NoteShape color={colors[i % 3]} />}
    {kind === 'sparkles' && <StarShape color={colors[i % 3]} />}
    {kind === 'steam' && <sprite scale={0.16}><spriteMaterial map={softPuff()} color="#ffffff" transparent opacity={0.6} depthWrite={false} /></sprite>}
  </group>)}</group>;
}

/**
 * Costume change, "쪼로록" style: a ribbon of pastel sparkles spirals up from the feet to the head
 * with a soft light ring sweeping along, then a few little stars twinkle at the top.
 * Follows `targetRef`. Re-triggers whenever `trigger` changes.
 */
export function OutfitPoof({ targetRef, trigger }: { targetRef: React.RefObject<THREE.Object3D>; trigger: number }) {
  const root = useRef<THREE.Group>(null);
  const start = useRef(-1);
  const N = 28;
  const dots = useRef<THREE.Mesh[]>([]);
  const ring = useRef<THREE.Mesh>(null);
  const stars = useRef<THREE.Group[]>([]);
  const world = useMemo(() => new THREE.Vector3(), []);
  const colors = ['#ff9fc0', '#ffe27a', '#9fe6cf', '#c6b4ff'];
  useEffect(() => { if (trigger > 0) start.current = -2; }, [trigger]);
  useFrame(({ clock }) => {
    if (!root.current) return;
    if (start.current === -2) start.current = clock.elapsedTime;
    const k = start.current < 0 ? 2 : (clock.elapsedTime - start.current) / 1.1;
    root.current.visible = k < 1;
    if (k >= 1) return;
    if (targetRef.current) { targetRef.current.getWorldPosition(world); root.current.position.copy(world); }
    const head = Math.min(1, k / 0.7) * 2.1; // height of the leading sparkle
    const fade = k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3;
    dots.current.forEach((m, i) => {
      if (!m) return;
      const h = head - i * 0.07;
      const show = h > 0 && h < 2.15;
      m.visible = show;
      if (!show) return;
      const a = h * 7 + i * 0.05, r = 0.42 - h * 0.06;
      m.position.set(Math.cos(a) * r, h, Math.sin(a) * r);
      m.scale.setScalar(Math.max(0.001, (1 - i / N) * 1.2 * fade));
    });
    if (ring.current) {
      ring.current.position.y = Math.min(head, 2.0);
      ring.current.scale.setScalar(1 - head * 0.12);
      (ring.current.material as THREE.MeshBasicMaterial).opacity = 0.55 * fade * (k < 0.75 ? 1 : 0);
    }
    stars.current.forEach((g, i) => {
      if (!g) return;
      const t = Math.max(0, (k - 0.62) / 0.38);
      g.visible = t > 0;
      const a = i * 2.1;
      g.position.set(Math.cos(a) * (0.3 + t * 0.35), 1.95 + t * 0.35 + (i % 2) * 0.12, Math.sin(a) * (0.3 + t * 0.35));
      g.rotation.z = t * 5;
      g.scale.setScalar(Math.max(0.001, Math.sin(t * Math.PI) * 1.8));
    });
  });
  return <group ref={root} visible={false}>
    {Array.from({ length: N }, (_, i) => <mesh key={i} ref={el => { if (el) dots.current[i] = el; }}>
      <sphereGeometry args={[i % 3 === 0 ? 0.045 : 0.03, 10, 8]} /><meshBasicMaterial color={colors[i % 4]} />
    </mesh>)}
    <mesh ref={ring} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.45, 0.02, 8, 40]} /><meshBasicMaterial color="#fff6d6" transparent opacity={0.55} depthWrite={false} /></mesh>
    {[0, 1, 2].map(i => <group key={i} ref={el => { if (el) stars.current[i] = el; }}><StarShape color={['#ffd84a', '#ff8fb1', '#9fe6cf'][i]} /></group>)}
  </group>;
}
