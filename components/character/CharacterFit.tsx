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
  const curve = useMemo(() => new THREE.CatmullRomCurve3(Array.from({ length: 64 }, (_, i) => necklacePoint(i / 64 * Math.PI * 2, halfWidth, halfDepth, 0.15)), true), [halfWidth, halfDepth]);
  return <group>
    <mesh><tubeGeometry args={[curve, 80, 0.005, 6, true]} /><meshStandardMaterial color="#957256" roughness={0.65} /></mesh>
    <mesh position={[0, -0.18, halfDepth + 0.012]} scale={[1, 0.8, 0.32]}>
      <sphereGeometry args={[0.038, 16, 12]} /><meshStandardMaterial color="#fff2dc" roughness={0.4} />
    </mesh>
  </group>;
}
