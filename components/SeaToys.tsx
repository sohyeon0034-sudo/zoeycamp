import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

/**
 * Sea creatures in a glossy toy style (references: chunky stylised reef fish and a shiny cartoon crab):
 * smooth rounded bodies, bold stripes and spots, soft rounded fins and big glossy black eyes.
 * Fish face +x; the crab faces +z.
 */

export type ToyFishVariant = 'stripe' | 'discus' | 'butterfly' | 'needle' | 'heart' | 'puffer';

const gloss = (color: string, rough = 0.3) => <meshStandardMaterial color={color} roughness={rough} />;

function Eye({ position, r = 0.028 }: { position: [number, number, number]; r?: number }) {
  return <group position={position}>
    <mesh><sphereGeometry args={[r, 12, 10]} /><meshStandardMaterial color="#141414" roughness={0.15} /></mesh>
    <mesh position={[r * 0.35, r * 0.4, r * 0.75]}><sphereGeometry args={[r * 0.3, 8, 6]} /><meshBasicMaterial color="#ffffff" /></mesh>
  </group>;
}

/** Rounded fin: a flattened half-ellipsoid. */
function Fin({ position, rotation = [0, 0, 0], scale, color }: { position: [number, number, number]; rotation?: [number, number, number]; scale: [number, number, number]; color: string }) {
  return <mesh position={position} rotation={rotation} scale={scale}><sphereGeometry args={[1, 14, 10]} />{gloss(color, 0.4)}</mesh>;
}

