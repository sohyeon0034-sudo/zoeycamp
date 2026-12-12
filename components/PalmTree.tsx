import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

/**
 * Candy-pastel coconut palm (style concept 12): a chunky, gently curving trunk with soft light/dark
 * bands, fat rounded fronds in bright greens that arch down, and a cluster of yellow coconuts.
 * Fronds sway a little in the breeze.
 */
export default function PalmTree({ height = 3.2, lean = 0.35, seed = 0 }: { height?: number; lean?: number; seed?: number }) {
  const crown = useRef<THREE.Group>(null);
  const fronds = useRef<THREE.Group[]>([]);
  const phase = useMemo(() => seed * 1.7 + Math.random() * 6, [seed]);

  // Trunk: stacked rounded segments, each tilted a bit more so the trunk curves smoothly.
  const segments = useMemo(() => {
    const n = 6;
    const list: Array<{ pos: THREE.Vector3; tilt: number; r: number; len: number }> = [];
    const p = new THREE.Vector3(0, 0, 0);
    const len = height / n;
    for (let i = 0; i < n; i++) {
      const tilt = (lean * (i + 0.5)) / n;
      const dir = new THREE.Vector3(Math.sin(tilt), Math.cos(tilt), 0);
      const mid = p.clone().addScaledVector(dir, len / 2);
      list.push({ pos: mid, tilt, r: 0.21 - i * 0.012, len: len * 1.02 });
      p.addScaledVector(dir, len);
    }
    return { list, top: p.clone(), topTilt: lean };
  }, [height, lean]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime + phase;
    if (crown.current) crown.current.rotation.z = -segments.topTilt * 0.4 + Math.sin(t * 0.8) * 0.03;
    fronds.current.forEach((f, i) => { if (f) f.rotation.x = 0.3 + Math.sin(t * 1.3 + i) * 0.05; });
  });

  const frondCount = 7;
  return <group>
    {segments.list.map((s, i) => <group key={i} position={s.pos} rotation={[0, 0, -s.tilt]}>
      {/* Rounded barrel segment with a lighter ring on top */}
      <mesh castShadow scale={[1, 1, 1]}><capsuleGeometry args={[s.r, s.len - s.r * 1.4, 6, 12]} /><meshStandardMaterial color={i % 2 ? '#c89466' : '#d6a676'} roughness={0.9} /></mesh>
      <mesh position={[0, s.len / 2 - 0.03, 0]}><torusGeometry args={[s.r * 0.95, 0.025, 6, 16]} /><meshStandardMaterial color="#e8c193" roughness={0.9} /></mesh>
    </group>)}
    <group ref={crown} position={segments.top}>
      {/* Yellow coconut cluster */}
      {[[0.13, -0.14, 0.1], [-0.12, -0.16, 0.11], [0.02, -0.18, -0.14], [-0.02, -0.08, 0.16]].map((p, i) => <mesh key={i} position={p as [number, number, number]} castShadow>
        <sphereGeometry args={[0.13, 16, 12]} /><meshStandardMaterial color={i % 2 ? '#ffcf3a' : '#ffd95c'} roughness={0.6} />
      </mesh>)}
      <mesh position={[0, 0.03, 0]}><sphereGeometry args={[0.2, 16, 12]} /><meshStandardMaterial color="#6cc45a" /></mesh>
      {/* Fat fronds: three rounded segments bending further down toward a rounded tip */}
      {Array.from({ length: frondCount }, (_, i) => {
        const yaw = (i / frondCount) * Math.PI * 2 + (i % 2) * 0.2;
        const color = i % 2 ? '#62c25a' : '#78d468';
        const tip = i % 2 ? '#86dc6f' : '#9be47c';
        return <group key={i} rotation={[0, yaw, 0]}>
          <group ref={el => { if (el) fronds.current[i] = el; }} rotation={[0.3, 0, 0]}>
            <mesh position={[0, 0, 0.45]} scale={[0.42, 0.07, 0.55]} castShadow><sphereGeometry args={[1, 16, 8]} /><meshStandardMaterial color={color} roughness={0.75} /></mesh>
            <group position={[0, -0.02, 0.88]} rotation={[0.38, 0, 0]}>
              <mesh position={[0, 0, 0.36]} scale={[0.36, 0.06, 0.44]} castShadow><sphereGeometry args={[1, 16, 8]} /><meshStandardMaterial color={color} roughness={0.75} /></mesh>
              <group position={[0, -0.01, 0.72]} rotation={[0.48, 0, 0]}>
                <mesh position={[0, 0, 0.24]} scale={[0.26, 0.05, 0.3]}><sphereGeometry args={[1, 14, 8]} /><meshStandardMaterial color={tip} roughness={0.75} /></mesh>
              </group>
            </group>
          </group>
        </group>;
      })}
    </group>
  </group>;
}
