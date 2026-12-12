import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export function SoftBoxGeometry({ args }: { args: [number, number, number] }) {
  const [width, height, depth] = args;
  const geometry = useMemo(() => new RoundedBoxGeometry(width, height, depth, 2, Math.min(0.025, width * 0.18, height * 0.18, depth * 0.18)), [width, height, depth]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <primitive object={geometry} attach="geometry" />;
}

// A rounded rectangular path follows the chest instead of cutting across its corners.
export function necklacePoint(angle: number, halfWidth: number, halfDepth: number, drop: number) {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return new THREE.Vector3(
    Math.sign(c) * Math.sqrt(Math.abs(c)) * halfWidth,
    -0.015 - Math.max(0, s) * drop,
    Math.sign(s) * Math.sqrt(Math.abs(s)) * halfDepth
  );
}

export function ShellNecklace({ halfWidth, halfDepth }: { halfWidth: number; halfDepth: number }) {
  // Cord with small cowrie shells and pearls around the neck, and a scallop pendant with a pearl.
  const curve = useMemo(() => new THREE.CatmullRomCurve3(Array.from({ length: 64 }, (_, i) => necklacePoint(i / 64 * Math.PI * 2, halfWidth, halfDepth, 0.15)), true), [halfWidth, halfDepth]);
  const beads = useMemo(() => Array.from({ length: 14 }, (_, i) => {
    const t = 0.05 + (i / 13) * 0.4; // front half of the loop
    return { p: curve.getPointAt(t), shell: i % 2 === 0 };
  }), [curve]);
  return <group>
    <mesh><tubeGeometry args={[curve, 80, 0.004, 6, true]} /><meshStandardMaterial color="#c9a879" roughness={0.65} /></mesh>
    {beads.map((b, i) => b.shell
      ? <mesh key={i} position={b.p} scale={[1, 0.65, 0.55]}><sphereGeometry args={[0.012, 10, 8]} /><meshStandardMaterial color="#fff1e2" roughness={0.35} /></mesh>
      : <mesh key={i} position={b.p}><sphereGeometry args={[0.008, 8, 6]} /><meshStandardMaterial color="#fffaf5" roughness={0.15} metalness={0.2} /></mesh>)}
    <group position={[0, -0.18, halfDepth + 0.014]}>
      {Array.from({ length: 7 }, (_, i) => <mesh key={i} position={[(i - 3) * 0.009, -0.004 + Math.abs(i - 3) * 0.004, 0]} rotation={[0, 0, (i - 3) * 0.28]} scale={[0.35, 1, 0.3]}><sphereGeometry args={[0.03, 8, 6]} /><meshStandardMaterial color={i % 2 ? '#ffd9c8' : '#fff2dc'} roughness={0.4} /></mesh>)}
      <mesh position={[0, 0.02, 0.008]}><sphereGeometry args={[0.009, 8, 6]} /><meshStandardMaterial color="#ffffff" roughness={0.1} metalness={0.2} /></mesh>
    </group>
  </group>;
}

/** Fashion boots on a leg pivot (foot bottom at y = -legLength). */
export function FancyBoot({ kind, legLength, legW, legD, footW, footD }: { kind: 'COGNAC_KNEE_BOOTS' | 'CREAM_FLUFFY_BOOTS'; legLength: number; legW: number; legD: number; footW: number; footD: number }) {
  const bottom = -legLength;
  if (kind === 'COGNAC_KNEE_BOOTS') return <group>
    <mesh position={[0, bottom + 0.15, 0]}><SoftBoxGeometry args={[legW + 0.025, 0.26, legD + 0.025]} /><meshToonMaterial color="#a8642f" /></mesh>
    <mesh position={[0, bottom + 0.285, 0]}><SoftBoxGeometry args={[legW + 0.035, 0.03, legD + 0.035]} /><meshToonMaterial color="#8a4f22" /></mesh>
    <mesh position={[0, bottom + 0.035, 0.03]}><SoftBoxGeometry args={[footW, 0.065, footD]} /><meshToonMaterial color="#a8642f" /></mesh>
    <mesh position={[0, bottom + 0.008, 0.03]}><SoftBoxGeometry args={[footW + 0.005, 0.016, footD + 0.005]} /><meshToonMaterial color="#4a2c16" /></mesh>
    <mesh position={[0, bottom + 0.02, -footD / 2 + 0.035]}><boxGeometry args={[footW * 0.6, 0.04, 0.05]} /><meshToonMaterial color="#4a2c16" /></mesh>
  </group>;
  return <group>
    <mesh position={[0, bottom + 0.085, 0.01]}><SoftBoxGeometry args={[legW + 0.05, 0.15, legD + 0.05]} /><meshToonMaterial color="#efe0c8" /></mesh>
    <mesh position={[0, bottom + 0.16, 0.01]} rotation={[Math.PI / 2, 0, 0]} scale={[1.1, 1, 1]}><torusGeometry args={[(legW + 0.05) / 2, 0.022, 8, 18]} /><meshToonMaterial color="#fff8ee" /></mesh>
    <mesh position={[0, bottom + 0.04, 0.035]}><SoftBoxGeometry args={[footW + 0.02, 0.08, footD + 0.01]} /><meshToonMaterial color="#efe0c8" /></mesh>
    <mesh position={[0, bottom + 0.008, 0.035]}><SoftBoxGeometry args={[footW + 0.025, 0.016, footD + 0.015]} /><meshToonMaterial color="#c9a879" /></mesh>
  </group>;
}

/** How the legs are posed: hems follow this so they never cut through thighs or seats. */
export type LegMode = 'standing' | 'active' | 'seated' | 'cross';
export const SEATED_POSES = ['SIT', 'READ', 'WORK', 'EAT', 'FLOAT', 'RIDE', 'LOYLY', 'ROAST', 'FISH', 'WEAVE'];
export const ACTIVE_POSES = ['YOGA', 'SNORKEL', 'SURF'];
export const legModeFor = (pose: string): LegMode => pose === 'MEDITATE' ? 'cross' : SEATED_POSES.includes(pose) ? 'seated' : ACTIVE_POSES.includes(pose) ? 'active' : 'standing';

/**
 * Lower part of a dress, robe, skirt or coat, in torso-centred coordinates.
 * - standing: hangs from `topY` to `below` under the hip.
 * - active (yoga, swimming): trimmed to just under the hip so swinging legs stay outside it.
 * - seated: stops at the hip and drapes forward over the lap toward the knees instead of
 *   hanging through the thighs and the seat.
 * A small polygon offset keeps it from flickering against the layers underneath.
 */
export function Hem({ color, map, width, depth, topY, hipY, below, legLength, mode, straightTop }: {
  color: string; map?: THREE.Texture; width: number; depth: number; topY: number; hipY: number; below: number; legLength: number; mode: LegMode;
  /** Wraps (towel, robe) that start at the chest: keep the top full width so the body never shows through. */
  straightTop?: boolean;
}) {
  const material = <meshToonMaterial color={color} map={map} polygonOffset polygonOffsetFactor={-1} polygonOffsetUnits={-1} />;
  if (mode === 'cross') {
    // Cross-legged: the skirt pools in a wide soft circle over the folded legs, like sitting on a cushion.
    const upper = topY - hipY;
    const r = Math.max(width, legLength * 1.15);
    return <group>
      {upper > 0.02 && <mesh position={[0, hipY + upper / 2, 0]}><RoundTorsoGeometry args={[width, upper, depth]} opts={BAND_ROUND} />{material}</mesh>}
      <mesh position={[0, hipY - 0.02, 0.06]} scale={[1, 0.32, 0.8]}><sphereGeometry args={[r, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />{material}</mesh>
      <mesh position={[0, hipY - 0.02, 0.06]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 0.8, 1]}><circleGeometry args={[r, 24]} />{material}</mesh>
    </group>;
  }
  if (mode !== 'seated') {
    const drop = mode === 'active' ? Math.min(below, 0.05) : below;
    const height = topY - hipY + drop;
    return <mesh position={[0, topY - height / 2, 0]}><RoundTorsoGeometry args={[width, height, depth]} opts={straightTop ? WRAP_ROUND : SKIRT_ROUND} />{material}</mesh>;
  }
  const upper = topY - hipY;
  const forward = Math.min(below + 0.08, legLength - 0.06);
  const lapDepth = depth / 2 + forward;
  return <group>
    {upper > 0.02 && <mesh position={[0, hipY + upper / 2, 0]}><RoundTorsoGeometry args={[width, upper, depth]} opts={BAND_ROUND} />{material}</mesh>}
    <mesh position={[0, hipY, forward - lapDepth / 2]}><RoundTorsoGeometry args={[width, 0.16, lapDepth]} opts={BAND_ROUND} />{material}</mesh>
  </group>;
}

// ------------------------------------------------------------------ round body shapes
export interface RoundOpts {
  /** Fraction of the height used to round the top into the shoulders/neck, and how far it narrows there. */
  topRound: number; topShrink: number;
  /** Same for the bottom edge. */
  botRound: number; botShrink: number;
  /** Pear shape: the waist/belly is a little fuller than the chest. */
  pear: number;
  /** Superellipse exponent of the cross-section (2 = ellipse, higher = squarer). */
  n: number;
  /** Extra roundness pushed out at the front of the tummy only (back stays flat for bags). */
  belly?: number;
  /** A-line: how much wider the bottom is than the top. */
  flare?: number;
}
export const TORSO_ROUND: RoundOpts = { topRound: 0.17, topShrink: 0.5, botRound: 0.08, botShrink: 0.82, pear: 0.015, n: 2.6, belly: 0 };
const bellyAt = (t: number, o: RoundOpts) => (o.belly ?? 0) * Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, (t - 0.05) / 0.8))), 1.3);
/** Strapless tops and short shells: straight across the top, softly rounded edges. */
export const TUBE_ROUND: RoundOpts = { topRound: 0.12, topShrink: 0.9, botRound: 0.1, botShrink: 0.86, pear: 0.015, n: 2.6, belly: 0 };
/** A-line skirt: straight at the waist, gently flared at the hem. */
export const SKIRT_ROUND: RoundOpts = { topRound: 0.12, topShrink: 0.8, botRound: 0.06, botShrink: 0.94, pear: 0, n: 2.4, flare: 0.14 };
export const WRAP_ROUND: RoundOpts = { topRound: 0.04, topShrink: 0.96, botRound: 0.06, botShrink: 0.94, pear: 0, n: 2.4, flare: 0.08 };
export const BAND_ROUND: RoundOpts = { topRound: 0.2, topShrink: 0.94, botRound: 0.2, botShrink: 0.94, pear: 0, n: 2.6 };

