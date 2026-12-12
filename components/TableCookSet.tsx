import { ICEBOX_DRINKS } from '../services/iceboxDrinks';
import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import { CutePot } from './CuteCookware';
import { CookerId, COOKERS, findBroth, findFilling, findIngredient, KimbapState, KIMBAP_ROLL_MS, IngredientShape, mixSauce, pieceState, TableCookSession, TablePiece } from '../services/tableCook';

/**
 * Table cooking on a picnic table: a little portable gas stove in the middle with a hot pot, a round
 * grill or an upturned cauldron lid on it, the cooking pieces, a sauce bowl, plates, chopsticks and
 * a couple of side dishes. Pieces change colour as they cook, sizzle when they need flipping, flip
 * with a little hop, sparkle when ready and go dark when burnt. Tapping a piece acts on it.
 */

const BURNT = new THREE.Color('#3b2a20');

/** Seeded random so every piece of the same cut looks the same between renders. */
const rng = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
let GRAIN: THREE.CanvasTexture | null = null;
/** Pale greyscale meat grain (multiplied by the cooking colour): soft mottling plus fine muscle fibres. */
function grainTexture() {
  if (GRAIN) return GRAIN;
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d')!; const r = rng(7);
  g.fillStyle = '#f2f2f2'; g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 260; i++) { const v = 200 + Math.floor(r() * 55); g.fillStyle = `rgba(${v},${v},${v},0.35)`; g.beginPath(); g.ellipse(r() * 128, r() * 128, 2 + r() * 6, 1 + r() * 3, 0.2, 0, Math.PI * 2); g.fill(); }
  g.lineWidth = 0.6;
  for (let i = 0; i < 70; i++) { const y = r() * 128, v = 185 + Math.floor(r() * 40); g.strokeStyle = `rgba(${v},${v},${v},0.5)`; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(40, y + (r() - 0.5) * 8, 90, y + (r() - 0.5) * 8, 128, y + (r() - 0.5) * 6); g.stroke(); }
  GRAIN = new THREE.CanvasTexture(c); GRAIN.colorSpace = THREE.SRGBColorSpace; return GRAIN;
}
const MARBLE = new Map<number, THREE.CanvasTexture>();
/** Alpha map of fine, feathery intramuscular fat (white = fat). More marble = denser, finer web. */
function marbleTexture(level: number) {
  const key = Math.round(level * 10);
  const hit = MARBLE.get(key); if (hit) return hit;
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d')!; const r = rng(31 + key);
  g.fillStyle = '#000'; g.fillRect(0, 0, 128, 128);
  g.strokeStyle = '#fff'; g.shadowColor = '#fff'; g.lineCap = 'round';
  const n = Math.round(6 + level * 34);
  for (let i = 0; i < n; i++) {
    // A wandering vein that branches into finer threads.
    let x = r() * 128, y = r() * 128, a = r() * Math.PI * 2;
    const steps = 6 + Math.floor(r() * 10);
    g.lineWidth = 0.5 + r() * (0.6 + level * 1.4); g.shadowBlur = 1.5; g.globalAlpha = 0.55 + r() * 0.4;
    g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < steps; k++) { a += (r() - 0.5) * 1.3; x += Math.cos(a) * 5; y += Math.sin(a) * 5; g.lineTo(x, y); if (r() < 0.25) { g.moveTo(x + (r() - 0.5) * 6, y + (r() - 0.5) * 6); } }
    g.stroke();
  }
  // Fine speckle for very marbled cuts.
  g.shadowBlur = 0; g.globalAlpha = 0.5;
  for (let i = 0; i < level * 140; i++) { g.fillStyle = '#fff'; g.fillRect(r() * 128, r() * 128, 0.8, 0.8); }
  const t = new THREE.CanvasTexture(c); MARBLE.set(key, t); return t;
}
const NAVY = '#2f2f52';

/** Slot positions on the cooker surface (local x/z), centre first then rings. */
function slotPositions(cooker: CookerId) {
  const n = COOKERS.find(c => c.id === cooker)?.slots ?? 6;
  const R = cooker === 'hotpot' ? 0.15 : cooker === 'grill' ? 0.17 : 0.19;
  const out: Array<[number, number]> = [[0, 0]];
  for (let i = 0; i < n - 1; i++) { const a = (i / (n - 1)) * Math.PI * 2 + 0.3; out.push([Math.cos(a) * R, Math.sin(a) * R]); }
  return out;
}

/** One ingredient, modelled chunky and glossy; `mat` is the main material whose colour animates. */
/** Dark grill stripes that fade in as the piece sears (only shown on the grill / lid). */
function SearMarks({ w, d, y, sear, n = 3 }: { w: number; d: number; y: number; sear: THREE.Material; n?: number }) {
  return <group>{Array.from({ length: n }, (_, i) => <mesh key={i} material={sear} position={[(i - (n - 1) / 2) * (w / n), y, 0]} rotation={[-Math.PI / 2, 0, 0.35]}><planeGeometry args={[w * 0.08, d * 1.05]} /></mesh>)}</group>;
}

