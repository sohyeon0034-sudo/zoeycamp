import React, { useMemo } from 'react';
import * as THREE from 'three';

/**
 * Collarbone-length S-curl perm (중단발 S컬). Head-local coordinates (head radius ≈ 0.22).
 *
 * Normal: soft strands fall around the back and sides in an S wave and flip at the ends.
 * Calm (차분한): one smooth hair shell like a clay figure — it wraps the skull from the crown, has a
 * side-swept fringe on the forehead, shallow strand grooves, and ends that curl softly inward.
 */
const C = new THREE.Vector3(0, 0.05, -0.05);
const ss = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** Keep the hair just outside the head sphere (radius 0.22 at the origin) so it never sinks into the face. */
const clear = (p: THREE.Vector3) => { const d = p.length(); if (p.y > -0.24 && d < 0.236) p.multiplyScalar(0.236 / Math.max(d, 1e-4)); return p; };

export interface ShellOpts {
  /** How far the hair falls below ear level. */
  L: number;
  /** Forehead hairline (elevation in radians) and how much it slants to one side. */
  fringe: number; skew: number;
  /** How much the ends curl inward. */
  curl: number;
  /** Thickness of the rolled edge along the ends. */
  rim: number;
  /** Columns within this angle of the back fall full length (wider = hair also falls beside the cheeks). */
  full: number;
}
export const CALM_SHELL: ShellOpts = { L: 0.36, fringe: 0.32, skew: 0.1, curl: 0.05, rim: 0.02, full: 2.05 };
/** Straight long hair: falls past the shoulders, hairline matches the original cap (y ≈ 0.14). */
/** Chin-length bob: falls beside the cheeks and turns under at the ends. */
export const BOB_SHELL: ShellOpts = { L: 0.27, fringe: 0.38, skew: 0, curl: 0.04, rim: 0.02, full: 2.1 };
/** Boys' short cut: tidy back and sides ending around the ears. */
export const SHORT_SHELL: ShellOpts = { L: 0.07, fringe: 0.38, skew: 0, curl: 0.01, rim: 0.014, full: 1.3 };
/** Sleek pixie: close at the nape, no fringe. */
export const PIXIE_SHELL: ShellOpts = { L: 0.17, fringe: 0.45, skew: 0, curl: 0.006, rim: 0.012, full: 1.72 };
export const LONG_SHELL: ShellOpts = { L: 0.58, fringe: 0.38, skew: 0, curl: 0.018, rim: 0.016, full: 1.45 };

function useHairShell(o: ShellOpts) {
  return useMemo(() => {
    const NA = 96, NV = 52, R = 0.247, L = o.L;
    const arc = R * Math.PI / 2;
    const cols: THREE.Vector3[][] = [];
    for (let i = 0; i <= NA; i++) {
      // a: 0 = back of the head, ±π = the face.
      const a = -Math.PI + (i / NA) * Math.PI * 2;
      const hx = Math.sin(a), hz = -Math.cos(a);
      const toFace = Math.abs(a); // π at the centre of the face
      // Fringe: side-swept — it comes down near the brow on one side and lifts toward the part on the other.
      const phi = a > 0 ? Math.PI - a : -(Math.PI + a); // -0.9..0.9 across the forehead
      // Kept well above the brows so the face looks exactly as before.
      const fringeE = o.fringe + o.skew * Math.max(-1, Math.min(1, phi / 0.9));
      // Columns beside the cheeks fall full length; toward the face they end at the fringe line.
      const k = ss(o.full, Math.max(o.full + 0.5, 2.55), toFace); // 0 = full length, 1 = fringe only
      const fullLen = arc + L * (1 - 0.12 * ss(1.4, 2.05, toFace));
      const fringeLen = R * (Math.PI / 2 - fringeE);
      const S = fullLen * (1 - k) + fringeLen * k;
      const groove = Math.cos(a * 16) * 0.0045;
      const col: THREE.Vector3[] = [];
      for (let j = 0; j <= NV; j++) {
        const s = (j / NV) * S;
        if (s <= arc) {
          const e = Math.PI / 2 - s / R;
          // A touch of volume over the crown, grooves growing toward the sides.
          const r = R + 0.006 * Math.sin(Math.min(1, s / arc) * Math.PI) + groove * Math.min(1, s / arc);
          // The fringe sits a little proud of the forehead.
          const lift = k * ss(arc * 0.4, arc, s) * 0.012;
          col.push(clear(new THREE.Vector3(hx * Math.cos(e) * (r + lift), C.y + Math.sin(e) * (r + lift), C.z + hz * Math.cos(e) * (r + lift))));
        } else {
          const u = (s - arc) / L;
          // Fall straight with a slight belly, then curl the ends inward and a little up.
          const curl = ss(0.7, 1, u);
          const r = R + groove + 0.016 * Math.sin(Math.PI * Math.min(1, u * 1.1)) - curl * o.curl;
          const y = C.y - u * L + curl * o.curl * 0.7;
          col.push(clear(new THREE.Vector3(hx * r, y, C.z + hz * r * 0.96)));
        }
      }
      cols.push(col);
    }
    const pos: number[] = [], idx: number[] = [];
    cols.forEach(col => col.forEach(p => pos.push(p.x, p.y, p.z)));
    for (let i = 0; i < NA; i++) for (let j = 0; j < NV; j++) {
      const a = i * (NV + 1) + j, b = (i + 1) * (NV + 1) + j;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    // Rolled edge along the curled ends (sides and back only), so the shell reads as thick hair.
    const edge = cols.filter((_, i) => { const a = Math.abs(-Math.PI + (i / NA) * Math.PI * 2); return a < o.full + 0.05; }).map(c => c[c.length - 1]);
    const rim = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(edge), 120, o.rim, 8, false);
    return { shell: g, rim, rimEnds: [edge[0], edge[edge.length - 1]] };
  }, [o]);
}

