import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Steam } from './RetreatModels';
import { findTea, TEA_STAGES, teaProgress } from '../services/tea';

/**
 * Tea time on a table (origin = table top centre, -z = the diner's side):
 * a copper kettle pours into a glass teapot, the leaves colour the water while a little sand timer runs,
 * the pot tips into a cup in front of her, and the cup level drops as she sips.
 */
export default function TeaSet({ teaId, position, rotationY, topY }: { teaId: string; position: [number, number, number]; rotationY: number; topY: number }) {
  const tea = findTea(teaId);
  const kettle = useRef<THREE.Group>(null), pot = useRef<THREE.Group>(null);
  const potWater = useRef<THREE.Mesh>(null), cupWater = useRef<THREE.Mesh>(null), stream = useRef<THREE.Mesh>(null), stream2 = useRef<THREE.Mesh>(null);
  const sand = useRef<THREE.Mesh>(null), leaves = useRef<THREE.Group>(null);
  const clear = useMemo(() => new THREE.Color('#dff3f6'), []), brew = useMemo(() => new THREE.Color(tea.color), [tea.color]);
  const potMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#dff3f6', transparent: true, opacity: 0.8, roughness: 0.15 }), []);
  const cupMat = useMemo(() => new THREE.MeshStandardMaterial({ color: tea.color, roughness: 0.2 }), [tea.color]);
  useFrame(({ clock }) => {
    const k = teaProgress();
    const { pour, steep, serve } = TEA_STAGES;
    const ease = (a: number, b: number) => THREE.MathUtils.smoothstep(k, a, b);
    // Kettle tips forward while pouring, then settles back.
    const kTilt = k < pour ? Math.sin(Math.min(1, k / pour) * Math.PI) * 0.75 : 0;
    if (kettle.current) kettle.current.rotation.z = kTilt;
    if (stream.current) { stream.current.visible = k > pour * 0.18 && k < pour * 0.86; stream.current.scale.y = 0.85 + Math.sin(clock.elapsedTime * 22) * 0.06; }
    // Teapot water rises, then brews from clear to the tea's colour.
    const fill = ease(0.03, pour);
    const drain = ease(steep + 0.02, serve);
    if (potWater.current) { const f = Math.max(0.04, fill * (1 - drain * 0.7)); potWater.current.scale.set(1, f, 1); potWater.current.position.y = -0.002 + 0.06 * f; }
    potMat.color.copy(clear).lerp(brew, ease(pour, steep));
    if (leaves.current) leaves.current.children.forEach((c, i) => { c.position.y = 0.02 + fill * 0.05 + Math.sin(clock.elapsedTime * 1.3 + i) * 0.008; });
    // The pot leans toward the cup to serve.
    const pTilt = k > steep && k < serve ? Math.sin(((k - steep) / (serve - steep)) * Math.PI) * 0.8 : 0;
    if (pot.current) pot.current.rotation.x = -pTilt;
    if (stream2.current) stream2.current.visible = pTilt > 0.45;
    // Cup fills while serving, then goes down sip by sip.
    const cupFill = ease(steep + 0.03, serve) * (1 - ease(serve + 0.04, 1) * 0.85);
    if (cupWater.current) { cupWater.current.visible = cupFill > 0.03; cupWater.current.position.y = 0.006 + cupFill * 0.05; }
    // Sand timer runs through the steeping.
    if (sand.current) sand.current.scale.y = 1 - ease(pour, steep) * 0.95;
  });
  const copper = <meshStandardMaterial color="#c98552" metalness={0.55} roughness={0.3} />;
  return <group position={[position[0], topY, position[2]]} rotation={[0, rotationY, 0]} scale={1.6}>
    {/* Linen tray */}
    <mesh position={[0, 0.004, 0]}><boxGeometry args={[0.62, 0.008, 0.42]} /><meshStandardMaterial color="#efe6d6" roughness={0.9} /></mesh>
    {/* Kettle on the right, pivoting at its base edge toward the teapot */}
    <group position={[0.25, 0.008, 0.1]}>
      <group ref={kettle} position={[-0.07, 0, 0]}>
        <group position={[0.07, 0, 0]}>
          <mesh position={[0, 0.07, 0]} scale={[1, 0.85, 1]}>{<sphereGeometry args={[0.075, 18, 14]} />}{copper}</mesh>
          <mesh position={[0, 0.012, 0]}><cylinderGeometry args={[0.06, 0.062, 0.024, 18]} />{copper}</mesh>
          <mesh position={[-0.08, 0.08, 0]} rotation={[0, 0, 0.9]}><cylinderGeometry args={[0.008, 0.014, 0.09, 8]} />{copper}</mesh>
          <mesh position={[0, 0.16, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.05, 0.008, 6, 18, Math.PI]} /><meshStandardMaterial color="#3a2a20" /></mesh>
          <mesh position={[0, 0.135, 0]}><sphereGeometry args={[0.013, 8, 6]} /><meshStandardMaterial color="#3a2a20" /></mesh>
          <mesh ref={stream} position={[-0.115, 0.06, 0]}><cylinderGeometry args={[0.005, 0.004, 0.09, 6]} /><meshStandardMaterial color="#e8f7fb" transparent opacity={0.75} /></mesh>
        </group>
      </group>
    </group>
    {/* Glass teapot in the middle with leaves floating inside */}
    <group position={[0.0, 0.008, 0.1]}>
      <group ref={pot} position={[0, 0, -0.08]}>
        <group position={[0, 0, 0.08]}>
          <mesh position={[0, 0.06, 0]}><sphereGeometry args={[0.07, 20, 14]} /><meshStandardMaterial color="#ffffff" transparent opacity={0.28} roughness={0.05} depthWrite={false} /></mesh>
          <mesh ref={potWater} position={[0, 0.03, 0]} material={potMat}><sphereGeometry args={[0.062, 18, 12]} /></mesh>
          <group ref={leaves}>{[0, 1, 2, 3].map(i => <mesh key={i} position={[Math.cos(i * 1.7) * 0.025, 0.04, Math.sin(i * 1.7) * 0.025]} rotation={[0.4, i, 0.3]} scale={[1, 0.25, 0.6]}><sphereGeometry args={[0.012, 6, 4]} /><meshStandardMaterial color={tea.leaf} /></mesh>)}</group>
          <mesh position={[0, 0.13, 0]}><cylinderGeometry args={[0.03, 0.035, 0.02, 14]} /><meshStandardMaterial color="#ffffff" transparent opacity={0.4} /></mesh>
          <mesh position={[0, 0.06, -0.085]} rotation={[0.9, 0, 0]}><cylinderGeometry args={[0.007, 0.012, 0.06, 8]} /><meshStandardMaterial color="#ffffff" transparent opacity={0.45} /></mesh>
          <mesh position={[0, 0.07, 0.08]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.03, 0.007, 6, 14, Math.PI]} /><meshStandardMaterial color="#c9a46a" /></mesh>
          <mesh ref={stream2} position={[0, 0.03, -0.1]}><cylinderGeometry args={[0.004, 0.003, 0.06, 6]} /><meshStandardMaterial color={tea.color} transparent opacity={0.85} /></mesh>
          <Steam y={0.14} />
        </group>
      </group>
    </group>
    {/* Cup and saucer in front of her */}
    <group position={[0.0, 0.008, -0.12]}>
      <mesh position={[0, 0.004, 0]}><cylinderGeometry args={[0.065, 0.055, 0.008, 22]} /><meshStandardMaterial color="#fffaf2" /></mesh>
      <mesh position={[0, 0.035, 0]}><cylinderGeometry args={[0.045, 0.032, 0.055, 20, 1, true]} /><meshStandardMaterial color="#fffaf2" side={THREE.DoubleSide} /></mesh>
      <mesh ref={cupWater} position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} material={cupMat}><circleGeometry args={[0.042, 18]} /></mesh>
      <mesh position={[0.05, 0.035, 0]} rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[0.014, 0.004, 6, 12]} /><meshStandardMaterial color="#fffaf2" /></mesh>
    </group>
    {/* Sand timer and a little jar of leaves */}
    <group position={[-0.2, 0.008, 0.08]}>
      {[0.004, 0.096].map(y => <mesh key={y} position={[0, y, 0]}><cylinderGeometry args={[0.028, 0.028, 0.008, 12]} /><meshStandardMaterial color="#9a6b43" /></mesh>)}
      <mesh position={[0, 0.05, 0]}><cylinderGeometry args={[0.02, 0.02, 0.085, 10]} /><meshStandardMaterial color="#ffffff" transparent opacity={0.3} /></mesh>
      <mesh ref={sand} position={[0, 0.072, 0]}><coneGeometry args={[0.015, 0.035, 10]} /><meshStandardMaterial color="#e9c98a" /></mesh>
      <mesh position={[0, 0.022, 0]}><coneGeometry args={[0.016, 0.03, 10]} /><meshStandardMaterial color="#e9c98a" /></mesh>
    </group>
    <group position={[-0.24, 0.008, -0.08]}>
      <mesh position={[0, 0.035, 0]}><cylinderGeometry args={[0.03, 0.03, 0.07, 14]} /><meshStandardMaterial color="#ffffff" transparent opacity={0.45} /></mesh>
      <mesh position={[0, 0.025, 0]}><cylinderGeometry args={[0.027, 0.027, 0.045, 14]} /><meshStandardMaterial color={tea.leaf} /></mesh>
      <mesh position={[0, 0.074, 0]}><cylinderGeometry args={[0.032, 0.032, 0.012, 14]} /><meshStandardMaterial color="#c9a46a" /></mesh>
    </group>
  </group>;
}