function PieceShape({ shape, mat, fat, sear, veins, cut }: { shape: IngredientShape; mat: THREE.Material; fat: THREE.Material; sear: THREE.Material; veins?: THREE.Material; cut?: { w: number; d: number; h: number; marble: number } }) {
  switch (shape) {
    case 'belly': { const L = 0.13, H = 0.011;
      // 삼겹살 as it lies on the grill: the sliced side faces up, so lean meat and fat show as lengthwise stripes
      // (fat edge, meat, thin fat seam, meat, fat), slightly uneven and wavy like a real slice.
      const bands: Array<[THREE.Material, number]> = [[fat, 0.008], [mat, 0.011], [fat, 0.004], [mat, 0.013], [fat, 0.006], [mat, 0.006], [fat, 0.005]];
      const D = bands.reduce((n, [, w]) => n + w, 0);
      let z = -D / 2;
      return <group>
        {bands.map(([m, w], i) => { const cz = z + w / 2; z += w; return <group key={i} position={[0, H / 2, cz]}>
          <RoundedBox args={[L - (i % 2) * 0.003, H - (m === fat ? 0.0012 : 0), w + 0.0006]} radius={Math.min(0.002, w * 0.3)} smoothness={2} material={m} />
        </group>; })}
      </group>; }
    case 'slab': { const c = cut ?? { w: 0.11, d: 0.075, h: 0.02, marble: 0.5 }; return <group>
      <RoundedBox args={[c.w, c.h, c.d]} radius={Math.min(0.008, c.h * 0.45)} smoothness={3} position={[0, c.h / 2, 0]} material={mat} />
      {/* Fine marbling: a feathery fat web on the cut faces (alpha-mapped, not blobs) */}
      {veins && c.marble > 0.05 && [1, -1].map(side => <mesh key={side} material={veins} position={[0, side > 0 ? c.h + 0.0004 : -0.0004, 0]} rotation={[side * -Math.PI / 2, 0, 0]}><planeGeometry args={[c.w * 0.92, c.d * 0.9]} /></mesh>)}
      {/* A thin fat cap along one edge */}
      {c.marble > 0.3 && <RoundedBox args={[c.w * 0.96, c.h * 0.9, Math.min(0.01, c.d * 0.12)]} radius={0.003} smoothness={2} position={[0, c.h / 2, c.d / 2 - 0.004]} material={fat} />}
      <SearMarks w={c.w * 0.9} d={c.d} y={c.h + 0.001} sear={sear} />
    </group>; }
    case 'tongue': return <group>
      <mesh position={[0, 0.006, 0]} material={mat} scale={[1, 1, 0.85]}><cylinderGeometry args={[0.045, 0.045, 0.012, 24]} /></mesh>
      <mesh position={[0, 0.0122, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 0.85, 1]} material={fat}><ringGeometry args={[0.038, 0.045, 24]} /></mesh>
      <SearMarks w={0.07} d={0.07} y={0.0125} sear={sear} />
    </group>;
    case 'cube': return <group>
      <RoundedBox args={[0.042, 0.04, 0.042]} radius={0.006} smoothness={3} position={[0, 0.02, 0]} material={mat} />
      {veins && <mesh material={veins} position={[0, 0.0405, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.038, 0.038]} /></mesh>}
      <SearMarks w={0.04} d={0.04} y={0.041} sear={sear} n={2} />
    </group>;
    case 'pumpkin': return <group rotation={[0, 0, 0]}>
      <mesh material={mat} position={[0, 0.007, 0]}><cylinderGeometry args={[0.045, 0.045, 0.014, 20, 1, false, 0, Math.PI]} /></mesh>
      <mesh position={[0, 0.007, 0]} rotation={[0, 0, 0]}><cylinderGeometry args={[0.047, 0.047, 0.012, 20, 1, true, 0, Math.PI]} /><meshStandardMaterial color="#2f5a2a" side={THREE.DoubleSide} /></mesh>
      <SearMarks w={0.06} d={0.04} y={0.0145} sear={sear} n={2} />
    </group>;
    case 'eringi': return <group>
      <mesh material={mat} position={[0, 0.006, 0]} scale={[1, 1, 2.1]}><cylinderGeometry args={[0.022, 0.022, 0.012, 16]} /></mesh>
      <mesh material={mat} position={[0, 0.006, -0.048]} scale={[1.5, 1, 0.8]}><cylinderGeometry args={[0.022, 0.022, 0.012, 16]} /></mesh>
      <SearMarks w={0.04} d={0.09} y={0.0125} sear={sear} n={2} />
    </group>;
    case 'shrimp': return <group rotation={[Math.PI / 2, 0, 0]}>
      <mesh material={mat}><torusGeometry args={[0.035, 0.016, 10, 18, Math.PI * 1.3]} /></mesh>
      <mesh position={[0.035, 0, 0]} rotation={[0, 0, 0.6]} scale={[0.6, 1, 0.3]} material={mat}><coneGeometry args={[0.02, 0.04, 8]} /></mesh>
    </group>;
    case 'sausage': return <group position={[0, 0.018, 0]}>
      <mesh material={mat} rotation={[0, 0, Math.PI / 2]}><capsuleGeometry args={[0.018, 0.07, 8, 14]} /></mesh>
      {[-0.025, 0, 0.025].map(x => <mesh key={x} material={fat} position={[x, 0.017, 0]} rotation={[-Math.PI / 2, 0, 0.6]}><planeGeometry args={[0.004, 0.022]} /></mesh>)}
      <SearMarks w={0.07} d={0.03} y={0.0182} sear={sear} />
    </group>;
    case 'dumpling': return <group>
      <mesh material={mat} scale={[1, 0.6, 0.7]}><sphereGeometry args={[0.045, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      <mesh material={mat} position={[0, 0.026, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.3]}><torusGeometry args={[0.035, 0.008, 6, 14, Math.PI]} /></mesh>
    </group>;
    case 'shiitake': return <group>
      <mesh position={[0, -0.004, 0]} material={fat}><cylinderGeometry args={[0.038, 0.038, 0.006, 16]} /></mesh>
      <mesh material={mat} scale={[1, 0.55, 1]}><sphereGeometry args={[0.04, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      {[0, Math.PI / 2].map(r => <mesh key={r} position={[0, 0.023, 0]} rotation={[0, r + 0.4, 0]}><boxGeometry args={[0.045, 0.004, 0.009]} /><meshStandardMaterial color="#fff6e8" /></mesh>)}
    </group>;
    case 'enoki': return <group>{[-0.012, 0, 0.012].map((x, i) => <group key={i} position={[x, 0, (i - 1) * 0.006]} rotation={[Math.PI / 2, 0, (i - 1) * 0.2]}>
      <mesh material={mat}><cylinderGeometry args={[0.004, 0.004, 0.09, 6]} /></mesh>
      <mesh material={mat} position={[0, 0.046, 0]}><sphereGeometry args={[0.008, 8, 6]} /></mesh>
    </group>)}</group>;
    case 'cabbage': return <group rotation={[0, 0.3, 0]}>
      {/* Napa cabbage leaves: a thick creamy-white rib that fans into a frilly yellow-green top, two leaves overlapping */}
      {[[0, 0, 0], [0.018, 0.006, 0.35]].map(([dx, dy, r], k) => <group key={k} position={[dx, 0.004 + dy, 0]} rotation={[0, r, 0]}>
        <mesh material={fat} position={[0, 0, -0.012]} scale={[1, 0.28, 1]}><capsuleGeometry args={[0.014, 0.055, 6, 10]} /></mesh>
        <mesh material={fat} position={[0, 0, -0.012]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.3]}><capsuleGeometry args={[0.014, 0.05, 6, 10]} /></mesh>
        {[[-0.018, 0.02], [0.018, 0.022], [0, 0.04], [-0.014, 0.046], [0.016, 0.048], [0, 0.058]].map(([x, z], i) => <mesh key={i} material={mat} position={[x, 0.002 + i * 0.0006, z]} rotation={[0, i, 0]} scale={[1, 0.14, 1]}><sphereGeometry args={[0.02, 10, 6]} /></mesh>)}
        {[-0.01, 0.01].map(x => <mesh key={x} material={fat} position={[x, 0.006, 0.034]} rotation={[Math.PI / 2, 0, x * 25]}><cylinderGeometry args={[0.0015, 0.0015, 0.03, 4]} /></mesh>)}
      </group>)}
    </group>;
    case 'bokchoy': return <group>
      {/* Halved bok choy: pale spoon-shaped stems gathered at the base, dark glossy round leaves at the tips */}
      <mesh position={[0, 0.008, -0.04]} scale={[1, 0.6, 0.8]}><sphereGeometry args={[0.016, 10, 8]} /><meshStandardMaterial color="#cfe7a0" roughness={0.4} /></mesh>
      {[-0.35, -0.12, 0.12, 0.35].map((a, i) => <group key={i} position={[0, 0.006 + (i % 2) * 0.003, -0.04]} rotation={[0, a, 0]}>
        <mesh position={[0, 0, 0.03]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.45]}><capsuleGeometry args={[0.009, 0.04, 6, 8]} /><meshStandardMaterial color="#d8edb0" roughness={0.35} /></mesh>
        <mesh material={mat} position={[0, 0.003, 0.068]} scale={[1, 0.22, 1.25]}><sphereGeometry args={[0.019, 12, 8]} /></mesh>
        <mesh position={[0, 0.0075, 0.064]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.0015, 0.0015, 0.03, 4]} /><meshStandardMaterial color="#cfe7a0" /></mesh>
      </group>)}
    </group>;
    case 'corn': return <group>
      <mesh material={mat}><cylinderGeometry args={[0.032, 0.032, 0.028, 14]} /></mesh>
      <mesh position={[0, 0.0145, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.014, 12]} /><meshStandardMaterial color="#fff1b8" /></mesh>
    </group>;
    case 'onion': return <group rotation={[-Math.PI / 2, 0, 0]}>
      <mesh material={mat}><torusGeometry args={[0.032, 0.008, 8, 18]} /></mesh>
      <mesh material={mat}><torusGeometry args={[0.018, 0.007, 8, 16]} /></mesh>
    </group>;
    case 'scallion': return <mesh material={mat} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.011, 0.011, 0.08, 10]} /></mesh>;
    case 'pepper': return <mesh material={mat} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.8]}><capsuleGeometry args={[0.012, 0.055, 6, 10]} /></mesh>;
    case 'kimchi': return <group>
      {/* Napa kimchi: flat cabbage pieces (a pale pinkish rib with a wavy red leaf), chili flakes, a scallion ring */}
      {[[0, 0, 0.3], [0.024, 0.003, -1.1], [-0.02, 0.006, 2.0]].map(([x, y, r], k) => <group key={k} position={[x, 0.002 + y, (k - 1) * 0.012]} rotation={[0, r, 0]}>
        <mesh position={[0, 0.0008, -0.004]}><boxGeometry args={[0.016, 0.0028, 0.042]} /><meshStandardMaterial color="#f2b49a" roughness={0.35} /></mesh>
        {[[-0.013, 0.008, 0.016], [0.013, 0.01, 0.015], [-0.01, 0.024, 0.014], [0.011, 0.025, 0.013], [0, 0.034, 0.014]].map(([lx, lz, lr], i) => <mesh key={i} material={mat} position={[lx, 0.001 + i * 0.0004, lz - 0.01]} rotation={[0, i * 0.9, 0]}><cylinderGeometry args={[lr, lr, 0.0016, 7]} /></mesh>)}
        {Array.from({ length: 7 }, (_, i) => <mesh key={`f${i}`} position={[Math.cos(i * 2.2) * 0.013, 0.0045, 0.008 + Math.sin(i * 2.2) * 0.016]}><boxGeometry args={[0.0028, 0.0012, 0.0022]} /><meshStandardMaterial color="#9e1409" /></mesh>)}
      </group>)}
      <mesh position={[0.008, 0.008, 0.016]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.0045, 0.0016, 5, 10]} /><meshStandardMaterial color="#6fbf4a" /></mesh>
    </group>;
    case 'garlic': return <mesh material={mat} scale={[1, 1.2, 1]}><sphereGeometry args={[0.017, 10, 8]} /></mesh>;
    case 'rawegg': return <group>
      {/* Cracked raw egg: a watery, see-through white that sets opaque, around a glossy yolk that slowly mattes over */}
      {[[0, 0, 0.042], [0.022, 0.008, 0.03], [-0.02, -0.012, 0.032], [0.006, -0.026, 0.026]].map(([x, z, r], i) => <mesh key={i} material={mat} position={[x, 0.004 + i * 0.0008, z]} scale={[1, 0.16, 1]}><sphereGeometry args={[r, 20, 10]} /></mesh>)}
      <mesh material={fat} position={[0.004, 0.012, 0.002]} scale={[1, 0.72, 1]}><sphereGeometry args={[0.017, 18, 12]} /></mesh>
      <mesh material={sear} position={[0.004, 0.0125, 0.002]} scale={[1.05, 0.76, 1.05]}><sphereGeometry args={[0.0172, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      <mesh position={[0.0, 0.022, -0.004]}><sphereGeometry args={[0.004, 8, 6]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.8} /></mesh>
    </group>;
    case 'pa': return <group>{Array.from({ length: 9 }, (_, i) => <mesh key={i} material={i % 3 === 0 ? fat : mat} position={[Math.cos(i * 2.4) * 0.03 * ((i % 3) + 1) / 3, 0.003 + (i % 2) * 0.003, Math.sin(i * 2.4) * 0.03 * ((i % 3) + 1) / 3]} rotation={[Math.PI / 2 + (i % 2) * 0.3, 0, i]}><torusGeometry args={[0.007, 0.0026, 6, 12]} /></mesh>)}</group>;
    case 'cheeseslice': return <mesh material={mat} position={[0, 0.003, 0]} rotation={[0, 0.4, 0]}><boxGeometry args={[0.07, 0.004, 0.07]} /></mesh>;
    case 'eggswirl': return <group>{Array.from({ length: 6 }, (_, i) => <mesh key={i} material={i % 3 === 2 ? fat : mat} position={[Math.cos(i * 2.1) * 0.03, 0.003, Math.sin(i * 2.1) * 0.03]} rotation={[-Math.PI / 2, 0, i * 1.3]} scale={[1, 0.45, 1]}><torusGeometry args={[0.02, 0.006, 5, 14, Math.PI * 1.2]} /></mesh>)}</group>;
    case 'tteokguk': return <group>{[[-0.02, 0, 0.3], [0.018, 0.012, -0.5], [0, -0.022, 1.2]].map(([x, z, r], i) => <mesh key={i} material={mat} position={[x, 0.003 + i * 0.002, z]} rotation={[0, r, 0]} scale={[1.6, 1, 1]}><cylinderGeometry args={[0.016, 0.016, 0.005, 16]} /></mesh>)}</group>;
    case 'tofu': return <mesh material={mat}><boxGeometry args={[0.05, 0.035, 0.05]} /></mesh>;
    case 'fishcake': return <group>
      <mesh material={mat}><cylinderGeometry args={[0.03, 0.03, 0.02, 14]} /></mesh>
      <mesh position={[0, 0.0105, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.008, 0.014, 12]} /><meshStandardMaterial color="#ff8fb1" /></mesh>
    </group>;
    case 'ricecake': return <group>{[-0.012, 0.012].map(x => <mesh key={x} material={mat} position={[x, 0, 0]} rotation={[Math.PI / 2, 0, 0]}><capsuleGeometry args={[0.01, 0.05, 6, 10]} /></mesh>)}</group>;
    case 'skewer': return <group rotation={[0, 0, 0]}>
      <mesh rotation={[0, 0, Math.PI / 2]} position={[0.02, 0.012, 0]}><cylinderGeometry args={[0.003, 0.003, 0.17, 6]} /><meshStandardMaterial color="#e8cf9a" /></mesh>
      {[-0.04, -0.013, 0.014, 0.041].map((x, i) => <RoundedBox key={i} args={[0.03, 0.03, 0.006]} radius={0.003} smoothness={2} position={[x, 0.014, 0]} rotation={[0, i % 2 ? 0.55 : -0.55, 0]} material={mat} />)}
    </group>;
    case 'fishball': return <mesh material={mat} position={[0, 0.02, 0]}><sphereGeometry args={[0.022, 16, 12]} /></mesh>;
    case 'konjac': return <mesh material={mat} position={[0, 0.012, 0]} rotation={[Math.PI / 2, 0, 0]}><torusKnotGeometry args={[0.016, 0.006, 48, 8, 2, 3]} /></mesh>;
    case 'radish': return <group>
      <mesh material={mat} position={[0, 0.014, 0]}><cylinderGeometry args={[0.034, 0.034, 0.028, 20]} /></mesh>
      <mesh position={[0, 0.0285, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.026, 0.03, 20]} /><meshStandardMaterial color="#ffffff" transparent opacity={0.5} /></mesh>
    </group>;
    case 'egg': return <group position={[0, 0.02, 0]}>
      <mesh material={mat} scale={[1, 0.85, 1.3]}><sphereGeometry args={[0.024, 16, 12]} /></mesh>
    </group>;
    case 'yubu': return <group position={[0, 0.02, 0]}>
      <mesh material={mat} scale={[1, 0.85, 1]}><sphereGeometry args={[0.026, 16, 12]} /></mesh>
      <mesh material={mat} position={[0, 0.026, 0]}><coneGeometry args={[0.016, 0.02, 10]} /></mesh>
      <mesh position={[0, 0.018, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.011, 0.003, 6, 14]} /><meshStandardMaterial color="#5fae4f" /></mesh>
    </group>;
    case 'lotus': return <group>
      <mesh material={mat}><cylinderGeometry args={[0.034, 0.034, 0.012, 20]} /></mesh>
      {[0, 1, 2, 3, 4, 5, 6].map(i => { const a = i * 0.9, r = i === 6 ? 0 : 0.019; return <mesh key={i} position={[Math.cos(a) * r, 0.0065, Math.sin(a) * r]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.0065, 10]} /><meshStandardMaterial color="#d9c7a6" /></mesh>; })}
    </group>;
    case 'potato': return <mesh material={mat} scale={[1, 1, 0.8]}><cylinderGeometry args={[0.034, 0.034, 0.012, 18]} /></mesh>;
    case 'ramyeon': return <group>{Array.from({ length: 4 }, (_, row) => <group key={row} position={[0, row * 0.008, 0]}>{Array.from({ length: 5 }, (_, i) => <mesh key={i} material={mat} position={[-0.032 + i * 0.016, 0, 0]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.012, 0.004, 4, 10, Math.PI * 3]} /></mesh>)}</group>)}</group>;
    case 'udon': return <group>{[0.02, 0.028, 0.036].map((r, i) => <mesh key={r} material={mat} position={[0, i * 0.006, 0]} rotation={[-Math.PI / 2, 0, i]}><torusGeometry args={[r, 0.005, 6, 20]} /></mesh>)}</group>;
    default: return <mesh material={mat}><sphereGeometry args={[0.03, 10, 8]} /></mesh>;
  }
}