/** Half-width / half-depth scale at height fraction t (0 = bottom, 1 = top). */
function roundScale(t: number, o: RoundOpts) {
  let k = (1 + o.pear * Math.sin(Math.PI * Math.min(1, t / 0.7)) - o.pear * 0.6 * Math.max(0, (t - 0.5) / 0.5)) * (1 + (o.flare ?? 0) * Math.pow(1 - t, 1.3));
  if (t > 1 - o.topRound) { const s = (t - (1 - o.topRound)) / o.topRound; k *= o.topShrink + (1 - o.topShrink) * Math.sqrt(Math.max(0, 1 - s * s)); }
  if (t < o.botRound) { const s = (o.botRound - t) / o.botRound; k *= o.botShrink + (1 - o.botShrink) * Math.sqrt(Math.max(0, 1 - s * s)); }
  return k;
}
const se = (c: number, n: number) => Math.sign(c) * Math.pow(Math.abs(c), 2 / n);

/** Distance of the front surface (z) at (x, y) of a round torso of size w×h×d centred on the origin. */
export function roundFrontZ(w: number, h: number, d: number, x: number, y: number, o: RoundOpts = TORSO_ROUND) {
  const k = roundScale(Math.min(1, Math.max(0, (y + h / 2) / h)), o);
  const a = (w / 2) * k, b = (d / 2) * k;
  const u = Math.min(0.999, Math.abs(x) / a);
  const t = Math.min(1, Math.max(0, (y + h / 2) / h));
  const sn = Math.pow(u, o.n / 2), cs = Math.sqrt(Math.max(0, 1 - sn * sn)); // same angle the mesh uses
  return b * Math.pow(1 - Math.pow(u, o.n), 1 / o.n) + bellyAt(t, o) * Math.pow(cs, 1.5);
}