export function ToyFish({ variant }: { variant: ToyFishVariant }) {
  switch (variant) {
    case 'stripe': {
      // Blue and yellow banded fish with a rounded tail.
      return <group>
        <mesh scale={[0.2, 0.15, 0.085]}><sphereGeometry args={[1, 22, 16]} />{gloss('#5cc3ec')}</mesh>
        {[0.12, 0.02, -0.08].map((x, i) => <mesh key={x} position={[x, 0, 0]} scale={[0.032, 0.15 * Math.cos(x * 4.5), 0.087 * Math.cos(x * 4.5)]}><sphereGeometry args={[1, 14, 10]} />{gloss('#ffe066')}</mesh>)}
        <mesh position={[0.15, 0, 0]} scale={[0.06, 0.1, 0.07]}><sphereGeometry args={[1, 14, 10]} />{gloss('#ffe066')}</mesh>
        <Fin position={[-0.22, 0, 0]} scale={[0.06, 0.09, 0.025]} color="#5cc3ec" />
        <Fin position={[-0.02, 0.15, 0]} rotation={[0, 0, -0.3]} scale={[0.12, 0.04, 0.02]} color="#5cc3ec" />
        <Fin position={[-0.03, -0.14, 0]} rotation={[0, 0, 0.3]} scale={[0.09, 0.035, 0.02]} color="#ffe066" />
        <Eye position={[0.14, 0.035, 0.065]} />
      </group>;
    }
    case 'discus': {
      // Round, flat teal fish with a scribble of pale spots and fan fins.
      const spots = Array.from({ length: 9 }, (_, i) => [Math.cos(i * 2.4) * 0.09, Math.sin(i * 2.4) * 0.09] as [number, number]);
      return <group>
        <mesh scale={[0.18, 0.17, 0.055]}><sphereGeometry args={[1, 22, 16]} />{gloss('#6ad4c2')}</mesh>
        {spots.map(([x, y], i) => <mesh key={i} position={[x, y, 0.05]} scale={[0.025, 0.012, 0.006]} rotation={[0, 0, i]}><sphereGeometry args={[1, 8, 6]} />{gloss('#f3e49a')}</mesh>)}
        <Fin position={[0, 0.17, 0]} scale={[0.14, 0.05, 0.015]} color="#a8e7a0" />
        <Fin position={[0, -0.17, 0]} scale={[0.14, 0.05, 0.015]} color="#a8e7a0" />
        <mesh position={[-0.21, 0, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.2]}><coneGeometry args={[0.07, 0.08, 16]} />{gloss('#5bb7c9', 0.4)}</mesh>
        <Eye position={[0.12, 0.03, 0.045]} r={0.024} />
        <mesh position={[0.16, -0.035, 0.035]} rotation={[0, 0, 0.3]}><torusGeometry args={[0.012, 0.003, 5, 10, Math.PI]} /><meshBasicMaterial color="#2a3a3a" /></mesh>
      </group>;
    }
    case 'butterfly': {
      // Squarish cream fish with wavy orange bands and a long snout.
      return <group>
        <mesh scale={[0.15, 0.16, 0.05]}><sphereGeometry args={[1, 20, 14]} />{gloss('#fbe7de')}</mesh>
        {[0.08, 0.0, -0.08].map((x, i) => <mesh key={x} position={[x, 0, 0]} rotation={[0, 0, 0.15 * (i - 1)]} scale={[0.022, 0.155, 0.052]}><sphereGeometry args={[1, 12, 8]} />{gloss('#ff7a3d')}</mesh>)}
        <mesh position={[0.2, -0.01, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.012, 0.022, 0.1, 10]} />{gloss('#fbe7de')}</mesh>
        <mesh position={[-0.17, 0, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.2]}><coneGeometry args={[0.06, 0.06, 16]} />{gloss('#ffb3a1', 0.4)}</mesh>
        <Eye position={[0.11, 0.02, 0.042]} r={0.024} />
      </group>;
    }
    case 'needle': {
      // Long slim teal fish with a pointy beak and little spots.
      return <group>
        <mesh rotation={[0, 0, Math.PI / 2]}><capsuleGeometry args={[0.04, 0.32, 8, 14]} />{gloss('#76d6c8')}</mesh>
        {[-0.1, -0.03, 0.04, 0.11].map(x => <mesh key={x} position={[x, 0.025, 0.03]} scale={[0.02, 0.012, 0.006]}><sphereGeometry args={[1, 8, 6]} />{gloss('#f3e49a')}</mesh>)}
        <mesh position={[0.29, 0, 0]} rotation={[0, 0, -Math.PI / 2]}><coneGeometry args={[0.018, 0.14, 10]} />{gloss('#76d6c8')}</mesh>
        <Fin position={[-0.23, 0, 0]} scale={[0.04, 0.06, 0.015]} color="#a6e4a0" />
        <Eye position={[0.17, 0.015, 0.032]} r={0.016} />
      </group>;
    }
    case 'heart': {
      // Little blue heart-shaped fish.
      return <group>
        {[0.05, -0.05].map(y => <mesh key={y} position={[-0.03, y, 0]} scale={[1, 1, 0.55]}><sphereGeometry args={[0.07, 16, 12]} />{gloss('#5f86f0')}</mesh>)}
        <mesh position={[0.06, 0, 0]} rotation={[0, 0, -Math.PI / 2]} scale={[1, 1, 0.55]}><coneGeometry args={[0.1, 0.14, 16]} />{gloss('#5f86f0')}</mesh>
        <Eye position={[0.05, 0.02, 0.04]} r={0.016} />
      </group>;
    }
    case 'puffer':
    default: {
      // Round pink puffer with freckles and tiny fins.
      return <group>
        <mesh scale={[0.15, 0.12, 0.11]}><sphereGeometry args={[1, 20, 16]} />{gloss('#ffa0b4')}</mesh>
        <mesh position={[0, -0.04, 0]} scale={[0.13, 0.07, 0.1]}><sphereGeometry args={[1, 16, 10]} />{gloss('#fff1f3')}</mesh>
        {Array.from({ length: 10 }, (_, i) => { const a = i * 2.4; return <mesh key={i} position={[Math.cos(a) * 0.09, 0.05 + Math.sin(a) * 0.03, Math.sin(a) * 0.08]} scale={[0.012, 0.012, 0.006]}><sphereGeometry args={[1, 6, 5]} />{gloss('#e8566e')}</mesh>; })}
        <Fin position={[-0.16, 0, 0]} scale={[0.04, 0.05, 0.015]} color="#ff8aa1" />
        {[-1, 1].map(s => <Fin key={s} position={[0.02, -0.02, s * 0.11]} scale={[0.03, 0.02, 0.01]} color="#ff8aa1" />)}
        <Eye position={[0.11, 0.03, 0.06]} r={0.022} />
      </group>;
    }
  }
}

