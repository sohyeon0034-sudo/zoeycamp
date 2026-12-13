import { COASTAL_LIGHT_IDS } from './CoastalItems';
import DecorLight from './DecorLight';
import { necklacePoint } from './character/CharacterFit';
import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, Text } from '@react-three/drei';
import * as THREE from 'three';

export const RainShelter = ({ lit = false }: { lit?: boolean }) => (
  <group>
    <mesh position={[0, 0.08, 0]} receiveShadow><boxGeometry args={[3.2, 0.16, 2.8]} /><meshStandardMaterial color="#926744" /></mesh>
    {[-1.4, 1.4].flatMap(x => [-1.2, 1.2].map(z => (
      <mesh key={`${x}-${z}`} position={[x, 1.2, z]} castShadow><boxGeometry args={[0.16, 2.4, 0.16]} /><meshStandardMaterial color="#69432d" /></mesh>
    )))}
    <mesh position={[0, 1.1, -1.25]} castShadow><boxGeometry args={[2.9, 2, 0.12]} /><meshStandardMaterial color="#a17a51" /></mesh>
    {[-1, 1].map(side => (
      <mesh key={side} position={[side * 0.82, 2.6, 0]} rotation={[0, 0, side * -0.38]} castShadow><boxGeometry args={[1.82, 0.16, 3.2]} /><meshStandardMaterial color="#496f5b" /></mesh>
    ))}
    <group position={[0, 2.1, 0]}><WarmLantern lit={lit} /></group>
    <mesh position={[0, 0.4, -0.8]}><boxGeometry args={[2.3, 0.48, 0.5]} /><meshStandardMaterial color="#735038" /></mesh>
  </group>
);

export const FlowerLei = ({ halfWidth = 0.215, halfDepth = 0.15, drop = 0.12 }: { halfWidth?: number; halfDepth?: number; drop?: number }) => (
  <group>
    {Array.from({ length: 18 }, (_, i) => {
      const a = i / 18 * Math.PI * 2;
      return <group key={i} position={necklacePoint(a, halfWidth, halfDepth, drop)} rotation={[0, Math.PI / 2 - a, 0]}>
        {Array.from({ length: 5 }, (_, p) => <mesh key={p} position={[Math.cos(p * Math.PI * 0.4) * 0.024, Math.sin(p * Math.PI * 0.4) * 0.024, 0]}><sphereGeometry args={[0.023, 8, 6]} /><meshToonMaterial color={i % 3 === 0 ? '#ff93b8' : '#fff5d6'} /></mesh>)}
        <mesh position={[0, 0, 0.014]}><sphereGeometry args={[0.014, 8, 6]} /><meshToonMaterial color="#f5c64d" /></mesh>
      </group>;
    })}
  </group>
);

/** Top-view outline of the hull: pointed bow at +z, rounded stern. */
function hullShape(w: number, l: number) {
  const sh = new THREE.Shape();
  sh.moveTo(0, l / 2);
  sh.bezierCurveTo(w * 0.45, l * 0.38, w / 2, l * 0.12, w / 2, -l * 0.18);
  sh.bezierCurveTo(w / 2, -l * 0.42, w * 0.36, -l / 2, 0, -l / 2);
  sh.bezierCurveTo(-w * 0.36, -l / 2, -w / 2, -l * 0.42, -w / 2, -l * 0.18);
  sh.bezierCurveTo(-w / 2, l * 0.12, -w * 0.45, l * 0.38, 0, l / 2);
  return sh;
}

/**
 * The travel ferry: a little cruiser with a white hull, navy and coral stripes, a teak deck,
 * a cabin with round portholes and a teal roof, a mast with a pennant, a life ring and a soft bow wake.
 */
