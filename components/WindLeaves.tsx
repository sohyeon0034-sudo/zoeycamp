import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { gust } from '../services/wind';

/** During a gust, a handful of loose leaves tumble past the player on the breeze. */
export default function WindLeaves({ followRef }: { followRef: React.RefObject<THREE.Group> }) {
  const N = 16;
  const refs = useRef<THREE.Mesh[]>([]);
  const seeds = useMemo(() => Array.from({ length: N }, (_, i) => ({ z: (Math.sin(i * 12.9) * 0.5) * 9, y: 0.4 + (i % 5) * 0.45, off: (i / N) * 16, spin: 2 + (i % 4), col: ['#6cc35e', '#8fd06a', '#a9c94a', '#5db552'][i % 4] })), []);
  const leaf = useMemo(() => { const g = new THREE.CircleGeometry(0.09, 8); g.scale(1.8, 0.8, 1); return g; }, []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime, g = gust(t), p = followRef.current?.position;
    refs.current.forEach((m, i) => {
      if (!m) return;
      m.visible = g > 0.05 && !!p && p.y > -5;
      if (!m.visible || !p) return;
      const s = seeds[i];
      const x = ((t * 4.5 + s.off) % 16) - 8; // drift across along +x
      m.position.set(p.x + x, p.y + s.y + Math.sin(t * 2 + i) * 0.25, p.z + s.z + Math.cos(t * 1.3 + i) * 0.3);
      m.rotation.set(t * s.spin, t * s.spin * 0.7 + i, t * 1.5);
      m.scale.setScalar(Math.min(1, g * 1.6));
    });
  });
  return <group>{seeds.map((s, i) => <mesh key={i} ref={el => { if (el) refs.current[i] = el; }} geometry={leaf} visible={false}><meshStandardMaterial color={s.col} side={THREE.DoubleSide} roughness={0.7} /></mesh>)}</group>;
}