/** A block of instant noodles: tight wavy strands in a square brick that loosen and spread as they cook. */
function RamenNoodles({ piece, mat, cooker }: { piece: TablePiece; mat: THREE.Material; cooker: CookerId }) {
  const g = useRef<THREE.Group>(null);
  const strands = useMemo(() => Array.from({ length: 5 }, (_, layer) => Array.from({ length: 7 }, (_, k) => {
    const pts = Array.from({ length: 24 }, (_, i) => new THREE.Vector3(-0.05 + i * (0.1 / 23), Math.sin(i * 1.4 + k) * 0.0025, -0.045 + k * 0.015 + Math.sin(i * 1.1 + layer + k * 0.7) * 0.006));
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.0028, 5, false);
  })).flat(), []);
  useFrame(() => {
    if (!g.current) return;
    const p = Math.min(1, pieceState(piece, cooker, Date.now()).progress);
    // Brick → loose nest: wider and flatter, strands drifting apart.
    g.current.scale.set(1 + p * 0.35, 1 - p * 0.45, 1 + p * 0.35);
    g.current.children.forEach((c, i) => { c.rotation.y = (i % 7 - 3) * 0.06 * p; c.position.y = Math.floor(i / 7) * 0.0062 * (1 - p * 0.3); });
  });
  return <group ref={g}>{strands.map((geo, i) => <mesh key={i} geometry={geo} material={mat} />)}</group>;
}

