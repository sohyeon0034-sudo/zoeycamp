import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { gust, flutter } from '../services/wind';

/**
 * Smooth clay-toy trees and fruit (style concepts 19 & 20): every canopy is ONE continuous soft shape
 * (rounded tiered cones, eggs, domes) on a straight tapered trunk, instead of clusters of balls.
 */

const mat = (color: string, rough = 0.75) => <meshStandardMaterial color={color} roughness={rough} />;

/** Soft cone tier with a rounded, slightly bulging lip — like a pressed clay pine layer. */
function tierGeometry(r: number, h: number, tip: boolean) {
  const pts = [
    [0, 0], [r * 0.82, 0], [r * 0.97, h * 0.03], [r, h * 0.09], [r * 0.95, h * 0.17], [r * 0.78, h * 0.34],
    [r * 0.55, h * 0.56], [r * 0.32, h * 0.77], tip ? [r * 0.14, h * 0.93] : [r * 0.2, h * 0.88], tip ? [r * 0.05, h * 0.99] : [r * 0.1, h * 0.95], [0, tip ? h : h * 0.97],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const g = new THREE.LatheGeometry(pts, 32);
  g.computeVertexNormals();
  return g;
}

function Trunk({ h, r, color }: { h: number; r: number; color: string }) {
  return <group>
    <mesh position={[0, h / 2, 0]} castShadow><cylinderGeometry args={[r * 0.8, r, h, 14]} />{mat(color, 0.85)}</mesh>
    {/* Soft flared foot */}
    <mesh position={[0, 0.03, 0]} scale={[1, 0.35, 1]}><sphereGeometry args={[r * 1.15, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />{mat(color, 0.85)}</mesh>
  </group>;
}

export const PINE_COLORS = ['#7fcf4e', '#5fb84e', '#f1d36a'];

/** Three stacked rounded tiers on a stubby trunk. */
export function SmoothPine({ color = PINE_COLORS[1], trunk = '#b97a45' }: { color?: string; trunk?: string }) {
  const tiers = useMemo(() => [
    { y: 0.45, r: 0.72, h: 0.8, tip: false },
    { y: 0.92, r: 0.58, h: 0.7, tip: false },
    { y: 1.34, r: 0.42, h: 0.72, tip: true },
  ].map(t => ({ ...t, g: tierGeometry(t.r, t.h, t.tip) })), []);
  return <group>
    <Trunk h={0.55} r={0.13} color={trunk} />
    {tiers.map((t, i) => <mesh key={i} geometry={t.g} position={[0, t.y, 0]} castShadow>{mat(color, 0.7)}</mesh>)}
  </group>;
}

/** Egg-shaped canopy (tall) or round lollipop canopy on a straight trunk. */
export function SmoothRoundTree({ color = '#7fcf5a', trunk = '#b97a45', shape = 'egg', size = 1 }: { color?: string; trunk?: string; shape?: 'egg' | 'round'; size?: number }) {
  const egg = shape === 'egg';
  const cy = egg ? 1.38 : 1.25;
  return <group scale={size}>
    <Trunk h={cy - 0.2} r={0.11} color={trunk} />
    <mesh position={[0, cy, 0]} scale={egg ? [0.6, 0.82, 0.6] : [0.68, 0.6, 0.68]} castShadow>
      <sphereGeometry args={[1, 32, 24]} />{mat(color, 0.7)}
    </mesh>
  </group>;
}

/** Clay coconut palm: banded tapered trunk with a gentle curve and an umbrella of broad drooping leaves. */
export function SmoothPalm({ height = 3.2, lean = 0.3, seed = 0 }: { height?: number; lean?: number; seed?: number }) {
  const crown = useRef<THREE.Group>(null);
  const leaves = useRef<THREE.Mesh[]>([]);
  const phase = useMemo(() => seed * 1.7 + 0.5, [seed]);
  const segs = useMemo(() => {
    const n = 7, len = height / n;
    const out: Array<{ pos: THREE.Vector3; tilt: number; r: number; len: number }> = [];
    const p = new THREE.Vector3();
    for (let i = 0; i < n; i++) {
      const tilt = lean * Math.pow((i + 0.5) / n, 1.4);
      const dir = new THREE.Vector3(Math.sin(tilt), Math.cos(tilt), 0);
      out.push({ pos: p.clone(), tilt, r: 0.22 - i * 0.014, len });
      p.addScaledVector(dir, len);
    }
    return { out, top: p.clone(), topTilt: lean };
  }, [height, lean]);
  // One broad leaf: a cupped, arching blade that widens in the middle and droops to a soft tip.
  const leaf = useMemo(() => {
    const g = new THREE.PlaneGeometry(1, 1, 10, 18);
    const pos = g.attributes.position;
    for (let k = 0; k < pos.count; k++) {
      const u = pos.getX(k), v = pos.getY(k) + 0.5; // u: across (-0.5..0.5), v: along (0..1)
      const w = 0.05 + 0.4 * Math.pow(Math.sin(Math.PI * Math.min(1, v * 0.95 + 0.05)), 0.8);
      const x = u * 2 * w;
      const z = v * 1.35;
      const y = 0.35 * v - 1.0 * v * v - 0.55 * x * x;
      pos.setXYZ(k, x, y, z);
    }
    g.computeVertexNormals();
    return g;
  }, []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime, g = gust(t + phase * 0.15);
    if (crown.current) { crown.current.rotation.z = -segs.topTilt * 0.5 + Math.sin(t * 0.8 + phase) * 0.025 - g * 0.1; crown.current.rotation.x = g * 0.04 * Math.sin(t * 2 + phase); }
    leaves.current.forEach((m, i) => { if (m) m.rotation.x = (i % 2 ? -0.12 : 0.05) + flutter(t + phase * 0.15, i * 1.7) * 0.18 - gust(t + phase * 0.15) * 0.08 * Math.cos(i * 0.785); });
  });
  return <group>
    {segs.out.map((s, i) => <group key={i} position={s.pos} rotation={[0, 0, -s.tilt]}>
      {/* Each band is wider at its top lip, like stacked clay rings */}
      <mesh position={[0, s.len / 2, 0]} castShadow><cylinderGeometry args={[s.r * 1.08, s.r * 0.9, s.len * 1.02, 16]} />{mat(i % 2 ? '#d98a45' : '#e39a55', 0.8)}</mesh>
      <mesh position={[0, s.len - 0.02, 0]} scale={[1, 0.4, 1]}><sphereGeometry args={[s.r * 1.1, 16, 8]} />{mat('#e9a764', 0.8)}</mesh>
    </group>)}
    <group ref={crown} position={segs.top}>
      {[[0.14, -0.12, 0.1], [-0.13, -0.14, 0.08], [0.0, -0.16, -0.15]].map((p, i) => <mesh key={i} position={p as [number, number, number]}><sphereGeometry args={[0.13, 16, 12]} />{mat('#8a5a34', 0.6)}</mesh>)}
      {Array.from({ length: 8 }, (_, i) => <group key={i} rotation={[0, (i / 8) * Math.PI * 2 + 0.2, 0]}>
        <mesh ref={el => { if (el) leaves.current[i] = el; }} geometry={leaf} position={[0, 0.06, 0.05]} rotation={[i % 2 ? -0.12 : 0.05, 0, 0]} castShadow>
          <meshStandardMaterial color={i % 2 ? '#5db552' : '#6cc35e'} roughness={0.7} side={THREE.DoubleSide} />
        </mesh>
      </group>)}
    </group>
  </group>;
}

/** Clay-toy fruit, stem up, sized ~0.11 radius. */
export function ToyFruit({ kind, color }: { kind: string; color?: string }) {
  const leaf = <mesh position={[0.045, 0.115, 0]} rotation={[0, 0, -0.9]} scale={[1, 0.3, 0.55]}><sphereGeometry args={[0.055, 10, 8]} />{mat('#4fae4a', 0.6)}</mesh>;
  const stem = <mesh position={[0, 0.11, 0]}><cylinderGeometry args={[0.008, 0.01, 0.05, 6]} />{mat('#7a5230')}</mesh>;
  switch (kind) {
    case 'cherry':
      return <group>
        {[-1, 1].map(s => <group key={s}>
          <mesh position={[s * 0.045, -0.02, 0]}><sphereGeometry args={[0.06, 16, 12]} />{mat(color ?? '#e8323c', 0.35)}</mesh>
          <mesh position={[s * 0.022, 0.06, 0]} rotation={[0, 0, s * -0.35]}><cylinderGeometry args={[0.006, 0.006, 0.15, 6]} />{mat('#4f8a3a')}</mesh>
        </group>)}
        <mesh position={[0.035, 0.14, 0]} rotation={[0, 0, -0.7]} scale={[1, 0.3, 0.55]}><sphereGeometry args={[0.05, 10, 8]} />{mat('#4fae4a', 0.6)}</mesh>
      </group>;
    case 'lemon':
      return <group>
        <mesh scale={[1, 1.25, 1]}><sphereGeometry args={[0.095, 18, 14]} />{mat(color ?? '#ffe14d', 0.5)}</mesh>
        {[-1, 1].map(s => <mesh key={s} position={[0, s * 0.118, 0]} scale={[1, 0.8, 1]}><sphereGeometry args={[0.025, 8, 6]} />{mat(color ?? '#ffe14d', 0.5)}</mesh>)}
        {stem}{leaf}
      </group>;
    case 'lime':
      return <group>
        <mesh scale={[1, 1.1, 1]}><sphereGeometry args={[0.095, 18, 14]} />{mat(color ?? '#8fd14f', 0.5)}</mesh>
        {stem}{leaf}
      </group>;
    default: // orange and generic round fruit
      return <group>
        <mesh scale={[1, 0.95, 1]}><sphereGeometry args={[0.105, 18, 14]} />{mat(color ?? '#ff9a2e', 0.55)}</mesh>
        {stem}{leaf}
      </group>;
  }
}
