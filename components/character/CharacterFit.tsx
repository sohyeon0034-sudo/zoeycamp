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
export function Hem({ color, map, width, depth, topY, hipY, below, legLength, mode }: {
  color: string; map?: THREE.Texture; width: number; depth: number; topY: number; hipY: number; below: number; legLength: number; mode: LegMode;
}) {
  const material = <meshToonMaterial color={color} map={map} polygonOffset polygonOffsetFactor={-1} polygonOffsetUnits={-1} />;
  if (mode === 'cross') {
    // Cross-legged: the skirt pools in a wide soft circle over the folded legs, like sitting on a cushion.
    const upper = topY - hipY;
    const r = Math.max(width, legLength * 1.15);
    return <group>
      {upper > 0.02 && <mesh position={[0, hipY + upper / 2, 0]}><SoftBoxGeometry args={[width, upper, depth]} />{material}</mesh>}
      <mesh position={[0, hipY - 0.02, 0.06]} scale={[1, 0.32, 0.8]}><sphereGeometry args={[r, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />{material}</mesh>
      <mesh position={[0, hipY - 0.02, 0.06]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 0.8, 1]}><circleGeometry args={[r, 24]} />{material}</mesh>
    </group>;
  }
  if (mode !== 'seated') {
    const drop = mode === 'active' ? Math.min(below, 0.05) : below;
    const height = topY - hipY + drop;
    return <mesh position={[0, topY - height / 2, 0]}><SoftBoxGeometry args={[width, height, depth]} />{material}</mesh>;
  }
  const upper = topY - hipY;
  const forward = Math.min(below + 0.08, legLength - 0.06);
  const lapDepth = depth / 2 + forward;
  return <group>
    {upper > 0.02 && <mesh position={[0, hipY + upper / 2, 0]}><SoftBoxGeometry args={[width, upper, depth]} />{material}</mesh>}
    <mesh position={[0, hipY, forward - lapDepth / 2]}><SoftBoxGeometry args={[width, 0.16, lapDepth]} />{material}</mesh>
  </group>;
}