/** One smooth hair shell (no seams): wraps the skull from the crown and falls to the given length. */
export function HairShell({ color, opts }: { color: string; opts: ShellOpts }) {
  const { shell, rim, rimEnds } = useHairShell(opts);
  const mat = useMemo(() => new THREE.MeshToonMaterial({ color, side: THREE.DoubleSide }), [color]);
  return <group>
    <mesh geometry={shell} material={mat} />
    <mesh geometry={rim} material={mat} />
    {rimEnds.map((p, i) => <mesh key={i} position={p} material={mat}><sphereGeometry args={[opts.rim, 10, 8]} /></mesh>)}
  </group>;
}

export function SCurlHair({ color, calm = false }: { color: string; calm?: boolean }) {
  const strands = useMemo(() => {
    if (calm) return [];
    const list: { geo: THREE.TubeGeometry; end: THREE.Vector3; thick: number }[] = [];
    const N = 23, Rs = 0.242;
    for (let i = 0; i < N; i++) {
      const a = -2.05 + (i / (N - 1)) * 4.1;
      const hx = Math.sin(a), hz = -Math.cos(a);
      const front = Math.abs(a) > 1.5;
      const len = front ? 0.36 : 0.42;
      const pts: THREE.Vector3[] = [];
      // Over the skull from near the crown, so the strands have no visible start.
      const e0 = front ? 0.75 : 1.05;
      for (let k = 0; k <= 5; k++) { const e = e0 * (1 - k / 5); pts.push(new THREE.Vector3(hx * Math.cos(e) * Rs, C.y + Math.sin(e) * Rs, C.z + hz * Math.cos(e) * Rs)); }
      for (let k = 1; k <= 9; k++) {
        const u = k / 9, y = C.y - u * len;
        const s = Math.sin(u * Math.PI * 2 + (i % 2) * 0.6) * 0.026 * Math.min(1, u * 1.6);
        const flip = u > 0.78 ? (u - 0.78) * (i % 2 ? 0.18 : -0.12) : 0;
        const r = Rs + u * 0.018 + s + flip;
        pts.push(new THREE.Vector3(hx * r * 1.02, y + (u > 0.85 ? (u - 0.85) * 0.25 : 0), C.z + hz * r * 0.92));
      }
      const thick = 0.05 - Math.abs(Math.sin(i * 2.3)) * 0.008;
      const curve = new THREE.CatmullRomCurve3(pts);
      list.push({ geo: new THREE.TubeGeometry(curve, 40, thick, 8, false), end: curve.getPoint(1), thick });
    }
    return list;
  }, [calm]);
  const mat = useMemo(() => new THREE.MeshToonMaterial({ color }), [color]);
  if (calm) return <HairShell color={color} opts={CALM_SHELL} />;
  return <group>
    <mesh position={[C.x, C.y + 0.01, C.z]} scale={[1.05, 0.95, 1.03]} material={mat}><sphereGeometry args={[0.24, 32, 24]} /></mesh>
    <mesh position={[0, -0.1, -0.13]} scale={[1.05, 1.05, 0.75]} material={mat}><sphereGeometry args={[0.21, 24, 18]} /></mesh>
    {strands.map((s, i) => <mesh key={i} geometry={s.geo} material={mat} />)}
    {strands.map((s, i) => <mesh key={`e${i}`} position={s.end} material={mat}><sphereGeometry args={[s.thick * 0.95, 10, 8]} /></mesh>)}
  </group>;
}