function TravelBoat() {
  const flag = useRef<THREE.Mesh>(null);
  const wake = useRef<THREE.Group>(null);
  const geo = useMemo(() => {
    const mk = (w: number, l: number, d: number, bevel = 0.08) => { const g = new THREE.ExtrudeGeometry(hullShape(w, l), { depth: d, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 24 }); g.rotateX(-Math.PI / 2); return g; };
    return { hull: mk(1.7, 4.4, 0.55), stripe: mk(1.74, 4.46, 0.1, 0.05), water: mk(1.6, 4.2, 0.2, 0.04), deck: mk(1.5, 4.0, 0.06, 0.02) };
  }, []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (flag.current) flag.current.rotation.y = Math.sin(t * 3) * 0.25;
    wake.current?.children.forEach((c, i) => { const p = (t * 0.25 + i / 3) % 1; c.scale.setScalar(0.6 + p * 1.2); ((c as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.5; });
  });
  return <group>
    {/* Hull with a coral waterline and navy stripe */}
    <mesh geometry={geo.water} position={[0, -0.25, 0]}><meshStandardMaterial color="#ef7a6a" roughness={0.6} /></mesh>
    <mesh geometry={geo.hull} position={[0, -0.12, 0]} castShadow><meshStandardMaterial color="#fbfaf6" roughness={0.45} /></mesh>
    <mesh geometry={geo.stripe} position={[0, 0.22, 0]}><meshStandardMaterial color="#21406b" roughness={0.5} /></mesh>
    <mesh geometry={geo.deck} position={[0, 0.5, 0]}><meshStandardMaterial color="#c99a68" roughness={0.8} /></mesh>
    {/* Deck planks */}
    {[-0.45, -0.15, 0.15, 0.45].map(x => <mesh key={x} position={[x, 0.585, 0.2]}><boxGeometry args={[0.015, 0.005, 3.2]} /><meshBasicMaterial color="#a77a4d" /></mesh>)}
    {/* Cabin */}
    <RoundedBox args={[1.1, 0.72, 1.4]} radius={0.12} smoothness={3} position={[0, 0.95, -0.55]} castShadow><meshStandardMaterial color="#ffffff" roughness={0.4} /></RoundedBox>
    <RoundedBox args={[1.28, 0.12, 1.62]} radius={0.05} smoothness={3} position={[0, 1.36, -0.55]} castShadow><meshStandardMaterial color="#3fb2a8" roughness={0.5} /></RoundedBox>
    {/* Front windscreen and round portholes */}
    <mesh position={[0, 1.02, 0.16]} rotation={[-0.35, 0, 0]}><planeGeometry args={[0.9, 0.36]} /><meshStandardMaterial color="#9fd8ea" metalness={0.3} roughness={0.1} /></mesh>
    {[-1, 1].flatMap(sd => [-0.95, -0.55, -0.15].map(z => <group key={`${sd}${z}`} position={[sd * 0.555, 0.98, z]} rotation={[0, sd * Math.PI / 2, 0]}>
      <mesh><circleGeometry args={[0.11, 20]} /><meshStandardMaterial color="#9fd8ea" metalness={0.3} roughness={0.1} /></mesh>
      <mesh position={[0, 0, -0.002]}><ringGeometry args={[0.11, 0.14, 20]} /><meshStandardMaterial color="#c9a24a" metalness={0.6} roughness={0.3} /></mesh>
    </group>))}
    {/* Hull portholes */}
    {[-1, 1].flatMap(sd => [0.6, 1.1].map(z => <mesh key={`h${sd}${z}`} position={[sd * 0.86, 0.06, z]} rotation={[0, sd * Math.PI / 2, 0]}><circleGeometry args={[0.07, 16]} /><meshStandardMaterial color="#21406b" /></mesh>))}
    {/* Railing round the bow */}
    {[-1, 1].map(sd => <group key={`rl${sd}`}>
      {[0.3, 0.75, 1.2, 1.6].map((z, i) => <mesh key={z} position={[sd * (0.66 - i * 0.1), 0.72, z]}><cylinderGeometry args={[0.018, 0.018, 0.32, 6]} /><meshStandardMaterial color="#d8dde2" metalness={0.7} roughness={0.25} /></mesh>)}
      <mesh position={[sd * 0.5, 0.88, 0.95]} rotation={[Math.PI / 2, 0, sd * 0.12]}><cylinderGeometry args={[0.016, 0.016, 1.4, 6]} /><meshStandardMaterial color="#d8dde2" metalness={0.7} roughness={0.25} /></mesh>
    </group>)}
    {/* Mast with a wavy pennant */}
    <mesh position={[0, 1.85, -0.75]}><cylinderGeometry args={[0.03, 0.035, 1.0, 8]} /><meshStandardMaterial color="#e8e8e8" metalness={0.5} /></mesh>
    <mesh ref={flag} position={[0, 2.22, -0.75]} rotation={[0, 0, -Math.PI / 2]}><coneGeometry args={[0.12, 0.42, 3]} /><meshStandardMaterial color="#ffb347" side={THREE.DoubleSide} /></mesh>
    {/* Life ring on the cabin side */}
    <mesh position={[0.56, 0.95, -1.05]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.13, 0.045, 10, 20]} /><meshStandardMaterial color="#ff6b5a" /></mesh>
    {/* Stern bench with cushions */}
    <mesh position={[0, 0.72, -1.55]}><boxGeometry args={[1.0, 0.22, 0.35]} /><meshStandardMaterial color="#f3ead8" /></mesh>
    {/* Soft bow wake on the water */}
    <group ref={wake} position={[0, -0.3, 2.1]}>{[0, 1, 2].map(i => <mesh key={i} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.5, 0.62, 24, 1, Math.PI * 0.15, Math.PI * 0.7]} /><meshBasicMaterial color="#ffffff" transparent depthWrite={false} /></mesh>)}</group>
  </group>;
}