function Piece({ piece, cooker, pos, surfaceY }: { piece: TablePiece; cooker: CookerId; pos: [number, number]; surfaceY: number }) {
  const ing = findIngredient(piece.ing);
  const g = useRef<THREE.Group>(null);
  const spark = useRef<THREE.Mesh>(null);
  const isMeat = !!ing?.meat && ['slab', 'belly', 'cube', 'tongue'].includes(ing.shape);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: ing?.raw ?? '#ffffff', roughness: isMeat ? 0.55 : 0.35, map: isMeat ? grainTexture() : null }), [ing, isMeat]);
  const marble = ing?.cut?.marble ?? (ing?.shape === 'cube' ? 0.5 : 0);
  const veins = useMemo(() => marble > 0.05 ? new THREE.MeshStandardMaterial({ color: '#fff1ea', roughness: 0.4, alphaMap: marbleTexture(marble), transparent: true, depthWrite: false }) : undefined, [marble]);
  // Fat / pale parts: creamy white raw, golden and slightly glossy when cooked.
  const fat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#fff4ec', roughness: 0.3 }), []);
  const sear = useMemo(() => new THREE.MeshBasicMaterial({ color: '#5a2e18', transparent: true, opacity: 0, depthWrite: false }), []);
  const FAT_RAW = useMemo(() => new THREE.Color('#fff4ec'), []), FAT_DONE = useMemo(() => new THREE.Color('#f4cf86'), []);
  const raw = useMemo(() => new THREE.Color(ing?.raw ?? '#ffffff'), [ing]);
  const done = useMemo(() => new THREE.Color(ing?.done ?? '#ffffff'), [ing]);
  useFrame(({ clock }) => {
    if (!g.current || !ing) return;
    const now = Date.now();
    const { state, progress } = pieceState(piece, cooker, now);
    const t = clock.elapsedTime + piece.uid;
    mat.color.copy(raw).lerp(done, Math.min(1, progress));
    // Grill-side: the colour change follows the cooking, and the browned look holds once ready.
    const cooked = Math.min(1, progress);
    fat.color.copy(FAT_RAW).lerp(FAT_DONE, cooked * (cooker === 'hotpot' ? 0.35 : 1));
    // Marbling melts in as it cooks: it fades and takes on the browned colour.
    if (veins) { veins.color.copy(fat.color).lerp(mat.color, cooked * 0.55); veins.opacity = 1 - cooked * 0.55; }
    sear.opacity = cooker === 'hotpot' ? 0 : Math.min(0.75, cooked * 0.9);
    if (state === 'burnt') { mat.color.lerp(BURNT, 0.85); fat.color.lerp(BURNT, 0.7); sear.opacity = 0.9; if (veins) veins.color.lerp(BURNT, 0.8); }
    if (ing.shape === 'rawegg') {
      // White: watery and see-through when raw, setting to opaque white. Yolk: glossy orange, then a pale film forms over it.
      mat.transparent = true; mat.opacity = 0.45 + 0.55 * cooked; mat.depthWrite = cooked > 0.6;
      (mat as THREE.MeshStandardMaterial).roughness = 0.08 + 0.4 * cooked;
      fat.color.set('#ffa51f').lerp(new THREE.Color('#ffc94a'), cooked); (fat as THREE.MeshStandardMaterial).roughness = 0.05 + 0.4 * cooked;
      sear.color.set('#fff6e6'); sear.opacity = Math.max(0, cooked - 0.35) * 0.9;
    }
    if (ing.shape === 'pa') fat.color.set('#f4f8e6');
    if (state === 'soft') mat.color.lerp(new THREE.Color('#f6efe2'), 0.3);
    // Hop over when flipped; sizzle-jitter when waiting for a flip; bob in the broth.
    const sinceFlip = piece.flippedAt ? (now - piece.flippedAt) / 1000 : 9;
    const hop = sinceFlip < 0.45 ? Math.sin((sinceFlip / 0.45) * Math.PI) * 0.06 : 0;
    const bob = cooker === 'hotpot' ? Math.sin(t * 2.2) * 0.006 : 0;
    g.current.position.set(pos[0] + (state === 'flip' ? Math.sin(t * 40) * 0.003 : 0), surfaceY + 0.012 + hop + bob, pos[1]);
    g.current.rotation.x = sinceFlip < 0.45 ? (sinceFlip / 0.45) * Math.PI : 0;
    // Newly added pieces drop in.
    const age = (now - piece.addedAt) / 1000;
    g.current.scale.setScalar(1.5 * Math.min(1, 0.3 + age * 3));
    if (spark.current) {
      spark.current.visible = state === 'ready' || state === 'flip';
      (spark.current.material as THREE.MeshBasicMaterial).color.set(state === 'flip' ? '#ff9f4a' : '#fff6b0');
      spark.current.scale.setScalar(0.7 + Math.sin(t * 6) * 0.3);
      spark.current.position.y = 0.06 + Math.sin(t * 3) * 0.01;
    }
  });
  if (!ing) return null;
  return <group ref={g} rotation={[0, (piece.uid * 1.7) % Math.PI, 0]}
    onPointerDown={e => e.stopPropagation()}
    onPointerUp={e => { e.stopPropagation(); window.dispatchEvent(new CustomEvent('zc-table-piece', { detail: { uid: piece.uid } })); }}>
    {ing.shape === 'ramyeon' ? <RamenNoodles piece={piece} mat={mat} cooker={cooker} /> : <PieceShape shape={ing.shape} mat={mat} fat={fat} sear={sear} veins={veins} cut={ing.cut} />}
    <mesh ref={spark} visible={false}><octahedronGeometry args={[0.012, 0]} /><meshBasicMaterial color="#fff6b0" /></mesh>
    {/* Generous invisible tap target so flipping / eating by tapping the food itself is easy on a phone */}
    <mesh position={[0, 0.02, 0]}><sphereGeometry args={[0.055, 8, 6]} /><meshBasicMaterial transparent opacity={0} depthWrite={false} /></mesh>
  </group>;
}