/**
 * Ponytail: one smooth tapered tail from a hair tie at the back of the head — it swings out, falls and
 * flicks up a little at the tip. Built as a single tube whose radius tapers, so there are no lumps or seams.
 */
export function Ponytail({ color, tie }: { color: string; tie: string }) {
  const { geo, tip, root } = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.14, -0.255), new THREE.Vector3(0, 0.12, -0.33), new THREE.Vector3(0, 0.04, -0.385),
      new THREE.Vector3(0, -0.08, -0.395), new THREE.Vector3(0, -0.2, -0.37), new THREE.Vector3(0, -0.29, -0.33), new THREE.Vector3(0, -0.32, -0.29),
    ]);
    const segs = 60, rad = 12, base = 0.08;
    const geo = new THREE.TubeGeometry(curve, segs, base, rad, false);
    const pos = geo.attributes.position, c = new THREE.Vector3(), v = new THREE.Vector3();
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      // Narrow at the tie, full just after, then tapering to a soft point.
      const r = (0.055 + 0.03 * Math.sin(Math.min(1, t * 2.2) * Math.PI / 2)) * (1 - 0.72 * Math.pow(t, 1.4));
      curve.getPointAt(t, c);
      for (let j = 0; j <= rad; j++) {
        const k = i * (rad + 1) + j;
        v.fromBufferAttribute(pos, k).sub(c).multiplyScalar(r / base).add(c);
        pos.setXYZ(k, v.x, v.y, v.z);
      }
    }
    geo.computeVertexNormals();
    return { geo, tip: curve.getPointAt(1), root: curve.getPointAt(0.04) };
  }, []);
  const mat = useMemo(() => new THREE.MeshToonMaterial({ color }), [color]);
  return <group>
    <mesh geometry={geo} material={mat} />
    <mesh position={tip} material={mat}><sphereGeometry args={[0.022, 10, 8]} /></mesh>
    <mesh position={[0, 0.14, -0.25]} material={mat}><sphereGeometry args={[0.056, 14, 10]} /></mesh>
    <mesh position={root} rotation={[0.25, 0, 0]}><torusGeometry args={[0.056, 0.016, 10, 24]} /><meshToonMaterial color={tie} /></mesh>
  </group>;
}

/** Top bun: a twisted bun on the crown that grows out of the hair (no seam), with a tie at its base. */
export function TopBun({ color, tie }: { color: string; tie: string }) {
  const mat = useMemo(() => new THREE.MeshToonMaterial({ color }), [color]);
  const groove = useMemo(() => new THREE.MeshToonMaterial({ color: new THREE.Color(color).multiplyScalar(0.82) }), [color]);
  return <group position={[0, 0, -0.06]}>
    {/* Gathered base that blends from the cap into the bun */}
    <mesh position={[0, 0.25, 0]} material={mat}><cylinderGeometry args={[0.07, 0.11, 0.06, 24]} /></mesh>
    <mesh position={[0, 0.27, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.072, 0.013, 10, 28]} /><meshToonMaterial color={tie} /></mesh>
    {/* The bun, with a spiral twist */}
    <mesh position={[0, 0.34, 0]} scale={[1, 0.82, 1]} material={mat}><sphereGeometry args={[0.12, 28, 20]} /></mesh>
    {[0, 1, 2].map(i => <mesh key={i} position={[0, 0.34 + (i - 1) * 0.03, 0]} rotation={[Math.PI / 2 + 0.25, 0, i * 2.1]} scale={[1, 1, 0.82]} material={groove}><torusGeometry args={[0.112 - Math.abs(i - 1) * 0.025, 0.006, 6, 32, Math.PI * 1.3]} /></mesh>)}
  </group>;
}
