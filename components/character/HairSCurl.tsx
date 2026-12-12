import React, { useMemo } from 'react';
import * as THREE from 'three';

/**
 * Collarbone-length S-curl perm (중단발 S컬): soft strands fall around the back and sides of the head in a gentle
 * S wave and flip into a loose curl at the ends. Head-local coordinates (head radius ≈ 0.25, chin ≈ -0.25).
 */
export function SCurlHair({ color, calm = false }: { color: string; calm?: boolean }) {
  const strands = useMemo(() => {
    const list: THREE.TubeGeometry[] = [];
    const N = 23;
    for (let i = 0; i < N; i++) {
      // Fan from the left cheek, round the back, to the right cheek (never across the face).
      const a = -2.05 + (i / (N - 1)) * 4.1; // angle around the head, 0 = straight back
      const side = Math.sin(a), back = -Math.cos(a);
      const front = Math.abs(a) > 1.5; // strands beside the face sit a little shorter
      const len = front ? 0.34 : 0.4;
      const pts: THREE.Vector3[] = [];
      for (let k = 0; k <= 9; k++) {
        const u = k / 9;
        const y = 0.08 - u * len;
        // Radius hugs the skull at the top, then the S wave swings in and out, ending in an outward flip.
        const s = Math.sin(u * Math.PI * (calm ? 1.3 : 2) + (i % 2) * 0.6) * (calm ? 0.012 : 0.026) * Math.min(1, u * 1.6);
        // Ends curl alternately in and out (the S-curl's soft C at the tips), without fanning out sideways.
        const flip = u > 0.78 ? (u - 0.78) * (calm ? -0.1 : (i % 2 ? 0.18 : -0.12)) : 0;
        const r = 0.245 + u * 0.018 + s + flip;
        pts.push(new THREE.Vector3(side * r * 1.02, y + (u > 0.85 ? (u - 0.85) * 0.25 : 0), back * r * 0.92 - 0.06));
      }
      const thick = 0.05 - Math.abs(Math.sin(i * 2.3)) * 0.008;
      list.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 28, thick, 8, false));
    }
    return list;
  }, [calm]);
  const mat = useMemo(() => new THREE.MeshToonMaterial({ color }), [color]);
  return <group>
    {/* Crown and back volume */}
    <mesh position={[0, 0.1, -0.07]} scale={[1.07, 0.85, 1.02]} material={mat}><sphereGeometry args={[0.23, 20, 16]} /></mesh>
    <mesh position={[0, -0.08, -0.13]} scale={[1.05, 1.05, 0.75]} material={mat}><sphereGeometry args={[0.22, 18, 14]} /></mesh>
    {strands.map((g, i) => <mesh key={i} geometry={g} material={mat} />)}
    {/* Rounded curl ends, slightly darker underneath for depth */}
    {strands.map((g, i) => { const p = g.parameters.path.getPoint(1); return <mesh key={`e${i}`} position={p} material={mat}><sphereGeometry args={[0.046, 10, 8]} /></mesh>; })}
  </group>;
}