/** Portable gas stove: rounded pastel box, a burner ring and an orange knob (like a camping stove). */
function PortableStove() {
  return <group>
    <mesh position={[0, 0.035, 0]}><boxGeometry args={[0.46, 0.07, 0.4]} /><meshStandardMaterial color="#e8f1f6" roughness={0.4} /></mesh>
    <mesh position={[0, 0.072, 0]}><boxGeometry args={[0.44, 0.008, 0.38]} /><meshStandardMaterial color="#c9d6e0" roughness={0.4} /></mesh>
    <mesh position={[0, 0.006, 0]}><boxGeometry args={[0.47, 0.012, 0.41]} /><meshStandardMaterial color="#5a5f86" /></mesh>
    <mesh position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.07, 0.1, 24]} /><meshStandardMaterial color="#3c4964" /></mesh>
    <mesh position={[0, 0.082, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.085, 0.095, 24]} /><meshBasicMaterial color="#7fd8ff" /></mesh>
    <mesh position={[0.17, 0.04, 0.205]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.03, 0.03, 0.02, 16]} /><meshStandardMaterial color="#ffd84a" /></mesh>
    <mesh position={[0.17, 0.04, 0.217]}><boxGeometry args={[0.012, 0.03, 0.008]} /><meshStandardMaterial color="#ff7a5a" /></mesh>
    {[-0.06, -0.03, 0, 0.03].map(x => <mesh key={x} position={[x - 0.08, 0.035, 0.201]}><boxGeometry args={[0.012, 0.03, 0.004]} /><meshStandardMaterial color="#5a5f86" /></mesh>)}
  </group>;
}

function Steam() {
  const puffs = useRef<THREE.Mesh[]>([]);
  useFrame(({ clock }) => {
    puffs.current.forEach((m, i) => {
      if (!m) return;
      const k = (clock.elapsedTime * 0.35 + i / 5) % 1;
      m.position.set(Math.sin(i * 2.1 + k * 3) * 0.06, 0.05 + k * 0.4, Math.cos(i * 1.7) * 0.05);
      m.scale.setScalar(0.5 + k * 1.2);
      (m.material as THREE.MeshBasicMaterial).opacity = 0.35 * (1 - k);
    });
  });
  return <group>{Array.from({ length: 5 }, (_, i) => <mesh key={i} ref={el => { if (el) puffs.current[i] = el; }}><sphereGeometry args={[0.04, 10, 8]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.3} depthWrite={false} /></mesh>)}</group>;
}

/** The cooker itself; returns the surface height pieces sit on (relative to the stove top). */
function BrothTopping({ broth }: { broth: string }) {
  // Little floating bits so each broth reads at a glance.
  const spots = [[0.12, 0.05], [-0.1, 0.11], [0.05, -0.14], [-0.15, -0.06], [0.16, -0.08], [-0.03, 0.17], [0.0, 0.0]];
  if (broth === 'hong') return <group>
    {spots.map(([x, z], i) => <mesh key={i} position={[x, 0.002, z]} rotation={[-Math.PI / 2, 0, i]}><circleGeometry args={[0.018 + (i % 3) * 0.006, 12]} /><meshStandardMaterial color="#ff8a2a" transparent opacity={0.75} roughness={0.1} /></mesh>)}
    {spots.slice(0, 5).map(([x, z], i) => <mesh key={`c${i}`} position={[-z * 0.8, 0.008, x * 0.8]} rotation={[0, i, Math.PI / 2]}><capsuleGeometry args={[0.007, 0.035, 4, 8]} /><meshStandardMaterial color="#9e1b12" /></mesh>)}
    {spots.map(([x, z], i) => <mesh key={`p${i}`} position={[x * 0.6 + 0.03, 0.006, z * 0.6 - 0.02]}><sphereGeometry args={[0.006, 6, 5]} /><meshStandardMaterial color="#5a2a1a" /></mesh>)}
  </group>;
  if (broth === 'tomato') return <group>
    {spots.slice(0, 5).map(([x, z], i) => <mesh key={i} position={[x, 0.006, z]} scale={[1, 0.5, 1]}><sphereGeometry args={[0.022, 12, 8]} /><meshStandardMaterial color="#ff4a2e" roughness={0.3} /></mesh>)}
    {spots.slice(2).map(([x, z], i) => <mesh key={`h${i}`} position={[-x * 0.7, 0.004, -z * 0.7]} rotation={[-Math.PI / 2, 0, i]}><circleGeometry args={[0.008, 6]} /><meshStandardMaterial color="#5fae4f" /></mesh>)}
  </group>;
  if (broth === 'eomuk') return <group>
    {spots.slice(0, 3).map(([x, z], i) => <mesh key={i} position={[x, 0.003, z]} rotation={[-Math.PI / 2, 0, i]}><planeGeometry args={[0.05, 0.03]} /><meshStandardMaterial color="#2f4a2a" side={THREE.DoubleSide} /></mesh>)}
    {spots.map(([x, z], i) => <mesh key={`s${i}`} position={[-z * 0.7, 0.003, x * 0.7]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.004, 0.009, 10]} /><meshStandardMaterial color="#8fcf6a" /></mesh>)}
  </group>;
  return <group>
    {spots.slice(0, 5).map(([x, z], i) => <mesh key={i} position={[x, 0.006, z]} scale={[1, 0.7, 1.3]}><sphereGeometry args={[0.011, 8, 6]} /><meshStandardMaterial color={i % 2 ? '#c0392b' : '#a0522d'} /></mesh>)}
    {spots.map(([x, z], i) => <mesh key={`s${i}`} position={[-z * 0.7, 0.003, x * 0.7]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.004, 0.009, 10]} /><meshStandardMaterial color="#8fcf6a" /></mesh>)}
  </group>;
}

/**
 * Yakiniku charcoal brazier: a round clay pot with a dark metal band and a glowing vent, a bed of
 * charcoal lumps with flickering orange cracks visible through an open wire grate.
 * Sits where the stove would; the grate is at local y ≈ 0.03 (piece surface).
 */
