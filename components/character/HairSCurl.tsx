import React, { useMemo } from 'react';
import * as THREE from 'three';

/**
 * Collarbone-length S-curl perm (중단발 S컬): soft strands fall around the back and sides of the head in a gentle
 * S wave and flip into a loose curl at the ends. Head-local coordinates (head radius ≈ 0.22, chin ≈ -0.22).
 *
 * Each strand starts up at the crown and follows the skull (the base hair cap: centre C, radius ≈ 0.235) before
 * it falls, so there is no visible seam where the strands begin. `calm` is the sleek version: thinner strands
 * laid closer to the head, almost no wave and ends that tuck softly inward.
 */
const C = new THREE.Vector3(0, 0.05, -0.05);

export function SCurlHair({ color, calm = false }: { color: string; calm?: boolean }) {
  const strands = useMemo(() => {
    const list: { geo: THREE.TubeGeometry; end: THREE.Vector3; thick: number }[] = [];
    const N = calm ? 31 : 23;
    const Rs = calm ? 0.236 : 0.242;
    for (let i = 0; i < N; i++) {
      // Fan from the left cheek, round the back, to the right cheek (never across the face).
      const a = -2.05 + (i / (N - 1)) * 4.1; // angle around the head, 0 = straight back
      const hx = Math.sin(a), hz = -Math.cos(a);
      const front = Math.abs(a) > 1.5; // strands beside the face sit a little shorter
      const len = (front ? 0.36 : 0.42) - (calm ? 0.02 : 0);
      const pts: THREE.Vector3[] = [];
      // 1) Over the skull, from near the crown down to ear level.
      const e0 = front ? 0.75 : 1.05;
      for (let k = 0; k <= 5; k++) {
        const e = e0 * (1 - k / 5);
        pts.push(new THREE.Vector3(hx * Math.cos(e) * Rs, C.y + Math.sin(e) * Rs, C.z + hz * Math.cos(e) * Rs));
      }
      // 2) The fall: a soft S wave, ending in a curl.
      for (let k = 1; k <= 9; k++) {
        const u = k / 9;
        const y = C.y - u * len;
        const amp = calm ? 0.006 : 0.026;
        const s = Math.sin(u * Math.PI * (calm ? 1.1 : 2) + (i % 2) * 0.6) * amp * Math.min(1, u * 1.6);
        const flip = u > 0.78 ? (u - 0.78) * (calm ? -0.12 : (i % 2 ? 0.18 : -0.12)) : 0;
        const r = Rs + u * (calm ? 0.004 : 0.018) + s + flip;
        pts.push(new THREE.Vector3(hx * r * (calm ? 1 : 1.02), y + (u > 0.85 ? (u - 0.85) * (calm ? 0.12 : 0.25) : 0), C.z + hz * r * (calm ? 0.95 : 0.92)));
      }
      const thick = (calm ? 0.034 : 0.05) - Math.abs(Math.sin(i * 2.3)) * (calm ? 0.004 : 0.008);
      const curve = new THREE.CatmullRomCurve3(pts);
      list.push({ geo: new THREE.TubeGeometry(curve, 40, thick, 8, false), end: curve.getPoint(1), thick });
    }
    return list;
  }, [calm]);
  const mat = useMemo(() => new THREE.MeshToonMaterial({ color }), [color]);
  return <group>
    {/* Crown: the same cap the strands start from */}
    <mesh position={[C.x, C.y + 0.01, C.z]} scale={calm ? [1.0, 0.98, 1.0] : [1.05, 0.95, 1.03]} material={mat}><sphereGeometry args={[calm ? 0.236 : 0.24, 32, 24]} /></mesh>
    {/* Fill behind the strands so no gaps show at the nape (kept slim for the calm cut) */}
    <mesh position={[0, -0.1, calm ? -0.12 : -0.13]} scale={calm ? [0.98, 1.05, 0.6] : [1.05, 1.05, 0.75]} material={mat}><sphereGeometry args={[0.21, 24, 18]} /></mesh>
    {strands.map((s, i) => <mesh key={i} geometry={s.geo} material={mat} />)}
    {/* Rounded ends */}
    {strands.map((s, i) => <mesh key={`e${i}`} position={s.end} material={mat}><sphereGeometry args={[s.thick * 0.95, 10, 8]} /></mesh>)}
  </group>;
}
