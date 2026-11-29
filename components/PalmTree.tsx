import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

/**
 * Coconut palm: a gently curving, tapering ringed trunk, a coconut cluster, and arching
 * fronds built from three bending segments each, swaying a little in the breeze.
 */
export default function PalmTree({ height = 3.2, lean = 0.35, seed = 0 }: { height?: number; lean?: number; seed?: number }) {
  const crown = useRef<THREE.Group>(null);
  const fronds = useRef<THREE.Group[]>([]);
  const phase = useMemo(() => seed * 1.7 + Math.random() * 6, [seed]);

  // Trunk: stacked segments, each tilted a bit more, so the trunk curves smoothly.
  const segments = useMemo(() => {
    const n = 7;
    const list: Array<{ pos: THREE.Vector3; tilt: number; r0: number; r1: number; len: number }> = [];
    const p = new THREE.Vector3(0, 0, 0);
    const len = height / n;
    for (let i = 0; i < n; i++) {
      const tilt = (lean * (i + 0.5)) / n;
      const dir = new THREE.Vector3(Math.sin(tilt), Math.cos(tilt), 0);
      const mid = p.clone().addScaledVector(dir, len / 2);
      list.push({ pos: mid, tilt, r0: 0.2 - i * 0.012, r1: 0.22 - i * 0.012, len: len * 1.04 });
      p.addScaledVector(dir, len);
    }
    return { list, top: p.clone(), topTilt: lean };
  }, [height, lean]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime + phase;
    if (crown.current) crown.current.rotation.z = -segments.topTilt * 0.4 + Math.sin(t * 0.8) * 0.03;
    fronds.current.forEach((f, i) => { if (f) f.rotation.x = 0.35 + Math.sin(t * 1.3 + i) * 0.05; });
  });

  const frondCount = 8;
  return <group>
    {segments.list.map((s, i) => <group key={i} position={s.pos} rotation={[0, 0, -s.tilt]}>
      <mesh castShadow><cylinderGeometry args={[s.r0, s.r1, s.len, 10]} /><meshStandardMaterial color={i % 2 ? '#b98a57' : '#c99a64'} roughness={0.95} /></mesh>
      <mesh position={[0, -s.len / 2 + 0.03, 0]}><torusGeometry args={[s.r1 + 0.005, 0.022, 6, 14]} /><meshStandardMaterial color="#9c7448" roughness={1} /></mesh>
    </group>)}
    <group ref={crown} position={segments.top}>
      {/* Coconut cluster */}
      {[[0.12, -0.12, 0.08], [-0.1, -0.14, 0.1], [0.02, -0.16, -0.13], [0.14, -0.2, -0.05]].map((p, i) => <mesh key={i} position={p as [number, number, number]} castShadow>
        <sphereGeometry args={[0.1, 12, 10]} /><meshStandardMaterial color={i % 2 ? '#6b4a2b' : '#7d5a32'} roughness={0.8} />
      </mesh>)}
      <mesh position={[0, 0.02, 0]}><sphereGeometry args={[0.16, 12, 10]} /><meshStandardMaterial color="#6f8a3e" /></mesh>
      {/* Fronds: three segments per frond, each bending further down toward the tip */}
      {Array.from({ length: frondCount }, (_, i) => {
        const yaw = (i / frondCount) * Math.PI * 2 + (i % 2) * 0.2;
        const color = i % 2 ? '#4f9a45' : '#5fae4f';
        const tip = i % 2 ? '#6cbd58' : '#79c862';
        return <group key={i} rotation={[0, yaw, 0]}>
          <group ref={el => { if (el) fronds.current[i] = el; }} rotation={[0.35, 0, 0]}>
            {/* segment 1 */}
            <mesh position={[0, 0, 0.45]} scale={[0.34, 0.035, 0.5]}><sphereGeometry args={[1, 12, 6]} /><meshStandardMaterial color={color} roughness={0.8} side={THREE.DoubleSide} /></mesh>
            <group position={[0, 0, 0.88]} rotation={[0.35, 0, 0]}>
              {/* segment 2 */}
              <mesh position={[0, 0, 0.38]} scale={[0.3, 0.03, 0.42]}><sphereGeometry args={[1, 12, 6]} /><meshStandardMaterial color={color} roughness={0.8} side={THREE.DoubleSide} /></mesh>
              <group position={[0, 0, 0.74]} rotation={[0.45, 0, 0]}>
                {/* segment 3 (tip) */}
                <mesh position={[0, 0, 0.26]} scale={[0.2, 0.025, 0.3]}><sphereGeometry args={[1, 10, 6]} /><meshStandardMaterial color={tip} roughness={0.8} side={THREE.DoubleSide} /></mesh>
              </group>
            </group>
            {/* Midrib */}
            <mesh position={[0, 0.03, 0.45]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.012, 0.02, 0.9, 5]} /><meshStandardMaterial color="#c9b26a" /></mesh>
          </group>
        </group>;
      })}
    </group>
  </group>;
}
