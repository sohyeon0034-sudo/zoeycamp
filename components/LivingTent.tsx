import React, { useMemo } from 'react';
import * as THREE from 'three';
import { TentState } from '../types';

export default function LivingTent({ tent, texture, color }: { tent: TentState; texture: THREE.Texture; color: string }) {
  const scale = tent.size === 'SMALL' ? 0.8 : tent.size === 'LARGE' ? 1.2 : 1;
  const timber = '#765d45';
  const fabric = { color, map: texture, roughness: 0.92, side: THREE.DoubleSide };
  const gable = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-1.6, 2.08); shape.lineTo(0, 2.9); shape.lineTo(1.6, 2.08); shape.closePath();
    return shape;
  }, []);
  return <group scale={scale}>
    {/* Raised groundsheet and porch make the interior read as a usable room. */}
    <mesh position={[0, 0.045, 0.55]} receiveShadow><boxGeometry args={[3.3, 0.09, 4.8]} /><meshStandardMaterial color="#9c805d" roughness={0.9} /></mesh>
    <mesh position={[0, 0.098, -0.1]} receiveShadow><boxGeometry args={[3.12, 0.016, 3.45]} /><meshStandardMaterial color={tent.rug === 'BLUE_FUR' ? '#709fa8' : tent.rug === 'SILVER' ? '#b5bcb4' : tent.rug === 'VINTAGE' ? '#b17c68' : '#bc9c75'} /></mesh>
    {/* Solid lower walls with genuine window openings on both sides. */}
    {[-1, 1].map(side => <group key={side}>
      <mesh position={[side * 1.6, 0.48, 0]} castShadow><boxGeometry args={[0.045, 0.8, 3.6]} /><meshStandardMaterial {...fabric} /></mesh>
      <mesh position={[side * 1.6, 1.97, 0]} castShadow><boxGeometry args={[0.045, 0.26, 3.6]} /><meshStandardMaterial {...fabric} /></mesh>
      {[-1.35, 1.35].map(z => <mesh key={z} position={[side * 1.6, 1.36, z]} castShadow><boxGeometry args={[0.045, 1.02, 0.9]} /><meshStandardMaterial {...fabric} /></mesh>)}
      <mesh position={[side * 1.605, 1.36, 0]}><boxGeometry args={[0.012, 0.94, 1.8]} /><meshStandardMaterial color="#a4c4bf" transparent opacity={0.2} roughness={0.25} depthWrite={false} /></mesh>
      <mesh position={[side * 1.62, 1.36, 0]}><boxGeometry args={[0.03, 1.03, 0.035]} /><meshStandardMaterial color={timber} /></mesh>
      <mesh position={[side * 1.62, 1.36, 0]}><boxGeometry args={[0.03, 0.035, 1.8]} /><meshStandardMaterial color={timber} /></mesh>
      <mesh position={[side * 1.56, 1.36, -0.83]}><boxGeometry args={[0.05, 1, 0.14]} /><meshStandardMaterial color="#efe2c6" /></mesh>
    </group>)}
    <mesh position={[0, 1.1, -1.8]} castShadow><boxGeometry args={[3.2, 2.05, 0.045]} /><meshStandardMaterial {...fabric} /></mesh>
    {/* Full-height double entrance, not a doorway painted on a closed shell. */}
    {[-1, 1].map(side => <mesh key={side} position={[side * 1.22, 1.08, 1.8]} castShadow><boxGeometry args={[0.76, 2.05, 0.045]} /><meshStandardMaterial {...fabric} /></mesh>)}
    {[1.82, -1.82].map(z => <mesh key={z} position={[0, 0, z]}><shapeGeometry args={[gable]} /><meshStandardMaterial {...fabric} /></mesh>)}
    {tent.isDoorOpen ? [-1, 1].map(side => <mesh key={side} position={[side * 0.85, 1.12, 1.83]}><cylinderGeometry args={[0.085, 0.085, 1.98, 12]} /><meshStandardMaterial {...fabric} /></mesh>) : [-1, 1].map(side => <mesh key={side} position={[side * 0.42, 1.08, 1.84]}><boxGeometry args={[0.84, 2.04, 0.025]} /><meshStandardMaterial {...fabric} /></mesh>)}
    {/* Broad fabric roof, exposed poles, and a usable front awning. */}
    {[-1, 1].map(side => <mesh key={side} position={[side * 0.85, 2.5, 0]} rotation={[0, 0, side * -0.45]} castShadow><boxGeometry args={[1.91, 0.055, 3.95]} /><meshStandardMaterial {...fabric} /></mesh>)}
    <mesh position={[0, 2.92, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.035, 0.035, 3.95, 10]} /><meshStandardMaterial color={timber} /></mesh>
    {[-1.55, 1.55].flatMap(x => [-1.75, 1.75].map(z => <mesh key={`${x}-${z}`} position={[x, 1.1, z]}><cylinderGeometry args={[0.035, 0.04, 2.12, 10]} /><meshStandardMaterial color={timber} /></mesh>))}
    <mesh position={[0, 2.05, 2.48]} rotation={[0.12, 0, 0]} castShadow><boxGeometry args={[3.35, 0.045, 1.45]} /><meshStandardMaterial color={tent.type === 'TRIANGLE' ? color : '#e5d3ad'} map={tent.type === 'TRIANGLE' ? texture : undefined} side={THREE.DoubleSide} /></mesh>
    {[-1.58, 1.58].map(x => <mesh key={x} position={[x, 1.02, 3.14]}><cylinderGeometry args={[0.025, 0.03, 2.04, 8]} /><meshStandardMaterial color={timber} /></mesh>)}
    {/* Keep the middle free for the avatar; furniture stays against the walls. */}
    <mesh position={[0.98, 0.18, -0.75]}><boxGeometry args={[0.68, 0.2, 1.5]} /><meshStandardMaterial color="#d9ceb3" /></mesh>
    <mesh position={[0.98, 0.31, -1.2]}><boxGeometry args={[0.53, 0.12, 0.37]} /><meshStandardMaterial color="#98ac94" /></mesh>
    <group position={[-1.1, 0.1, -0.45]}>
      <mesh position={[0, 0.15, 0]}><cylinderGeometry args={[0.29, 0.25, 0.3, 20]} /><meshStandardMaterial color="#ad8a61" /></mesh>
      <mesh position={[0, 0.37, 0]}><boxGeometry args={[0.3, 0.13, 0.12]} /><meshStandardMaterial color="#e5d9bc" /></mesh>
      <mesh position={[-0.07, 0.37, 0.065]}><circleGeometry args={[0.04, 14]} /><meshStandardMaterial color="#675f50" /></mesh>
    </group>
    <mesh position={[0.4, 0.16, 0.55]} scale={[1, 0.32, 1]}><sphereGeometry args={[0.25, 20, 12]} /><meshStandardMaterial color="#a3b194" /></mesh>
    <mesh position={[0, 2.35, 0]}><cylinderGeometry args={[0.012, 0.012, 0.85, 8]} /><meshStandardMaterial color={timber} /></mesh>
    <mesh position={[0, 1.87, 0]}><sphereGeometry args={[0.105, 16, 12]} /><meshStandardMaterial color={tent.isLit ? '#fff1c7' : '#c6bd9e'} emissive="#ffd49a" emissiveIntensity={tent.isLit ? 1.4 : 0} /></mesh>
    {tent.isLit && <pointLight position={[0, 1.8, 0]} color="#ffdca5" intensity={3} distance={6} decay={2} />}
  </group>;
}