export const IslandDock = ({ boat, onClick }: { boat: boolean; onClick: () => void }) => {
  const boatRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (boatRef.current) {
      boatRef.current.position.y = -0.18 + Math.sin(clock.elapsedTime * 1.8) * 0.05;
      boatRef.current.rotation.z = Math.sin(clock.elapsedTime) * 0.03;
    }
  });
  // Starts on the sand at the island's edge and runs out over the lagoon on posts (waterline is y≈-0.5).
  return <group position={[0, 0, 20.6]} onClick={e => { e.stopPropagation(); onClick(); }}>
    {Array.from({ length: 24 }, (_, i) => <mesh key={i} position={[0, 0.1, i * 0.32]} castShadow receiveShadow><boxGeometry args={[2, 0.12, 0.29]} /><meshStandardMaterial color={i % 2 ? '#b88a5a' : '#a67b4e'} roughness={0.85} /></mesh>)}
    {/* Side beams */}
    {[-0.95, 0.95].map(x => <mesh key={x} position={[x, 0.02, 3.68]}><boxGeometry args={[0.12, 0.12, 7.6]} /><meshStandardMaterial color="#7a5434" /></mesh>)}
    {/* Posts standing in the water, with a soft ring where they meet the surface */}
    {[-0.95, 0.95].flatMap(x => [2.2, 4.2, 6.2, 7.4].map(z => <group key={`${x}-${z}`} position={[x, 0, z]}>
      <mesh position={[0, -0.55, 0]}><cylinderGeometry args={[0.1, 0.12, 1.5, 10]} /><meshStandardMaterial color="#6a4630" roughness={0.9} /></mesh>
      <mesh position={[0, 0.25, 0]}><cylinderGeometry args={[0.11, 0.11, 0.06, 10]} /><meshStandardMaterial color="#5a3a26" /></mesh>
      <mesh position={[0, -0.49, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.13, 0.22, 16]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.45} depthWrite={false} /></mesh>
    </group>))}
    {/* Rope rail at the end and a lantern post */}
    {[-0.95, 0.95].map(x => <mesh key={`r${x}`} position={[x, 0.5, 7.4]}><cylinderGeometry args={[0.05, 0.05, 0.6, 8]} /><meshStandardMaterial color="#6a4630" /></mesh>)}
    <mesh position={[0, 0.72, 7.4]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.02, 0.02, 1.9, 6]} /><meshStandardMaterial color="#e8d6b0" /></mesh>
    <Text position={[0, 1.1, 0.2]} fontSize={0.22} color="#fff6dd">{boat ? 'BOAT • READY' : 'DOCK • CALL BOAT'}</Text>
    {boat && <group ref={boatRef} position={[2.6, -0.18, 5.2]}><TravelBoat /></group>}
  </group>;
};

