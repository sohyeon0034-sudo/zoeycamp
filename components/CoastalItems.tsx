import React, { useMemo } from 'react';
import DecorLight from './DecorLight';
import * as THREE from 'three';
import { Text } from '@react-three/drei';

export const COASTAL_LIGHT_IDS = ['coast_arc_lamp', 'coast_globe_lamp', 'nautical_lamp', 'coast_bollard'];
export const COASTAL_ITEM_IDS = [...COASTAL_LIGHT_IDS, 'beach_shower', 'lifeguard_tower', 'surfboard_rack', 'striped_parasol', 'coastal_bench'];

function Glow({ lit, color = '#ffe4b5', radius = 0.1 }: { lit: boolean; color?: string; radius?: number }) {
  return <mesh><sphereGeometry args={[radius, 16, 12]} /><meshStandardMaterial color={lit ? color : '#c9d4d1'} emissive={color} emissiveIntensity={lit ? 1.6 : 0} roughness={0.3} /></mesh>;
}

export default function CoastalItem({ kind, lit = true }: { kind: string; lit?: boolean }) {
  const arc = useMemo(() => new THREE.CatmullRomCurve3([new THREE.Vector3(0,0,0), new THREE.Vector3(0,1.6,0), new THREE.Vector3(0.08,2.5,0), new THREE.Vector3(0.5,2.85,0), new THREE.Vector3(0.9,2.65,0)]), []);
  if (kind === 'coast_arc_lamp') return <group>
    <mesh><tubeGeometry args={[arc, 28, 0.045, 10, false]} /><meshStandardMaterial color="#c3d5d5" metalness={0.55} roughness={0.4} /></mesh>
    <mesh position={[0,0.05,0]}><cylinderGeometry args={[0.15,0.19,0.1,16]} /><meshStandardMaterial color="#9cafac" /></mesh>
    <mesh position={[0.9,2.63,0]}><cylinderGeometry args={[0.25,0.19,0.09,20]} /><meshStandardMaterial color="#e2ebe7" /></mesh>
    <group position={[0.9,2.55,0]}><Glow lit={lit} radius={0.09} />{lit && <DecorLight intensity={4} distance={8} color="#fff0cf" decay={2} />}</group>
  </group>;
  if (kind === 'coast_globe_lamp') return <group>
    <mesh position={[0,1.2,0]}><cylinderGeometry args={[0.045,0.075,2.4,12]} /><meshStandardMaterial color="#477d79" /></mesh>
    <mesh position={[0,2.2,0]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[0.035,0.035,0.85,10]} /><meshStandardMaterial color="#477d79" /></mesh>
    {[-0.4,0.4].map(x => <group key={x} position={[x,2.35,0]}><Glow lit={lit} radius={0.2} /></group>)}
    {lit && <DecorLight position={[0,2.35,0]} intensity={5} distance={8} color="#ffe4b5" decay={2} />}
  </group>;
  if (kind === 'nautical_lamp') return <group>
    <mesh position={[0,1.15,0]}><cylinderGeometry args={[0.065,0.09,2.3,12]} /><meshStandardMaterial color="#edf1e4" /></mesh>
    <group position={[0,2.35,0]}>
      <mesh><boxGeometry args={[0.38,0.48,0.38]} /><meshStandardMaterial color="#b8ded7" transparent opacity={0.2} depthWrite={false} /></mesh>
      {[-0.19,0.19].flatMap(x => [-0.19,0.19].map(z => <mesh key={`${x}${z}`} position={[x,0,z]}><boxGeometry args={[0.025,0.5,0.025]} /><meshStandardMaterial color="#527574" /></mesh>))}
      <mesh position={[0,0.32,0]} rotation={[0,Math.PI/4,0]}><coneGeometry args={[0.37,0.24,4]} /><meshStandardMaterial color="#527574" /></mesh>
      <Glow lit={lit} />{lit && <DecorLight intensity={4} distance={7} color="#ffe4b5" decay={2} />}
    </group>
  </group>;
  if (kind === 'coast_bollard') return <group>
    <mesh position={[0,0.35,0]}><cylinderGeometry args={[0.1,0.12,0.7,14]} /><meshStandardMaterial color="#63817b" /></mesh>
    <mesh position={[0,0.62,0]}><cylinderGeometry args={[0.105,0.105,0.16,14]} /><meshStandardMaterial color="#f6ebce" emissive="#ffd99c" emissiveIntensity={lit ? 1.5 : 0} /></mesh>
    {lit && <DecorLight position={[0,0.65,0]} intensity={1.8} distance={4.5} color="#ffe3b0" decay={2} />}
  </group>;
  if (kind === 'beach_shower') return <group>
    <mesh position={[0,0.04,0]}><boxGeometry args={[0.85,0.08,0.85]} /><meshStandardMaterial color="#c8c7b4" /></mesh>
    <mesh position={[0,1.15,0]}><cylinderGeometry args={[0.045,0.045,2.3,12]} /><meshStandardMaterial color="#aac6c5" metalness={0.5} /></mesh>
    <mesh position={[0,2.28,0.18]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[0.04,0.04,0.4,10]} /><meshStandardMaterial color="#aac6c5" /></mesh>
    <mesh position={[0,2.25,0.38]}><cylinderGeometry args={[0.17,0.17,0.05,18]} /><meshStandardMaterial color="#d1e0d9" /></mesh>
    <mesh position={[0,1,0.055]}><sphereGeometry args={[0.06,12,8]} /><meshStandardMaterial color="#da8268" /></mesh>
  </group>;
  if (kind === 'lifeguard_tower') return <group>
    {[-0.6,0.6].flatMap(x => [-0.5,0.5].map(z => <mesh key={`${x}${z}`} position={[x,0.6,z]}><boxGeometry args={[0.09,1.2,0.09]} /><meshStandardMaterial color="#b79e73" /></mesh>))}
    <mesh position={[0,1.2,0]}><boxGeometry args={[1.5,0.12,1.3]} /><meshStandardMaterial color="#e3c797" /></mesh>
    <mesh position={[0,1.75,0]}><boxGeometry args={[1.3,1,1.1]} /><meshStandardMaterial color="#edf1da" /></mesh>
    {[-0.45,0.45].map(x => <mesh key={x} position={[x,1.9,0.56]}><boxGeometry args={[0.37,0.35,0.015]} /><meshStandardMaterial color="#83b6b9" /></mesh>)}
    <mesh position={[0,2.31,0]} rotation={[0,0,0.07]}><boxGeometry args={[1.7,0.12,1.5]} /><meshStandardMaterial color="#c9795c" /></mesh>
    <Text position={[0,1.55,0.565]} fontSize={0.13} color="#427a7a">SURF RESCUE</Text>
    {[-0.3,0.3].map(x => <mesh key={x} position={[x,0.6,0.92]} rotation={[0.4,0,0]}><boxGeometry args={[0.05,1.3,0.06]} /><meshStandardMaterial color="#c2ad87" /></mesh>)}
    {[0.25,0.5,0.75,1].map(y => <mesh key={y} position={[0,y,1.16-y*0.4]}><boxGeometry args={[0.65,0.055,0.12]} /><meshStandardMaterial color="#c2ad87" /></mesh>)}
  </group>;
  if (kind === 'surfboard_rack') return <group>
    {[-0.7,0.7].map(x => <mesh key={x} position={[x,0.55,-0.18]}><boxGeometry args={[0.08,1.1,0.12]} /><meshStandardMaterial color="#b39970" /></mesh>)}
    <mesh position={[0,0.65,-0.18]}><boxGeometry args={[1.6,0.08,0.12]} /><meshStandardMaterial color="#b39970" /></mesh>
    {[-0.5,0,0.5].map((x,i) => <group key={x} position={[x,0.87,0]} rotation={[0,0,(i-1)*0.08]}>
      <mesh scale={[0.2,0.85,0.045]}><sphereGeometry args={[1,20,16]} /><meshStandardMaterial color={['#efb96c','#93c4be','#d68a79'][i]} /></mesh>
      <mesh position={[0,0,0.046]}><boxGeometry args={[0.035,1.3,0.006]} /><meshStandardMaterial color="#fff3dc" /></mesh>
    </group>)}
  </group>;
  if (kind === 'striped_parasol') return <group>
    <mesh position={[0,1,0]}><cylinderGeometry args={[0.03,0.04,2,10]} /><meshStandardMaterial color="#e3cfaa" /></mesh>
    {Array.from({length:12},(_,i) => <mesh key={i} position={[0,2.04,0]}><coneGeometry args={[1.05,0.4,4,1,true,i*Math.PI/6,Math.PI/6]} /><meshStandardMaterial color={i%2 ? '#fff5da' : '#68a5a6'} side={THREE.DoubleSide} /></mesh>)}
  </group>;
  if (kind === 'coastal_bench') return <group>
    {[-0.62,0.62].map(x => <mesh key={x} position={[x,0.23,0]}><boxGeometry args={[0.09,0.46,0.5]} /><meshStandardMaterial color="#edf0e0" /></mesh>)}
    {[-0.16,0,0.16].map(z => <mesh key={z} position={[0,0.47,z]}><boxGeometry args={[1.6,0.065,0.14]} /><meshStandardMaterial color="#81aaa2" /></mesh>)}
    {[-0.65,0.65].map(x => <mesh key={x} position={[x,0.67,-0.22]}><boxGeometry args={[0.06,0.5,0.06]} /><meshStandardMaterial color="#edf0e0" /></mesh>)}
    {[0.7,0.86].map(y => <mesh key={y} position={[0,y,-0.22]}><boxGeometry args={[1.6,0.13,0.055]} /><meshStandardMaterial color="#81aaa2" /></mesh>)}
  </group>;
  return null;
}
