import { Bicycle, YogaMat } from './MovementActivities';
import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { GameItem } from '../types';
import { GROW_TIME } from '../services/retreatActivities';

function Steam({ y = 1 }: { y?: number }) {
  const group = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    group.current?.children.forEach((child, i) => {
      const phase = (clock.elapsedTime * 0.25 + i / 5) % 1;
      child.position.set(Math.sin(i * 2 + phase * 3) * 0.22, y + phase * 0.7, Math.cos(i * 2) * 0.2);
      child.scale.setScalar(0.12 + phase * 0.18);
      ((child as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = (1 - phase) * 0.2;
    });
  });
  return <group ref={group}>{Array.from({ length: 5 }, (_, i) => <mesh key={i}><sphereGeometry args={[1, 10, 8]} /><meshBasicMaterial color="#fff8ec" transparent depthWrite={false} /></mesh>)}</group>;
}

export function RetreatModel({ item, cooking = false }: { item: GameItem; cooking?: boolean }) {
  if (item.itemId === 'bicycle') return <Bicycle />;
  if (item.itemId === 'yoga_mat') return <YogaMat />;
  if (item.itemId === 'vegetable_patch') {
    const planted = item.itemState?.plantedAt;
    const mature = planted && Date.now() - planted >= GROW_TIME;
    const crop = item.itemState?.crop;
    return <group>
      <mesh position={[0, 0.09, 0]}><boxGeometry args={[1.5, 0.18, 1.3]} /><meshStandardMaterial color="#805735" /></mesh>
      <mesh position={[0, 0.19, 0]}><boxGeometry args={[1.35, 0.05, 1.15]} /><meshStandardMaterial color="#423326" /></mesh>
      {planted && [-0.4, 0, 0.4].flatMap(x => [-0.32, 0.32].map(z => <group key={`${x}-${z}`} position={[x, 0.22, z]} scale={mature ? 1 : 0.45}>
        <mesh position={[0, 0.15, 0]}><cylinderGeometry args={[0.018, 0.025, 0.3, 6]} /><meshStandardMaterial color="#47793b" /></mesh>
        {[-1, 1].map(side => <mesh key={side} position={[side * 0.06, 0.17, 0]} scale={[1.5, 0.5, 1]}><sphereGeometry args={[0.07, 8, 6]} /><meshStandardMaterial color="#6b9c47" /></mesh>)}
        {crop === 'tomato' ? <mesh position={[0.06, 0.25, 0.03]}><sphereGeometry args={[0.065, 10, 8]} /><meshStandardMaterial color={mature ? '#df5944' : '#9bbd63'} /></mesh> : <mesh position={[0, 0.34, 0]}><coneGeometry args={[0.045, 0.18, 8]} /><meshStandardMaterial color="#71a04f" /></mesh>}
      </group>))}
    </group>;
  }
  if (item.itemId === 'outdoor_kitchen') return <group>
    <mesh position={[0, 0.23, 0]}><boxGeometry args={[1.6, 0.46, 0.7]} /><meshStandardMaterial color="#986e4b" /></mesh>
    <mesh position={[0, 0.49, 0]}><boxGeometry args={[1.7, 0.08, 0.8]} /><meshStandardMaterial color="#d7d4c4" /></mesh>
    <mesh position={[0.35, 0.55, 0]}><cylinderGeometry args={[0.23, 0.23, 0.045, 24]} /><meshStandardMaterial color="#383d3c" /></mesh>
    <mesh position={[0.35, 0.64, 0]}><cylinderGeometry args={[0.18, 0.13, 0.15, 20]} /><meshStandardMaterial color="#727b77" metalness={0.5} roughness={0.35} /></mesh>
    <mesh position={[-0.4, 0.55, 0]}><boxGeometry args={[0.45, 0.035, 0.35]} /><meshStandardMaterial color="#c89c66" /></mesh>
    {item.itemState?.meal && <mesh position={[-0.4, 0.59, 0]}><sphereGeometry args={[0.12, 12, 8]} /><meshStandardMaterial color={item.itemState.meal === 'drip' ? '#67432b' : '#f0d793'} /></mesh>}
    {cooking && <group position={[0.35, 0, 0]}><Steam y={0.7} /></group>}
  </group>;
  if (item.itemId === 'nordic_sauna') return <group>
    <mesh position={[0, 0.12, 0]}><boxGeometry args={[2.5, 0.24, 2.3]} /><meshStandardMaterial color="#ad835b" /></mesh>
    {[-1.2, 1.2].map(x => <mesh key={x} position={[x, 1.15, 0]}><boxGeometry args={[0.12, 2.1, 2.3]} /><meshStandardMaterial color="#b68e62" /></mesh>)}
    <mesh position={[0, 1.15, -1.08]}><boxGeometry args={[2.5, 2.1, 0.12]} /><meshStandardMaterial color="#bc976c" /></mesh>
    <mesh position={[0, 2.24, 0]}><boxGeometry args={[2.7, 0.18, 2.5]} /><meshStandardMaterial color="#595f50" /></mesh>
    <mesh position={[0, 0.38, -0.65]}><boxGeometry args={[2, 0.36, 0.6]} /><meshStandardMaterial color="#d1a775" /></mesh>
    <mesh position={[-0.8, 0.6, 0.45]}><cylinderGeometry args={[0.22, 0.18, 0.7, 12]} /><meshStandardMaterial color="#474e48" /></mesh>
    {[0,1,2].map(i => <mesh key={i} position={[-0.8 + i * 0.09, 0.98, 0.45]}><sphereGeometry args={[0.09, 8, 6]} /><meshStandardMaterial color="#64645b" /></mesh>)}
    <pointLight position={[0, 1.7, -0.6]} color="#ffce87" intensity={2} distance={4} />
    <Steam y={1} />
  </group>;
  if (item.itemId === 'japanese_onsen') return <group>
    <mesh position={[0, 0.2, 0]}><cylinderGeometry args={[1.35, 1.4, 0.4, 24]} /><meshStandardMaterial color="#687267" /></mesh>
    <mesh position={[0, 0.43, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[1.12, 32]} /><meshStandardMaterial color="#9ecfc6" roughness={0.12} /></mesh>
    {Array.from({ length: 14 }, (_, i) => <mesh key={i} position={[Math.cos(i / 14 * Math.PI * 2) * 1.28, 0.46, Math.sin(i / 14 * Math.PI * 2) * 1.28]} scale={[1.4, 0.8, 1]}><sphereGeometry args={[0.22, 10, 8]} /><meshStandardMaterial color={i % 2 ? '#88917e' : '#9ba28e'} /></mesh>)}
    <Steam y={0.5} />
  </group>;
  return null;
}