function CharcoalGrill() {
  const glow = useMemo(() => new THREE.MeshStandardMaterial({ color: '#ff6a1a', emissive: '#ff4a0a', emissiveIntensity: 2.4, roughness: 0.8, toneMapped: false }), []);
  const flameMat = useMemo(() => new THREE.MeshBasicMaterial({ color: '#ffb52e', transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false }), []);
  const flameCore = useMemo(() => new THREE.MeshBasicMaterial({ color: '#fff0a0', transparent: true, opacity: 0.9, depthWrite: false, toneMapped: false }), []);
  const flames = useRef<THREE.Group>(null);
  const ember = useMemo(() => new THREE.MeshBasicMaterial({ color: '#ff8a2a', transparent: true, opacity: 0.7, depthWrite: false, toneMapped: false }), []);
  const lumps = useMemo(() => { const r = rng(5); return Array.from({ length: 26 }, (_, i) => {
    const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 0.19;
    return { x: Math.cos(a) * d, z: Math.sin(a) * d, y: -0.012 + r() * 0.012, s: 0.022 + r() * 0.018, ry: r() * 3, hot: r() < 0.85, k: i };
  }); }, []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    glow.emissiveIntensity = 2.2 + Math.sin(t * 3.1) * 0.4 + Math.sin(t * 7.3) * 0.25;
    ember.opacity = 0.6 + Math.sin(t * 2.3) * 0.15;
    // Little flames licking up between the wires
    flames.current?.children.forEach((f, i) => { const k = 0.7 + Math.abs(Math.sin(t * (5 + i) + i * 1.7)) * 0.6; f.scale.set(1, k, 1); });
  });
  return <group>
    {/* Clay pot body (extends down to the table), metal band and handles */}
    <mesh position={[0, -0.03, 0]}><cylinderGeometry args={[0.255, 0.23, 0.115, 36, 1, true]} /><meshStandardMaterial color="#e6d4b0" roughness={0.95} side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, -0.087, 0]}><cylinderGeometry args={[0.23, 0.23, 0.005, 36]} /><meshStandardMaterial color="#d9c49a" roughness={1} /></mesh>
    <mesh position={[0, 0.024, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.252, 0.012, 8, 44]} /><meshStandardMaterial color="#d9c49a" roughness={0.9} /></mesh>
    <mesh position={[0, -0.01, 0]}><cylinderGeometry args={[0.258, 0.255, 0.03, 36, 1, true]} /><meshStandardMaterial color="#2c2a2a" roughness={0.5} metalness={0.4} side={THREE.DoubleSide} /></mesh>
    {[-1, 1].map(s => <mesh key={s} position={[s * 0.27, -0.01, 0]} rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[0.025, 0.007, 6, 12, Math.PI]} /><meshStandardMaterial color="#2c2a2a" metalness={0.4} /></mesh>)}
    {/* Air vent with ember glow (faces the far side of the table) */}
    <mesh position={[0, -0.05, 0.252]}><boxGeometry args={[0.09, 0.04, 0.01]} /><meshStandardMaterial color="#2c2a2a" metalness={0.4} /></mesh>
    <mesh position={[0, -0.05, 0.258]}><planeGeometry args={[0.07, 0.026]} /><primitive object={glow} attach="material" /></mesh>
    {/* Inner dark wall and ash bed */}
    <mesh position={[0, -0.02, 0]}><cylinderGeometry args={[0.235, 0.215, 0.08, 32, 1, true]} /><meshStandardMaterial color="#3a302a" roughness={1} side={THREE.BackSide} /></mesh>
    <mesh position={[0, -0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.225, 32]} /><meshStandardMaterial color="#6b625b" roughness={1} /></mesh>
    {/* Charcoal lumps: dark angular chunks, many with glowing cracks */}
    {lumps.map(l => <group key={l.k} position={[l.x, l.y, l.z]} rotation={[0.3, l.ry, 0.2]}>
      <mesh scale={[1.3, 0.8, 1]}><dodecahedronGeometry args={[l.s, 0]} /><meshStandardMaterial color="#1f1d1d" roughness={0.9} flatShading /></mesh>
      {l.hot && <mesh scale={[1.32, 0.5, 1.02]} position={[0, -0.003, 0]} material={glow}><dodecahedronGeometry args={[l.s * 0.96, 0]} /></mesh>}
    </group>)}
    <group ref={flames}>{[[0.08, 0.05], [-0.1, 0.07], [0.02, -0.12], [-0.06, -0.06], [0.13, -0.05], [-0.14, -0.02], [0.05, 0.14], [-0.02, 0.02]].map(([x, z], i) => <group key={i} position={[x, 0.0, z]}>
      <mesh position={[0, 0.025, 0]} material={flameMat}><coneGeometry args={[0.018, 0.06, 8]} /></mesh>
      <mesh position={[0, 0.018, 0]} material={flameCore}><coneGeometry args={[0.009, 0.035, 8]} /></mesh>
    </group>)}</group>
    {/* Warm glow haze over the coals */}
    <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} material={ember}><circleGeometry args={[0.21, 28]} /></mesh>
    {/* Open wire grate: thin crossing wires so the coals show through */}
    <mesh position={[0, 0.028, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.235, 0.005, 6, 40]} /><meshStandardMaterial color="#8b8f96" metalness={0.7} roughness={0.35} /></mesh>
    {Array.from({ length: 13 }, (_, i) => { const x = -0.21 + i * 0.035, len = 2 * Math.sqrt(Math.max(0, 0.235 ** 2 - x * x));
      return <group key={i}>
        <mesh position={[x, 0.028, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.0022, 0.0022, len, 4]} /><meshStandardMaterial color="#9a9ea5" metalness={0.7} roughness={0.35} /></mesh>
        <mesh position={[0, 0.026, x]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.0018, 0.0018, len, 4]} /><meshStandardMaterial color="#7d8188" metalness={0.7} roughness={0.4} /></mesh>
      </group>; })}
  </group>;
}

/** Ramen pot water: clear boiling water until the soup packet goes in, then it blooms red over a couple of seconds. */
function RamenWater({ soupAt, color }: { soupAt?: number; color: string }) {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#d6ecf2', transparent: true, opacity: 0.55, roughness: 0.05 }), []);
  const water = useMemo(() => new THREE.Color('#d6ecf2'), []), red = useMemo(() => new THREE.Color(color), [color]);
  useFrame(() => {
    const k = soupAt ? Math.min(1, (Date.now() - soupAt) / 2200) : 0;
    mat.color.copy(water).lerp(red, k); mat.opacity = 0.55 + 0.41 * k;
  });
  return <mesh position={[0, 0.079, 0]} material={mat}><cylinderGeometry args={[0.226, 0.215, 0.012, 36]} /></mesh>;
}

/** Silver stainless shabu-shabu pot: brushed steel basin with a rolled rim and loop handles. */
function StainlessPot({ r, h }: { r: number; h: number }) {
  const steel = <meshStandardMaterial color="#d7dbe0" metalness={0.85} roughness={0.25} side={THREE.DoubleSide} />;
  return <group>
    <mesh position={[0, h / 2, 0]}><cylinderGeometry args={[r, r * 0.94, h, 40, 1, true]} />{steel}</mesh>
    <mesh position={[0, 0.002, 0]}><cylinderGeometry args={[r * 0.94, r * 0.94, 0.004, 40]} />{steel}</mesh>
    <mesh position={[0, h, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[r, 0.008, 8, 44]} /><meshStandardMaterial color="#eef1f4" metalness={0.9} roughness={0.2} /></mesh>
    {[-1, 1].map(s => <mesh key={s} position={[s * (r + 0.025), h * 0.8, 0]} rotation={[0, s > 0 ? 0 : Math.PI, Math.PI / 2]}><torusGeometry args={[0.025, 0.006, 6, 14, Math.PI]} /><meshStandardMaterial color="#c9ced4" metalness={0.85} roughness={0.25} /></mesh>)}
  </group>;
}

function CookerModel({ cooker, broth, soupAt, emptied }: { cooker: CookerId; broth?: string; soupAt?: number; emptied?: boolean }) {
  const lidGeo = useMemo(() => new THREE.LatheGeometry([
    new THREE.Vector2(0, 0), new THREE.Vector2(0.12, 0.012), new THREE.Vector2(0.22, 0.04), new THREE.Vector2(0.27, 0.07), new THREE.Vector2(0.285, 0.075),
  ], 40), []);
  const b = findBroth(broth);
  if (cooker === 'hotpot' && b?.id === 'eomuk') return <group>
    {/* Japanese oden pot: square stainless basin with dividers in a wooden frame */}
    <mesh position={[0, 0.0, 0]}><boxGeometry args={[0.5, 0.05, 0.5]} /><meshStandardMaterial color="#a8794e" roughness={0.8} /></mesh>
    {[[0, 0.255], [0, -0.255], [0.255, 0], [-0.255, 0]].map(([x, z], i) => <mesh key={i} position={[x, 0.05, z]}><boxGeometry args={[i < 2 ? 0.52 : 0.02, 0.1, i < 2 ? 0.02 : 0.52]} /><meshStandardMaterial color="#d0d5da" metalness={0.7} roughness={0.3} /></mesh>)}
    <mesh position={[0, 0.074, 0]}><boxGeometry args={[0.49, 0.022, 0.49]} /><meshStandardMaterial color={b.color} transparent opacity={0.95} roughness={0.15} /></mesh>
    {[0, 1].map(i => <mesh key={`d${i}`} position={[0, 0.07, 0]} rotation={[0, i * Math.PI / 2, 0]}><boxGeometry args={[0.49, 0.04, 0.008]} /><meshStandardMaterial color="#d0d5da" metalness={0.7} roughness={0.3} /></mesh>)}
    {[-1, 1].map(s => <mesh key={`h${s}`} position={[s * 0.29, 0.07, 0]} rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[0.03, 0.008, 6, 12, Math.PI]} /><meshStandardMaterial color="#d0d5da" metalness={0.7} /></mesh>)}
    {/* Wooden lid propped by the side and a little mustard dish */}
    <mesh position={[0.36, 0.1, -0.12]} rotation={[0, 0, 1.2]}><boxGeometry args={[0.2, 0.02, 0.3]} /><meshStandardMaterial color="#c99a64" /></mesh>
    <group position={[-0.34, -0.02, 0.18]}>
      <mesh><cylinderGeometry args={[0.04, 0.035, 0.02, 14]} /><meshStandardMaterial color="#ffffff" /></mesh>
      <mesh position={[0, 0.012, 0]} scale={[1, 0.4, 1]}><sphereGeometry args={[0.018, 8, 6]} /><meshStandardMaterial color="#e8b51f" /></mesh>
    </group>
    <group position={[0, 0.086, 0]}><BrothTopping broth={b.id} /></group>
    <group position={[0, 0.09, 0]}><Steam /></group>
  </group>;
  if (cooker === 'hotpot' && b?.id === 'ramen') return <group>
    {/* Gold nickel pot (양은냄비) with flat side handles, no lid */}
    <mesh position={[0, 0.04, 0]}><cylinderGeometry args={[0.235, 0.22, 0.1, 36, 1, true]} /><meshStandardMaterial color="#e8b84a" metalness={0.75} roughness={0.3} side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, -0.008, 0]}><cylinderGeometry args={[0.22, 0.22, 0.006, 36]} /><meshStandardMaterial color="#d9a83a" metalness={0.75} roughness={0.3} /></mesh>
    <mesh position={[0, 0.09, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.235, 0.008, 6, 40]} /><meshStandardMaterial color="#f2c95a" metalness={0.8} roughness={0.25} /></mesh>
    {[-1, 1].map(s => <mesh key={s} position={[s * 0.27, 0.075, 0]}><boxGeometry args={[0.07, 0.008, 0.06]} /><meshStandardMaterial color="#e8b84a" metalness={0.75} roughness={0.3} /></mesh>)}
    {!emptied && <RamenWater soupAt={soupAt} color={b.color} />}
    {emptied && <mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.12, 20]} /><meshStandardMaterial color="#e2552f" transparent opacity={0.35} /></mesh>}
    {soupAt && <group position={[0, 0.086, 0]}><BrothTopping broth="hong" /></group>}
    {!emptied && <group position={[0, 0.09, 0]}><Steam /></group>}
  </group>;
  if (cooker === 'hotpot') return <group>
    <StainlessPot r={0.22} h={0.11} />
    <mesh position={[0, 0.085, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.215, 32]} /><meshStandardMaterial color={b?.color ?? '#f3d9a4'} transparent opacity={b ? 0.97 : 0.92} roughness={0.15} /></mesh>
    {b && <group position={[0, 0.086, 0]}><BrothTopping broth={b.id} /></group>}
    <group position={[0, 0.09, 0]}><Steam /></group>
  </group>;
  if (cooker === 'grill') return <CharcoalGrill />;
  // Upturned cauldron lid: wide shallow dark dish with a polished centre and a knob underneath.
  return <group>
    <mesh geometry={lidGeo}><meshStandardMaterial color="#3a3d44" roughness={0.35} metalness={0.4} side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.1, 24]} /><meshStandardMaterial color="#4f535c" roughness={0.2} metalness={0.5} /></mesh>
    <mesh position={[0, 0.075, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.285, 0.01, 8, 40]} /><meshStandardMaterial color="#2a2c31" /></mesh>
    <mesh position={[0, -0.02, 0]}><cylinderGeometry args={[0.03, 0.04, 0.04, 12]} /><meshStandardMaterial color="#2a2c31" /></mesh>
  </group>;
}