/** A soft, seamless body shape (closed top and bottom) that fits the same w×h×d box as SoftBoxGeometry. */
export function RoundTorsoGeometry({ args, opts = TORSO_ROUND }: { args: [number, number, number]; opts?: RoundOpts }) {
  const [w, h, d] = args;
  const geometry = useMemo(() => {
    const NA = 48, NV = 28;
    const pos: number[] = [], uv: number[] = [], idx: number[] = [];
    for (let i = 0; i <= NV; i++) {
      const t = i / NV, y = -h / 2 + t * h, k = roundScale(t, opts);
      for (let j = 0; j <= NA; j++) {
        const th = Math.PI + (j / NA) * Math.PI * 2; // seam at the back, front at u = 0.5
        const c = Math.cos(th);
        pos.push(se(Math.sin(th), opts.n) * (w / 2) * k, y, se(c, opts.n) * (d / 2) * k + bellyAt(t, opts) * Math.pow(Math.max(0, c), 1.5));
        uv.push(j / NA, t);
      }
    }
    for (let i = 0; i < NV; i++) for (let j = 0; j < NA; j++) {
      const a = i * (NA + 1) + j, b = a + NA + 1;
      idx.push(a, a + 1, b, b, a + 1, b + 1);
    }
    // Caps
    const bot = pos.length / 3; pos.push(0, -h / 2, 0); uv.push(0.5, 0);
    const top = pos.length / 3; pos.push(0, h / 2, 0); uv.push(0.5, 1);
    for (let j = 0; j < NA; j++) { idx.push(bot, j + 1, j); const r = NV * (NA + 1); idx.push(top, r + j, r + j + 1); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx); g.computeVertexNormals();
    return g;
  }, [w, h, d, opts]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <primitive object={geometry} attach="geometry" />;
}

/** A flat print bent onto the curved front of a round torso. */
export function CurvedPrintGeometry({ w, h, d, size, sizeY, cy, lift = 0.004 }: { w: number; h: number; d: number; size: number; sizeY?: number; cy: number; lift?: number }) {
  const geometry = useMemo(() => {
    const g = new THREE.PlaneGeometry(size, sizeY ?? size, 16, 16);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i) + cy; p.setXYZ(i, x, y, roundFrontZ(w, h, d, x, y) + lift); }
    g.computeVertexNormals();
    return g;
  }, [w, h, d, size, sizeY, cy, lift]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <primitive object={geometry} attach="geometry" />;
}