export const BALI_ITEM_IDS = ['bali_parasol', 'bali_daybed', 'bamboo_screen', 'flower_bowl', 'stone_lantern', 'festoon_lights', 'bamboo_torch'];
export const ISLAND_LIGHT_IDS = ['coconut_lantern', 'mini_lighthouse', 'mosaic_lamps', 'sandbar_dinner', ...COASTAL_LIGHT_IDS, 'stone_lantern', 'festoon_lights', 'bamboo_torch', 'fairy_jar', 'tea_lights', 'glow_mushrooms', 'solar_stake', 'paper_lantern_mini', 'shell_lamp'];

export const WarmLantern = ({ lit = true, illuminate = true }: { lit?: boolean; illuminate?: boolean }) => <group>
  <mesh><sphereGeometry args={[0.16, 12, 10]} /><meshStandardMaterial color={lit ? '#ffe3a3' : '#c9bfa4'} emissive="#ffbd62" emissiveIntensity={lit ? 1.8 : 0} roughness={0.7} /></mesh>
  {lit && illuminate && <DecorLight color="#ffcf8a" intensity={3} distance={7} decay={2} />}
</group>;

export const BaliItem = ({ kind, lit = true }: { kind: string; lit?: boolean }) => {
  if (kind === 'bali_parasol') return <group>
    <mesh position={[0, 1.25, 0]}><cylinderGeometry args={[0.045, 0.06, 2.5, 10]} /><meshStandardMaterial color="#9e7449" /></mesh>
    <mesh position={[0, 2.45, 0]}><coneGeometry args={[1.35, 0.45, 24]} /><meshStandardMaterial color="#f4e6c9" side={THREE.DoubleSide} /></mesh>
    {Array.from({ length: 24 }, (_, i) => <mesh key={i} position={[Math.cos(i / 24 * Math.PI * 2) * 1.3, 2.13, Math.sin(i / 24 * Math.PI * 2) * 1.3]}><cylinderGeometry args={[0.015, 0.015, 0.22, 6]} /><meshStandardMaterial color="#e9d1a2" /></mesh>)}
  </group>;
  if (kind === 'bali_daybed') return <group>
    <mesh position={[0, 0.2, 0]}><boxGeometry args={[1.5, 0.4, 2.2]} /><meshStandardMaterial color="#986a43" /></mesh>
    <mesh position={[0, 0.47, 0]}><boxGeometry args={[1.4, 0.18, 2.1]} /><meshStandardMaterial color="#faf0da" /></mesh>
    {[-0.4, 0.4].map(x => <mesh key={x} position={[x, 0.63, -0.7]} rotation={[0.1, 0, 0]}><boxGeometry args={[0.55, 0.18, 0.5]} /><meshStandardMaterial color={x < 0 ? '#b66b4e' : '#729780'} /></mesh>)}
  </group>;
  if (kind === 'bamboo_screen') return <group>
    {Array.from({ length: 12 }, (_, i) => <group key={i} position={[i * 0.16 - 0.88, 1, 0]}>
      <mesh><cylinderGeometry args={[0.065, 0.07, 2, 8]} /><meshStandardMaterial color={i % 2 ? '#a4a269' : '#bcb479'} /></mesh>
      {[ -0.65, 0, 0.65 ].map(y => <mesh key={y} position={[0, y, 0]}><cylinderGeometry args={[0.073, 0.073, 0.035, 8]} /><meshStandardMaterial color="#817e4c" /></mesh>)}
    </group>)}
  </group>;
  if (kind === 'flower_bowl') return <group>
    <mesh position={[0, 0.18, 0]}><cylinderGeometry args={[0.6, 0.4, 0.36, 24]} /><meshStandardMaterial color="#75796d" /></mesh>
    <mesh position={[0, 0.365, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.54, 24]} /><meshStandardMaterial color="#75c3bd" roughness={0.15} /></mesh>
    {Array.from({ length: 9 }, (_, i) => <group key={i} position={[Math.cos(i * 2.4) * (i % 2 ? 0.35 : 0.18), 0.39, Math.sin(i * 2.4) * 0.34]}>
      {Array.from({ length: 5 }, (_, p) => <mesh key={p} position={[Math.cos(p * 1.256) * 0.055, 0, Math.sin(p * 1.256) * 0.055]} scale={[1, 0.3, 1]}><sphereGeometry args={[0.055, 8, 6]} /><meshStandardMaterial color={i % 2 ? '#fff0ba' : '#f3a0b5'} /></mesh>)}
    </group>)}
  </group>;
  if (kind === 'stone_lantern') {
    // Balinese temple lantern: stepped base, carved column, a chamber with arched windows,
    // a three-tier roof with lifted corners, soft moss and a frangipani offering at its feet.
    const stone = '#a49c8a', light = '#bdb5a2', dark = '#857d6c', moss = '#8fae6e';
    const mat = (c: string) => <meshStandardMaterial color={c} roughness={0.95} />;
    return <group>
      {[[0.78, 0.1, 0.05], [0.64, 0.1, 0.15], [0.5, 0.08, 0.24]].map(([w, h, y], i) => <RoundedBox key={i} args={[w, h, w]} radius={0.025} smoothness={2} position={[0, y, 0]}>{mat(i % 2 ? light : stone)}</RoundedBox>)}
      {/* Moss creeping over the base */}
      {[[0.3, 0.1, 0.32], [-0.33, 0.1, -0.2], [0.22, 0.2, -0.26]].map(([x, y, z], i) => <mesh key={i} position={[x, y, z]} scale={[1, 0.35, 1]}><sphereGeometry args={[0.07, 10, 8]} /><meshStandardMaterial color={moss} roughness={1} /></mesh>)}
      {/* Carved octagonal column with a band */}
      <mesh position={[0, 0.5, 0]}><cylinderGeometry args={[0.13, 0.16, 0.55, 8]} />{mat(stone)}</mesh>
      <mesh position={[0, 0.5, 0]}><cylinderGeometry args={[0.175, 0.175, 0.07, 8]} />{mat(dark)}</mesh>
      <mesh position={[0, 0.8, 0]}><cylinderGeometry args={[0.3, 0.17, 0.1, 8]} />{mat(light)}</mesh>
      {/* Lantern chamber: four corner posts, arched windows glowing from inside */}
      {[-1, 1].flatMap(x => [-1, 1].map(z => <mesh key={`${x}${z}`} position={[x * 0.19, 1.02, z * 0.19]}><boxGeometry args={[0.07, 0.36, 0.07]} />{mat(stone)}</mesh>))}
      {[0, Math.PI / 2, Math.PI, -Math.PI / 2].map(r => <group key={r} rotation={[0, r, 0]}>
        <mesh position={[0, 1.18, 0.2]}><boxGeometry args={[0.34, 0.06, 0.04]} />{mat(light)}</mesh>
        <mesh position={[0, 1.08, 0.2]} rotation={[0, 0, Math.PI]}><torusGeometry args={[0.1, 0.018, 6, 14, Math.PI]} />{mat(light)}</mesh>
      </group>)}
      <mesh position={[0, 1.0, 0]}><boxGeometry args={[0.3, 0.3, 0.3]} /><meshStandardMaterial color={lit ? '#ffe3a3' : '#d8cfb6'} emissive="#ffbd62" emissiveIntensity={lit ? 1.1 : 0} transparent opacity={0.85} /></mesh>
      <group position={[0, 1.0, 0]}><WarmLantern lit={lit} /></group>
      {/* Three-tier roof with upturned corners and a lotus finial */}
      {[[0.66, 0.08, 1.27], [0.48, 0.07, 1.39], [0.3, 0.06, 1.5]].map(([w, h, y], i) => <group key={i} position={[0, y, 0]}>
        <mesh rotation={[0, Math.PI / 4, 0]}><cylinderGeometry args={[w * 0.5, w * 0.72, h, 4]} />{mat(i % 2 ? light : stone)}</mesh>
        {[0, 1, 2, 3].map(c => <mesh key={c} position={[Math.cos(c * Math.PI / 2 + Math.PI / 4) * w * 0.66, h * 0.6, Math.sin(c * Math.PI / 2 + Math.PI / 4) * w * 0.66]} rotation={[0, -(c * Math.PI / 2 + Math.PI / 4), 0.6]}><coneGeometry args={[0.025, 0.09, 6]} />{mat(dark)}</mesh>)}
      </group>)}
      <mesh position={[0, 1.6, 0]}><sphereGeometry args={[0.07, 12, 10]} />{mat(light)}</mesh>
      <mesh position={[0, 1.7, 0]}><coneGeometry args={[0.035, 0.12, 8]} />{mat(stone)}</mesh>
      {/* Frangipani offering on the step */}
      <group position={[0.2, 0.2, 0.26]}>
        <mesh scale={[1, 0.35, 1]}><cylinderGeometry args={[0.08, 0.06, 0.05, 10]} /><meshStandardMaterial color="#c9a86a" /></mesh>
        {[0, 1, 2, 3, 4].map(i => <mesh key={i} position={[Math.cos(i * 1.256) * 0.03, 0.02, Math.sin(i * 1.256) * 0.03]} rotation={[-Math.PI / 2 + 0.3, 0, i * 1.256]} scale={[1, 0.55, 1]}><circleGeometry args={[0.025, 10]} /><meshStandardMaterial color="#fffaf0" side={THREE.DoubleSide} /></mesh>)}
        <mesh position={[0, 0.028, 0]}><sphereGeometry args={[0.012, 8, 6]} /><meshStandardMaterial color="#ffcf4a" /></mesh>
      </group>
    </group>;
  }
  if (kind === 'bamboo_torch') return <group>
    <mesh position={[0, 0.85, 0]}><cylinderGeometry args={[0.055, 0.075, 1.7, 8]} /><meshStandardMaterial color="#a4844e" /></mesh>
    <mesh position={[0, 1.72, 0]}><cylinderGeometry args={[0.15, 0.08, 0.25, 8]} /><meshStandardMaterial color="#66472f" /></mesh>
    <group position={[0, 1.94, 0]}><WarmLantern lit={lit} /></group>
  </group>;
  if (kind === 'festoon_lights') return <group>
    <mesh><tubeGeometry args={[new THREE.CatmullRomCurve3(Array.from({ length: 17 }, (_, i) => { const x = i / 16 * 4 - 2; return new THREE.Vector3(x, 2.8 - 0.45 * (1 - (x / 2) ** 2), 0); })), 24, 0.014, 5, false]} /><meshStandardMaterial color="#594c36" /></mesh>
    {lit && <pointLight position={[0, 2.2, 0]} color="#ffcf8a" intensity={6} distance={9} decay={2} />}
    {[-2, 2].map(x => <mesh key={x} position={[x, 1.4, 0]}><cylinderGeometry args={[0.045, 0.06, 2.8, 8]} /><meshStandardMaterial color="#735439" /></mesh>)}
    {Array.from({ length: 17 }, (_, i) => {
      const x = i / 16 * 4 - 2;
      const y = 2.8 - 0.45 * (1 - (x / 2) ** 2);
      return <group key={i} position={[x, y, 0]}>
        <mesh><sphereGeometry args={[0.025, 6, 6]} /><meshStandardMaterial color="#594c36" /></mesh>
        {i % 2 === 0 && <group position={[0, -0.1, 0]} scale={0.5}><WarmLantern lit={lit} illuminate={false} /></group>}
      </group>;
    })}
  </group>;
  return null;
};
