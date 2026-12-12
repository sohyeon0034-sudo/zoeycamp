import React, { useMemo } from 'react';
import * as THREE from 'three';
import type { BangStyle } from '../../services/face';

/**
 * Bangs (앞머리), drawn in head-local space (head sphere r 0.22 at the origin, face toward +z).
 * Every fringe is a smooth shell hugging the forehead just outside the skin; all of them end above the brows
 * (y ≈ 0.075) so the face itself never changes.
 */
const R = 0.236;
const at = (phi: number, e: number, r = R) => new THREE.Vector3(r * Math.cos(e) * Math.sin(phi), r * Math.sin(e), r * Math.cos(e) * Math.cos(phi));
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

/** A forehead shell between phi0..phi1 (0 = front), from elevation eTop down to eBot(phi), plus its bottom edge. */
function fringe(phi0: number, phi1: number, eTop: number, eBot: (phi: number) => number, grooves = 26) {
  const NA = 44, NV = 16, pos: number[] = [], idx: number[] = [], edge: THREE.Vector3[] = [];
  for (let i = 0; i <= NA; i++) {
    const phi = phi0 + (i / NA) * (phi1 - phi0), eb = eBot(phi);
    for (let j = 0; j <= NV; j++) {
      const v = j / NV, e = eTop + (eb - eTop) * v;
      // A little volume in the middle, strand grooves, and the ends tucking in toward the forehead.
      const r = R + 0.007 * Math.sin(Math.PI * Math.min(1, v * 1.2)) + 0.0018 * Math.cos(phi * grooves) - 0.008 * Math.pow(v, 3);
      const p = at(phi, e, r); pos.push(p.x, p.y, p.z);
      if (j === NV) edge.push(p);
    }
  }
  for (let i = 0; i < NA; i++) for (let j = 0; j < NV; j++) {
    const a = i * (NV + 1) + j, b = a + NV + 1;
    idx.push(a, a + 1, b, a + 1, b + 1, b); // faces outward
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx); g.computeVertexNormals();
  return { g, edge };
}

function Shell({ geo, edge, color, rim = 0.008 }: { geo: THREE.BufferGeometry; edge: THREE.Vector3[]; color: string; rim?: number }) {
  const rimGeo = useMemo(() => rim > 0 ? new THREE.TubeGeometry(new THREE.CatmullRomCurve3(edge), 64, rim, 6, false) : null, [edge, rim]);
  return <group>
    <mesh geometry={geo}><meshToonMaterial color={color} side={THREE.DoubleSide} /></mesh>
    {rimGeo && <mesh geometry={rimGeo}><meshToonMaterial color={color} /></mesh>}
  </group>;
}

export default function Bangs({ style, color }: { style: BangStyle; color: string }) {
  const parts = useMemo(() => {
    switch (style) {
      case 'straight': return [fringe(-1.05, 1.05, 0.98, phi => 0.34 + 0.06 * phi * phi)];
      case 'side': return [fringe(-1.15, 1.0, 0.98, phi => {
        // Long on one side (sweeping past the temple), lifting toward the part on the other.
        const k = clamp01((phi + 1.15) / 2.15);
        return 0.3 + 0.62 * Math.pow(k, 1.8) - 0.1 * Math.max(0, -phi - 0.7);
      }, 18)];
      case 'part55': return [
        fringe(0.03, 1.15, 1.1, phi => 1.0 - 0.64 * Math.pow(clamp01((phi - 0.03) / 0.6), 0.5) + 0.06 * clamp01((phi - 0.7) / 0.45), 16),
        fringe(-1.15, -0.03, 1.1, phi => 1.0 - 0.64 * Math.pow(clamp01((-phi - 0.03) / 0.6), 0.5) + 0.06 * clamp01((-phi - 0.7) / 0.45), 16),
      ];
      case 'perm': return [fringe(-0.98, 0.98, 0.98, phi => 0.44 + 0.04 * phi * phi)];
      default: return [];
    }
  }, [style]);

  // See-through bangs: a few thin strands with gaps.
  const strands = useMemo(() => style !== 'see' ? [] : Array.from({ length: 11 }, (_, i) => {
    const phi = -0.82 + (i / 10) * 1.64, bend = (phi > 0 ? 1 : -1) * 0.04;
    const pts = [0.98, 0.78, 0.58, 0.44, 0.35].map((e, k) => at(phi + bend * (k / 4), e, R + 0.006 - 0.004 * (k / 4)));
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.0065, 6, false);
  }), [style]);

  // Perm: bouncy little curls along the fringe edge.
  const curls = useMemo(() => style !== 'perm' ? [] : Array.from({ length: 8 }, (_, i) => {
    const phi = -0.84 + (i / 7) * 1.68;
    return { p: at(phi, 0.44 + 0.04 * phi * phi - 0.035, R + 0.012), phi, r: 0.028 + (i % 2) * 0.005 };
  }), [style]);

  if (style === 'none') return null;
  if (style === 'antenna') return <group>
    {[-1, 1].map(s => <mesh key={s} position={[s * 0.03, 0.08, 0.18]} rotation={[0.1, 0, -s * 0.08]}>
      <cylinderGeometry args={[0.012, 0.016, 0.16, 8]} /><meshToonMaterial color={color} />
    </mesh>)}
  </group>;
  if (style === 'slick') {
    // Slicked back with a neat bun: no fringe at all, smooth comb lines and a round bun on the crown.
    return <group>
      <mesh position={[0, 0.29, -0.1]}><sphereGeometry args={[0.085, 24, 18]} /><meshToonMaterial color={color} /></mesh>
      <mesh position={[0, 0.235, -0.075]} rotation={[-0.45, 0, 0]}><torusGeometry args={[0.055, 0.012, 8, 24]} /><meshToonMaterial color={new THREE.Color(color).multiplyScalar(0.65).getStyle()} /></mesh>
    </group>;
  }
  return <group>
    {parts.map((p, i) => <Shell key={i} geo={p.g} edge={p.edge} color={color} rim={style === 'perm' ? 0 : 0.008} />)}
    {strands.map((g, i) => <mesh key={i} geometry={g}><meshToonMaterial color={color} /></mesh>)}
    {curls.map((c, i) => <mesh key={i} position={c.p} rotation={[0, c.phi, 0]}><torusGeometry args={[c.r, 0.011, 8, 16]} /><meshToonMaterial color={color} /></mesh>)}
  </group>;
}