/** Shiny red cartoon crab with eyes on stalks, open pincers and curved legs. Faces +z. */
export function ToyCrab() {
  const claws = useRef<THREE.Group[]>([]);
  const phase = useMemo(() => Math.random() * 6, []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime + phase;
    claws.current.forEach((c, i) => { if (c) c.rotation.z = (i ? -1 : 1) * (0.2 + Math.sin(t * 3 + i) * 0.15); });
  });
  return <group>
    <mesh position={[0, 0.09, 0]} scale={[0.16, 0.09, 0.12]} castShadow><sphereGeometry args={[1, 24, 16]} /><meshStandardMaterial color="#ff5a5a" roughness={0.18} /></mesh>
    {/* Eye stalks with big yellow glossy eyes */}
    {[-1, 1].map(s => <group key={s} position={[s * 0.045, 0.16, 0.06]}>
      <mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.01, 0.012, 0.05, 8]} /><meshStandardMaterial color="#ff5a5a" roughness={0.2} /></mesh>
      <mesh position={[0, 0.06, 0]}><sphereGeometry args={[0.035, 16, 12]} /><meshStandardMaterial color="#f6f2a2" roughness={0.15} /></mesh>
      <mesh position={[0, 0.062, 0.026]}><sphereGeometry args={[0.018, 12, 10]} /><meshStandardMaterial color="#111" roughness={0.1} /></mesh>
      <mesh position={[0.006, 0.07, 0.04]}><sphereGeometry args={[0.005, 6, 5]} /><meshBasicMaterial color="#ffffff" /></mesh>
    </group>)}
    {/* Pincers */}
    {[-1, 1].map((s, i) => <group key={s} position={[s * 0.17, 0.13, 0.06]} ref={el => { if (el) claws.current[i] = el; }}>
      <mesh rotation={[0, 0, s * 0.5]} scale={[0.05, 0.065, 0.03]}><sphereGeometry args={[1, 14, 10]} /><meshStandardMaterial color="#ff5a5a" roughness={0.2} /></mesh>
      <mesh position={[s * 0.02, 0.06, 0]} rotation={[0, 0, s * -0.3]} scale={[0.022, 0.045, 0.025]}><sphereGeometry args={[1, 10, 8]} /><meshStandardMaterial color="#ff5a5a" roughness={0.2} /></mesh>
      <mesh position={[s * -0.022, 0.055, 0]} rotation={[0, 0, s * 0.4]} scale={[0.02, 0.04, 0.025]}><sphereGeometry args={[1, 10, 8]} /><meshStandardMaterial color="#ff5a5a" roughness={0.2} /></mesh>
    </group>)}
    {/* Three curved legs on each side */}
    {[-1, 1].map(s => [0, 1, 2].map(k => <mesh key={`${s}${k}`} position={[s * 0.15, 0.05, -0.04 + k * 0.045]} rotation={[0, 0, s > 0 ? -0.2 : Math.PI + 0.2]}>
      <torusGeometry args={[0.06, 0.012, 6, 12, Math.PI * 0.6]} /><meshStandardMaterial color="#ff5a5a" roughness={0.25} />
    </mesh>))}
  </group>;
}

/** A few crabs scuttling sideways back and forth on the wet sand at the waterline. */
export function BeachCrabs({ groundY, radius = 20.6 }: { groundY: (x: number, z: number) => number; radius?: number }) {
  const crabs = useMemo(() => [0.6, 2.5, 3.9, 5.3].map((a, i) => ({ a, span: 0.05 + (i % 2) * 0.03, speed: 0.6 + i * 0.15 })), []);
  const refs = useRef<THREE.Group[]>([]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    refs.current.forEach((g, i) => {
      if (!g) return;
      const c = crabs[i];
      // Pause now and then, then scuttle sideways along the shore.
      const k = Math.sin(t * c.speed + i * 2);
      const a = c.a + Math.sign(k) * Math.min(1, Math.abs(k) * 1.4) * c.span;
      const x = Math.cos(a) * radius, z = Math.sin(a) * radius;
      g.position.set(x, groundY(x, z) + Math.abs(Math.sin(t * 12 + i)) * 0.01, z);
      // Face the sea (body sideways to the direction of travel).
      g.rotation.set(0, Math.atan2(x, z), 0);
    });
  });
  return <group>{crabs.map((_, i) => <group key={i} ref={el => { if (el) refs.current[i] = el; }} scale={0.9}><ToyCrab /></group>)}</group>;
}

const tubeTexCache = new Map<string, THREE.CanvasTexture>();
function tubeStripes(color: string) {
  let t = tubeTexCache.get(color);
  if (t) return t;
  const c = document.createElement('canvas'); c.width = 256; c.height = 8;
  const ctx = c.getContext('2d')!;
  for (let i = 0; i < 8; i++) { ctx.fillStyle = i % 2 ? '#ffffff' : color; ctx.fillRect(i * 32, 0, 32, 8); }
  t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  tubeTexCache.set(color, t);
  return t;
}

/** Smooth inflatable swim ring with clean alternating stripes and a small valve. Lies in the XY plane. */
export function SwimTube({ radius = 0.34, tube = 0.13, color = '#ff8fb1' }: { radius?: number; tube?: number; color?: string }) {
  const map = tubeStripes(color);
  return <group>
    <mesh castShadow><torusGeometry args={[radius, tube, 20, 48]} /><meshStandardMaterial map={map} roughness={0.35} /></mesh>
    <mesh position={[0, radius, tube * 0.95]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[tube * 0.18, tube * 0.22, tube * 0.2, 12]} /><meshStandardMaterial color="#ffffff" /></mesh>
    <mesh position={[radius * 0.55, radius * 0.55, tube * 0.85]} scale={[1.4, 0.6, 0.3]}><sphereGeometry args={[tube * 0.25, 10, 8]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.7} /></mesh>
  </group>;
}