/** Cross-section of one kimbap slice: dark gim edge, white rice ring and the fillings in the middle. */
function KimbapSlice({ fillings, onEat }: { fillings: string[]; onEat?: () => void }) {
  const n = Math.max(1, fillings.length);
  return <group onPointerDown={e => e.stopPropagation()} onPointerUp={e => { e.stopPropagation(); onEat?.(); }}>
    <mesh position={[0, 0.012, 0]}><cylinderGeometry args={[0.036, 0.036, 0.024, 24]} /><meshStandardMaterial color="#1f3326" roughness={0.6} /></mesh>
    <mesh position={[0, 0.0245, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.032, 24]} /><meshStandardMaterial color="#fbfaf4" roughness={0.8} /></mesh>
    {fillings.map((id, i) => {
      const f = findFilling(id); if (!f) return null;
      const a = (i / n) * Math.PI * 2, r = n === 1 ? 0 : 0.012;
      const pos: [number, number, number] = [Math.cos(a) * r, 0.0255, Math.sin(a) * r];
      const look = f.cut === 'strip' ? <planeGeometry args={[0.011, 0.007]} /> : f.cut === 'leaf' ? <circleGeometry args={[0.007, 5]} /> : f.cut === 'mayo' ? <circleGeometry args={[0.0085, 10]} /> : <circleGeometry args={[0.0055, 10]} />;
      return <mesh key={id} position={pos} rotation={[-Math.PI / 2, 0, a]}>{look}<meshStandardMaterial color={f.color} roughness={0.5} /></mesh>;
    })}
    {/* Sesame-oil sheen and a few sesame seeds */}
    {[0, 1, 2].map(i => <mesh key={`s${i}`} position={[Math.cos(i * 2.1) * 0.03, 0.0245, Math.sin(i * 2.1) * 0.03]} rotation={[-Math.PI / 2, 0, i]} scale={[1, 0.5, 1]}><circleGeometry args={[0.003, 6]} /><meshStandardMaterial color="#f3e3b8" /></mesh>)}
  </group>;
}

/** Bamboo mat with a sheet of gim and rice; fillings line up, then the whole thing rolls up and is sliced onto a plate. */
function KimbapBoard({ k }: { k: KimbapState }) {
  const sheet = useRef<THREE.Group>(null);
  const roll = useRef<THREE.Mesh>(null);
  const fillings = k.stage === 'fill' ? k.fillings : (k.rolled ?? k.fillings);
  useFrame(() => {
    if (k.stage !== 'rolling') return;
    const p = Math.min(1, (Date.now() - k.at) / KIMBAP_ROLL_MS);
    const e = p * p * (3 - 2 * p);
    if (sheet.current) { sheet.current.scale.z = Math.max(0.04, 1 - e); sheet.current.position.z = -0.12 * e * 0.5; }
    if (roll.current) { roll.current.scale.setScalar(0.3 + e * 0.7); roll.current.position.z = 0.12 - 0.18 * e; }
  });
  const showSheet = k.stage !== 'sliced';
  return <group>
    {/* Bamboo mat */}
    <group position={[0, 0.006, 0.02]}>
      {Array.from({ length: 16 }, (_, i) => <mesh key={i} position={[0, 0, -0.15 + i * 0.02]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.008, 0.008, 0.36, 8]} /><meshStandardMaterial color={i % 2 ? '#dccb8c' : '#d2bf7c'} roughness={0.8} /></mesh>)}
      {[-0.12, 0.12].map(x => <mesh key={x} position={[x, 0.008, 0]}><boxGeometry args={[0.004, 0.002, 0.32]} /><meshStandardMaterial color="#7a9a5a" /></mesh>)}
    </group>
    {showSheet && <group ref={sheet} position={[0, 0.016, 0.02]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.3, 0.26]} /><meshStandardMaterial color="#1f3326" roughness={0.7} /></mesh>
      <mesh position={[0, 0.004, 0.025]}><boxGeometry args={[0.29, 0.008, 0.2]} /><meshStandardMaterial color="#fbfaf4" roughness={0.85} /></mesh>
      {/* Fillings laid as strips across the rice */}
      {fillings.map((id, i) => {
        const f = findFilling(id); if (!f) return null;
        const z = 0.07 - i * 0.017, h = f.cut === 'leaf' ? 0.006 : 0.012;
        return <group key={id} position={[0, 0.008 + h / 2, z]}>
          {f.cut === 'mayo' ? <mesh scale={[1, 0.5, 1]} rotation={[0, 0, Math.PI / 2]}><capsuleGeometry args={[0.009, 0.26, 4, 10]} /><meshStandardMaterial color={f.color} roughness={0.5} /></mesh>
            : <mesh><boxGeometry args={[0.28, h, f.cut === 'leaf' ? 0.024 : 0.012]} /><meshStandardMaterial color={f.color} roughness={0.5} /></mesh>}
        </group>;
      })}
    </group>}
    {k.stage === 'rolling' && <mesh ref={roll} position={[0, 0.04, 0.12]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.036, 0.036, 0.3, 24]} /><meshStandardMaterial color="#1f3326" roughness={0.6} /></mesh>}
    {/* Long white plate with the slices fanned out */}
    {k.stage === 'sliced' && <group position={[0, 0, 0.02]}>
      <RoundedBox args={[0.42, 0.014, 0.13]} radius={0.006} smoothness={3} position={[0, 0.02, 0]}><meshStandardMaterial color="#ffffff" roughness={0.3} /></RoundedBox>
      {Array.from({ length: k.slices }, (_, i) => <group key={i} position={[-0.17 + i * 0.048, 0.027, (i % 2) * 0.006]} rotation={[0.12, 0, 0]}>
        <KimbapSlice fillings={fillings} onEat={() => window.dispatchEvent(new CustomEvent('zc-kimbap-slice'))} />
      </group>)}
    </group>}
  </group>;
}