/**
 * Clothing that follows the body: the round torso's own shape (w×h×d) between body heights y0..y1, pushed out by
 * mw (sides) and md (front/back) so it always sits outside the skin — no skin poking through anywhere.
 * Open edges get a small fabric lip that tucks back to the skin; edges at the very top/bottom close over the body.
 * `at` is the mesh's own y position (the geometry is built in body coordinates and shifted by it).
 */
export function BodyShellGeometry({ w, h, d, y0, y1, at = 0, mw = 0.01, md = 0.012, opts = TORSO_ROUND }: { w: number; h: number; d: number; y0: number; y1: number; at?: number; mw?: number; md?: number; opts?: RoundOpts }) {
  const geometry = useMemo(() => {
    const lo = Math.max(y0, -h / 2), hi = Math.min(y1, h / 2);
    const NA = 48, NV = Math.max(4, Math.round(((hi - lo) / h) * 28));
    const pos: number[] = [], uv: number[] = [], idx: number[] = [];
    const ring = (y: number, dw: number, dd: number, v: number) => {
      const t = Math.min(1, Math.max(0, (y + h / 2) / h)), k = roundScale(t, opts), bl = bellyAt(t, opts);
      const start = pos.length / 3;
      for (let j = 0; j <= NA; j++) {
        const th = Math.PI + (j / NA) * Math.PI * 2, c = Math.cos(th);
        pos.push(se(Math.sin(th), opts.n) * ((w / 2) * k + dw), y - at, se(c, opts.n) * ((d / 2) * k + dd) + bl * Math.pow(Math.max(0, c), 1.5));
        uv.push(j / NA, v);
      }
      return start;
    };
    const strip = (r0: number, r1: number) => { for (let j = 0; j < NA; j++) { const a = r0 + j, b = r1 + j; idx.push(a, a + 1, b, b, a + 1, b + 1); } };
    const rings: number[] = [];
    for (let i = 0; i <= NV; i++) rings.push(ring(lo + (i / NV) * (hi - lo), mw, md, i / NV));
    for (let i = 0; i < NV; i++) strip(rings[i], rings[i + 1]);
    const topClosed = hi >= h / 2 - 1e-4, botClosed = lo <= -h / 2 + 1e-4;
    // Top edge
    if (topClosed) {
      const c = pos.length / 3; pos.push(0, h / 2 + md * 0.4 - at, 0); uv.push(0.5, 1);
      for (let j = 0; j < NA; j++) idx.push(c, rings[NV] + j, rings[NV] + j + 1);
    } else {
      const edge = ring(hi, mw, md, 1), inner = ring(hi, 0.001, 0.001, 1);
      strip(edge, inner);
    }
    // Bottom edge
    if (botClosed) {
      const c = pos.length / 3; pos.push(0, -h / 2 - md * 0.4 - at, 0); uv.push(0.5, 0);
      for (let j = 0; j < NA; j++) idx.push(c, rings[0] + j + 1, rings[0] + j);
    } else {
      const edge = ring(lo, mw, md, 0), inner = ring(lo, 0.001, 0.001, 0);
      strip(inner, edge);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx); g.computeVertexNormals();
    return g;
  }, [w, h, d, y0, y1, at, mw, md, opts]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <primitive object={geometry} attach="geometry" />;
}

/**
 * Thin dress / swimsuit straps that hug the round torso over each shoulder (front → over the top → back),
 * instead of straight boxes whose ends stuck out past the body and showed through the arms from the side.
 */
export function ShoulderStraps({ w, h, d, x, width = 0.028, color, from = 0.09 }: { w: number; h: number; d: number; x: number; width?: number; color: string; from?: number }) {
  const geo = useMemo(() => {
    // Highest point of the body at this x: where the shoulder's rounded half-width meets x.
    let yTop = h / 2;
    for (let i = 0; i <= 60; i++) {
      const y = h / 2 - (i / 60) * 0.2, k = roundScale((y + h / 2) / h, TORSO_ROUND);
      if ((w / 2) * k > x + 0.004) { yTop = y; break; }
    }
    const off = 0.011, y0 = h / 2 - from, pts: THREE.Vector3[] = [];
    const N = 10;
    for (let i = 0; i <= N; i++) { const y = y0 + (yTop - y0) * (i / N); pts.push(new THREE.Vector3(0, y, roundFrontZ(w, h, d, x, y) + off)); }
    pts.push(new THREE.Vector3(0, yTop + off, 0));
    for (let i = N; i >= 0; i--) { const y = y0 + (yTop - y0) * (i / N); pts.push(new THREE.Vector3(0, y, -(roundFrontZ(w, h, d, x, y) + off))); }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.009, 8, false);
  }, [w, h, d, x, from]);
  return <group>{[-1, 1].map(s => <mesh key={s} geometry={geo} position={[s * x, 0, 0]} scale={[width / 0.018, 1, 1]}><meshToonMaterial color={color} /></mesh>)}</group>;
}
