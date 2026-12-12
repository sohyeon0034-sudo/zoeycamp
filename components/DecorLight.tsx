import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Small decorative light source. Real point lights are expensive (every light is evaluated for every pixel and
 * the island has dozens of lamps), so instead each lit lamp draws two cheap additive sprites once it's dark:
 * a warm pool of light on the ground around the item, and a soft halo around the bulb.
 * GameCanvas sets how dark it is with `setLampDarkness` (0 = bright day, 1 = night).
 */
let darkness = 0;
const listeners = new Set<() => void>();
export function setLampDarkness(v: number) {
  if (Math.abs(v - darkness) < 0.01) return;
  darkness = v;
  listeners.forEach(l => l());
}
const useDarkness = () => {
  const [d, setD] = useState(darkness);
  useEffect(() => { const on = () => setD(darkness); listeners.add(on); return () => { listeners.delete(on); }; }, []);
  return d;
};

let glowTexture: THREE.Texture | null = null;
const getGlowTexture = () => {
  if (glowTexture) return glowTexture;
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.35, 'rgba(255,255,255,0.55)');
  grad.addColorStop(0.7, 'rgba(255,255,255,0.15)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad; g.fillRect(0, 0, 128, 128);
  glowTexture = new THREE.CanvasTexture(c);
  glowTexture.colorSpace = THREE.SRGBColorSpace;
  return glowTexture;
};

type Props = { position?: [number, number, number]; color?: string; intensity?: number; distance?: number; decay?: number };

export default function DecorLight({ position = [0, 0, 0], color = '#ffd9a0', intensity = 1, distance = 3 }: Props) {
  const dark = useDarkness();
  const anchor = useRef<THREE.Group>(null);
  const pool = useRef<THREE.Mesh>(null);
  const tex = useMemo(getGlowTexture, []);
  const strength = Math.min(1, 0.35 + intensity * 0.18);
  const radius = THREE.MathUtils.clamp(distance * 0.42, 1.1, 3.4);
  const tmp = useMemo(() => ({ v: new THREE.Vector3(), root: new THREE.Vector3(), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)), s: new THREE.Vector3() }), []);
  const plane = useMemo(() => new THREE.PlaneGeometry(1, 1), []);

  // Keep the ground pool flat on the ground right under the bulb, whatever height the bulb is at.
  useFrame(() => {
    if (!anchor.current || !pool.current) return;
    let root: THREE.Object3D | null = anchor.current.parent;
    while (root && !root.userData?.itemRoot) root = root.parent;
    anchor.current.getWorldPosition(tmp.v);
    if (root) root.getWorldPosition(tmp.root); else tmp.root.set(tmp.v.x, 0, tmp.v.z);
    tmp.v.y = tmp.root.y + 0.04;
    pool.current.matrixWorld.compose(tmp.v, tmp.q, tmp.s.set(radius * 2, radius * 2, 1));
  });

  if (dark < 0.05) return <group ref={anchor} position={position} />;
  return <group ref={anchor} position={position}>
    {/* Halo around the bulb */}
    <sprite scale={[0.9 + radius * 0.25, 0.9 + radius * 0.25, 1]} renderOrder={5}>
      <spriteMaterial map={tex} color={color} transparent opacity={0.55 * dark * strength} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
    </sprite>
    {/* Warm pool on the ground (world space, so it ignores the item's own tilt/scale) */}
    <mesh ref={pool} matrixAutoUpdate={false} matrixWorldAutoUpdate={false} geometry={plane} renderOrder={4} raycast={() => null} frustumCulled={false}>
      <meshBasicMaterial map={tex} color={color} transparent opacity={0.5 * dark * strength} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} polygonOffset polygonOffsetFactor={-2} />
    </mesh>
  </group>;
}