/** A drink poured for the table: a pint with foam for beer, a stemmed glass for wine, a tumbler with ice otherwise. */
export function TableDrink({ id }: { id: string }) {
  const d = ICEBOX_DRINKS.find(x => x.id === id);
  if (!d) return null;
  const glass = <meshStandardMaterial color="#eef8fb" transparent opacity={0.3} roughness={0.05} side={THREE.DoubleSide} />;
  if (d.kind === 'wine') return <group>
    <mesh position={[0, 0.003, 0]}><cylinderGeometry args={[0.035, 0.035, 0.005, 16]} />{glass}</mesh>
    <mesh position={[0, 0.05, 0]}><cylinderGeometry args={[0.004, 0.004, 0.09, 8]} />{glass}</mesh>
    <mesh position={[0, 0.125, 0]}><sphereGeometry args={[0.042, 16, 10, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55]} />{glass}</mesh>
    <mesh position={[0, 0.112, 0]}><sphereGeometry args={[0.036, 14, 8, 0, Math.PI * 2, Math.PI * 0.62, Math.PI * 0.38]} /><meshStandardMaterial color={d.color} transparent opacity={0.85} roughness={0.1} /></mesh>
  </group>;
  const beer = id === 'beer';
  return <group>
    <mesh position={[0, 0.065, 0]}><cylinderGeometry args={[0.04, 0.034, 0.13, 18, 1, true]} />{glass}</mesh>
    <mesh position={[0, 0.052, 0]}><cylinderGeometry args={[0.036, 0.032, 0.1, 18]} /><meshStandardMaterial color={d.color} transparent opacity={0.85} roughness={0.1} /></mesh>
    {beer ? <mesh position={[0, 0.112, 0]} scale={[1, 0.45, 1]}><sphereGeometry args={[0.038, 14, 8]} /><meshStandardMaterial color="#fffaf0" /></mesh>
      : [[0.012, 0.09, 0.008], [-0.012, 0.085, -0.01]].map(([x, y, z], i) => <mesh key={i} position={[x, y, z]} rotation={[i, i, 0]}><boxGeometry args={[0.02, 0.02, 0.02]} /><meshStandardMaterial color="#ffffff" transparent opacity={0.7} /></mesh>)}
    {!beer && <mesh position={[0.012, 0.12, 0]} rotation={[0, 0, -0.2]}><cylinderGeometry args={[0.004, 0.004, 0.1, 6]} /><meshStandardMaterial color="#ff8fb0" /></mesh>}
  </group>;
}

export function TableCookSet({ session, position, rotationY, topY }: { session: TableCookSession; position: [number, number, number]; rotationY: number; topY: number }) {
  const slots = useMemo(() => slotPositions(session.cooker), [session.cooker]);
  // Pieces rest at the cooker's surface height above the stove top.
  const surfaceY = session.cooker === 'hotpot' ? 0.075 : session.cooker === 'grill' ? 0.03 : 0.02;
  const sauce = session.sauceParts.length ? mixSauce(session.sauceParts) : null;
  // The surface tilts slightly so the lid dish reads as a bowl from above.
  const lidSlotY = (p: [number, number]) => session.cooker === 'lid' ? surfaceY + Math.hypot(p[0], p[1]) * 0.18 : surfaceY;
  return <group position={[position[0], topY, position[2]]} rotation={[0, rotationY, 0]}>
    {session.cooker === 'kimbap' ? <group scale={1.8}><KimbapBoard k={session.kimbap ?? { fillings: [], stage: 'fill', at: 0, slices: 0 }} /></group> : <>
      {session.cooker !== 'grill' && <PortableStove />}
      <group position={[0, 0.085, 0]}>
        <CookerModel cooker={session.cooker} broth={session.broth} soupAt={session.soupAt} emptied={session.emptied} />
        {session.pieces.map(p => { const pos = slots[p.slot % slots.length]; return <Piece key={p.uid} piece={p} cooker={session.cooker} pos={pos} surfaceY={lidSlotY(pos)} />; })}
      </group>
    </>}
    {session.drink && <group position={[-0.42, 0, -0.12]} scale={1.9}><TableDrink id={session.drink} /></group>}
    {/* Sauce bowl, plates and chopsticks on the diner's side (-z faces the seat), side dishes on the far side */}
    <group position={[0.34, 0, -0.32]}>
      <mesh position={[0, 0.025, 0]}><cylinderGeometry args={[0.065, 0.045, 0.05, 20, 1, true]} /><meshStandardMaterial color="#ffffff" side={THREE.DoubleSide} /></mesh>
      <mesh position={[0, 0.002, 0]}><cylinderGeometry args={[0.045, 0.045, 0.004, 20]} /><meshStandardMaterial color="#ffffff" /></mesh>
      {sauce && <mesh position={[0, 0.035, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.058, 20]} /><meshStandardMaterial color={sauce.color} roughness={0.2} /></mesh>}
    </group>
    <group position={[0, 0, -0.38]}>
      <mesh position={[0, 0.008, 0]}><cylinderGeometry args={[0.11, 0.09, 0.016, 24]} /><meshStandardMaterial color="#ffffff" /></mesh>
      <mesh position={[0, 0.017, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.1, 0.006, 6, 30]} /><meshStandardMaterial color="#ff9fb4" /></mesh>
      {[-0.012, 0.012].map(x => <mesh key={x} position={[0.16 + x, 0.012, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.005, 0.007, 0.24, 6]} /><meshStandardMaterial color={x < 0 ? '#e0553f' : '#2f2f52'} /></mesh>)}
    </group>
    {/* Side dishes: lettuce for wraps and a little kimchi */}
    <group position={[-0.36, 0, 0.3]}>
      <mesh position={[0, 0.01, 0]}><boxGeometry args={[0.18, 0.02, 0.12]} /><meshStandardMaterial color="#ffffff" /></mesh>
      {[0, 1, 2].map(i => <mesh key={i} position={[-0.04 + i * 0.04, 0.025 + i * 0.004, 0]} rotation={[-Math.PI / 2 + 0.2, 0, i * 0.4]} scale={[1, 1.3, 1]}><circleGeometry args={[0.04, 10]} /><meshStandardMaterial color={i % 2 ? '#7fcf5a' : '#9ad85a'} side={THREE.DoubleSide} /></mesh>)}
    </group>
    <group position={[0.36, 0, 0.3]}>
      <mesh position={[0, 0.015, 0]}><cylinderGeometry args={[0.06, 0.045, 0.03, 18]} /><meshStandardMaterial color="#ffffff" /></mesh>
      <mesh position={[0, 0.032, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.05, 10]} /><meshStandardMaterial color="#ff7a5a" /></mesh>
    </group>
  </group>;
}
