import React from 'react';
import * as THREE from 'three';

/**
 * Sauna headwear, worn as accessories. Placed in the same head space as the baseball cap ('HAT').
 * - SAUNA_HAT_FELT: classic wool-felt bell hat with a rolled brim and a hanging loop.
 * - SAUNA_HAT_MUSHROOM: round coral mushroom hat with cream spots (popular in Japanese sauna culture).
 * - YANGMEORI_TOWEL: Korean jjimjilbang "sheep head" towel, a band with a roll over each ear.
 * Materials are shared module-level toon materials so many hats cost almost nothing extra.
 */
export const SAUNA_HAT_IDS = ['SAUNA_HAT_FELT', 'SAUNA_HAT_MUSHROOM', 'YANGMEORI_TOWEL'];

const toon = (color: string, side: THREE.Side = THREE.FrontSide) => new THREE.MeshToonMaterial({ color, side });
const M = { felt: toon('#e6d6bd', THREE.DoubleSide), feltDark: toon('#c9b28c'), coral: toon('#f39a8c'), cream: toon('#fff4e0'), towel: toon('#f7c9d6'), towelDark: toon('#eab0c0', THREE.DoubleSide) };

function FeltHat() {
  return <group position={[0, 0.1, -0.01]}>
    <mesh position={[0, 0.13, 0]} material={M.felt}><cylinderGeometry args={[0.19, 0.285, 0.26, 28, 1, true]} /></mesh>
    <mesh position={[0, 0.26, 0]} scale={[1, 0.5, 1]} material={M.felt}><sphereGeometry args={[0.19, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
    <mesh position={[0, 0.005, 0]} rotation={[Math.PI / 2, 0, 0]} material={M.feltDark}><torusGeometry args={[0.285, 0.035, 8, 32]} /></mesh>
    <mesh position={[0, 0.36, 0]} material={M.feltDark}><torusGeometry args={[0.035, 0.01, 6, 14]} /></mesh>
  </group>;
}

function MushroomHat() {
  const spots: [number, number][] = [[0.3, 0.6], [1.6, 0.9], [2.9, 0.5], [4.2, 0.8], [5.4, 0.55], [0.9, 1.15]];
  return <group position={[0, 0.06, -0.01]}>
    <mesh scale={[1, 0.78, 1]} material={M.coral}><sphereGeometry args={[0.34, 28, 16, 0, Math.PI * 2, 0, 1.55]} /></mesh>
    {spots.map(([phi, theta], i) => {
      const r = 0.34;
      const p = new THREE.Vector3(r * Math.sin(theta) * Math.cos(phi), r * Math.cos(theta) * 0.78, r * Math.sin(theta) * Math.sin(phi));
      return <mesh key={i} position={p} scale={[1, 0.35, 1]} material={M.cream}><sphereGeometry args={[0.045, 10, 8]} /></mesh>;
    })}
    <mesh position={[0, 0.01, 0]} rotation={[Math.PI / 2, 0, 0]} material={M.cream}><torusGeometry args={[0.31, 0.02, 6, 32]} /></mesh>
  </group>;
}

function YangmeoriTowel() {
  return <group position={[0, 0.08, -0.01]}>
    <mesh rotation={[Math.PI / 2 - 0.12, 0, 0]} material={M.towel}><torusGeometry args={[0.255, 0.05, 10, 32]} /></mesh>
    {[-1, 1].map(side => <group key={side} position={[side * 0.2, 0.1, -0.02]} rotation={[0, 0, side * 0.35]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} material={M.towel}><cylinderGeometry args={[0.085, 0.085, 0.17, 16]} /></mesh>
      {[-1, 1].map(end => <mesh key={end} position={[0, 0, end * 0.086]} material={M.towelDark}><circleGeometry args={[0.08, 16]} /></mesh>)}
    </group>)}
  </group>;
}

export default function SaunaHats({ accessories }: { accessories: string[] }) {
  if (accessories.includes('SAUNA_HAT_FELT')) return <FeltHat />;
  if (accessories.includes('SAUNA_HAT_MUSHROOM')) return <MushroomHat />;
  if (accessories.includes('YANGMEORI_TOWEL')) return <YangmeoriTowel />;
  return null;
}
