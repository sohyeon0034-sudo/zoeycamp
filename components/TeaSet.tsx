import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Steam } from './RetreatModels';
import { findTea, TEA_STAGES, teaProgress } from '../services/tea';

/**
 * Japanese-style tea time on a table (origin = table top centre, -z = the diner's side):
 * a cast-iron tetsubin pours hot water into a glazed kyusu (side-handle teapot, lid set aside while it fills),
 * the lid goes on while a sand timer runs, the kyusu tips into a yunomi in front of her, and she sips.
 * Pour streams are aimed every frame from the spout tip to the opening they fill, so they always land inside.
 */
const v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion();
function aimStream(stream: THREE.Mesh | null, from: THREE.Object3D | null, to: THREE.Object3D | null, parent: THREE.Object3D | null) {
  if (!stream || !from || !to || !parent) return;
  from.getWorldPosition(v1); to.getWorldPosition(v2);
  parent.worldToLocal(v1); parent.worldToLocal(v2);
  const len = v1.distanceTo(v2);
  stream.position.copy(v1).add(v2).multiplyScalar(0.5);
  q.setFromUnitVectors(up, v2.clone().sub(v1).normalize());
  stream.quaternion.copy(q);
  stream.scale.set(1, Math.max(0.001, len), 1);
}

export default function TeaSet({ teaId, position, rotationY, topY }: { teaId: string; position: [number, number, number]; rotationY: number; topY: number }) {
  const tea = findTea(teaId);
  const root = useRef<THREE.Group>(null);
  const kettle = useRef<THREE.Group>(null), potHold = useRef<THREE.Group>(null), pot = useRef<THREE.Group>(null), lid = useRef<THREE.Group>(null);
  const kSpout = useRef<THREE.Object3D>(null), pMouth = useRef<THREE.Object3D>(null), pSpout = useRef<THREE.Object3D>(null), cMouth = useRef<THREE.Object3D>(null);
  const stream = useRef<THREE.Mesh>(null), stream2 = useRef<THREE.Mesh>(null);
  const potTea = useRef<THREE.Mesh>(null), cupTea = useRef<THREE.Mesh>(null), sand = useRef<THREE.Mesh>(null);
  const clear = useMemo(() => new THREE.Color('#cfe6e4'), []), brew = useMemo(() => new THREE.Color(tea.color), [tea.color]);
  const potTeaMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#cfe6e4', roughness: 0.15, transparent: true, opacity: 0.85 }), []);
  useFrame(() => {
    const k = teaProgress();
    const { pour, steep, serve } = TEA_STAGES;
    const ease = (a: number, b: number) => THREE.MathUtils.smoothstep(k, a, b);
    // 1) Pour: lid lifted aside, tetsubin tips toward the kyusu's mouth.
    const kTilt = k < pour ? Math.sin(Math.min(1, k / pour) * Math.PI) * 0.7 : 0;
    if (kettle.current) kettle.current.rotation.z = kTilt;
    const lidOff = k < pour + 0.04 ? 1 : 1 - ease(pour + 0.04, pour + 0.1);
    if (lid.current) { lid.current.position.set(-0.13 * lidOff, 0.1 - 0.09 * lidOff, 0.02 * lidOff); }
    const fill = ease(0.05, pour);
    if (potTea.current) { const sy = 0.12 + fill * 0.62; potTea.current.visible = fill > 0.02; potTea.current.scale.set(1, sy, 1); potTea.current.position.y = 0.014 + 0.056 * sy; }
    potTeaMat.color.copy(clear).lerp(brew, ease(pour, steep));
    if (stream.current) stream.current.visible = kTilt > 0.42;
    aimStream(stream.current, kSpout.current, pMouth.current, root.current);
    // 3) Serve: the kyusu leans toward the yunomi.
    const pTilt = k > steep && k < serve ? Math.sin(((k - steep) / (serve - steep)) * Math.PI) * 0.85 : 0;
    // Lifted up and over toward the yunomi so the spout is above the rim, then tipped.
    const lift = k > steep && k < serve ? Math.sin(((k - steep) / (serve - steep)) * Math.PI) : 0;
    if (potHold.current) potHold.current.position.set(0, 0.008 + lift * 0.11, 0.1 - lift * 0.1);
    if (pot.current) pot.current.rotation.x = -pTilt;
    if (stream2.current) stream2.current.visible = pTilt > 0.5;
    aimStream(stream2.current, pSpout.current, cMouth.current, root.current);
    // Cup fills while serving, then goes down sip by sip.
    const cupFill = ease(steep + 0.04, serve) * (1 - ease(serve + 0.05, 1) * 0.8);
    if (cupTea.current) { cupTea.current.visible = cupFill > 0.03; cupTea.current.position.y = 0.012 + cupFill * 0.07; }
    if (sand.current) sand.current.scale.y = 1 - ease(pour, steep) * 0.95;
  });
  const iron = <meshStandardMaterial color="#34312f" metalness={0.45} roughness={0.55} />;
  // Clear glass, kept readable: a faint aqua tint, bright rims and a highlight streak so the pot never "disappears".
  const glaze = <meshStandardMaterial color="#e3f6f7" roughness={0.05} metalness={0.1} transparent opacity={0.32} depthWrite={false} />;
  const glazeDark = <meshStandardMaterial color="#f4fcfd" roughness={0.05} transparent opacity={0.75} depthWrite={false} />;
  const cream = <meshStandardMaterial color="#f3ecdf" roughness={0.35} />;
  return <group ref={root} position={[position[0], topY, position[2]]} rotation={[0, rotationY, 0]} scale={1.6}>
    {/* Bamboo mat */}
    {Array.from({ length: 13 }, (_, i) => <mesh key={i} position={[-0.3 + i * 0.05, 0.004, 0]}><boxGeometry args={[0.044, 0.008, 0.4]} /><meshStandardMaterial color={i % 2 ? '#d9c08f' : '#cfb27c'} roughness={0.8} /></mesh>)}
    {/* Tetsubin (cast-iron kettle) on the right, tipping toward the kyusu */}
    <group position={[0.23, 0.008, 0.1]} scale={0.82}>
      <group ref={kettle} position={[-0.07, 0, 0]}>
        <group position={[0.07, 0, 0]}>
          <mesh position={[0, 0.06, 0]} scale={[1, 0.78, 1]}><sphereGeometry args={[0.078, 20, 14]} />{iron}</mesh>
          {Array.from({ length: 10 }, (_, i) => <mesh key={i} position={[Math.cos(i * 0.63) * 0.07, 0.075 + (i % 2) * 0.012, Math.sin(i * 0.63) * 0.07]}><sphereGeometry args={[0.007, 6, 4]} />{iron}</mesh>)}
          <mesh position={[0, 0.12, 0]}><cylinderGeometry args={[0.035, 0.04, 0.012, 16]} />{iron}</mesh>
          <mesh position={[0, 0.132, 0]}><sphereGeometry args={[0.011, 8, 6]} />{iron}</mesh>
          <mesh position={[-0.085, 0.07, 0]} rotation={[0, 0, 1.0]}><cylinderGeometry args={[0.008, 0.015, 0.06, 8]} />{iron}</mesh>
          <object3D ref={kSpout} position={[-0.11, 0.088, 0]} />
          <mesh position={[0, 0.13, 0]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.065, 0.007, 6, 18, Math.PI]} /><meshStandardMaterial color="#2a2725" /></mesh>
        </group>
      </group>
    </group>
    {/* Kyusu: glazed side-handle teapot, spout toward the cup (-z), handle out to the side (+x) */}
    <group ref={potHold} position={[0.0, 0.008, 0.1]}>
      <group ref={pot} position={[0, 0, -0.075]}>
        <group position={[0, 0, 0.075]}>
          <mesh position={[0, 0.05, 0]} scale={[1, 0.8, 1]}><sphereGeometry args={[0.068, 22, 16]} />{glaze}</mesh>
          <mesh position={[0, 0.006, 0]}><cylinderGeometry args={[0.045, 0.042, 0.012, 18]} />{glazeDark}</mesh>
          <mesh position={[0, 0.098, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.034, 0.006, 6, 20]} />{glazeDark}</mesh>
          <mesh ref={potTea} position={[0, 0.012, 0]} material={potTeaMat} renderOrder={1}><sphereGeometry args={[0.056, 20, 14]} /></mesh>
          <mesh position={[0, 0.012, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.044, 0.003, 6, 22]} />{glazeDark}</mesh>
          <mesh position={[-0.04, 0.065, 0.038]} rotation={[0.5, 0.6, 0.3]}><planeGeometry args={[0.008, 0.045]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.7} depthWrite={false} /></mesh>
          {Array.from({ length: 6 }, (_, i) => <mesh key={`leaf${i}`} position={[Math.cos(i * 1.1) * 0.025, 0.02 + (i % 3) * 0.008, Math.sin(i * 1.1) * 0.025]} rotation={[i, i * 0.7, 0]} scale={[1, 0.3, 0.6]}><sphereGeometry args={[0.008, 6, 4]} /><meshStandardMaterial color={tea.leaf ?? '#5d7a3a'} /></mesh>)}
          <object3D ref={pMouth} position={[0, 0.1, 0]} />
          {/* lid (set aside while filling) */}
          <group ref={lid} position={[0, 0.1, 0]}>
            <mesh scale={[1, 0.35, 1]}><sphereGeometry args={[0.04, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />{glaze}</mesh>
            <mesh position={[0, 0.016, 0]}><sphereGeometry args={[0.009, 8, 6]} />{glazeDark}</mesh>
          </group>
          <mesh position={[0, 0.05, -0.075]} rotation={[-1.15, 0, 0]}><cylinderGeometry args={[0.007, 0.014, 0.06, 10]} />{glaze}</mesh>
          <object3D ref={pSpout} position={[0, 0.068, -0.103]} />
          <mesh position={[0.1, 0.055, 0]} rotation={[0, 0, Math.PI / 2 - 0.25]}><cylinderGeometry args={[0.011, 0.014, 0.075, 10]} />{glazeDark}</mesh>
          <Steam y={0.14} />
        </group>
      </group>
    </group>
    {/* Yunomi (tall, handle-less cup) on a wooden coaster in front of her */}
    <group position={[0.0, 0.008, -0.13]}>
      <mesh position={[0, 0.004, 0]}><cylinderGeometry args={[0.055, 0.055, 0.008, 22]} /><meshStandardMaterial color="#8a6544" roughness={0.7} /></mesh>
      <mesh position={[0, 0.05, 0]}><cylinderGeometry args={[0.036, 0.03, 0.085, 22, 1, true]} />{cream}</mesh>
      <mesh position={[0, 0.03, 0]}><cylinderGeometry args={[0.0335, 0.0335, 0.012, 22, 1, true]} /><meshStandardMaterial color="#3f5f8f" roughness={0.4} /></mesh>
      <mesh position={[0, 0.0935, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.036, 0.003, 6, 22]} />{cream}</mesh>
      <mesh position={[0, 0.012, 0]}><cylinderGeometry args={[0.03, 0.03, 0.006, 20]} />{cream}</mesh>
      <mesh ref={cupTea} position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.033, 20]} /><meshStandardMaterial color={tea.color} roughness={0.15} /></mesh>
      <object3D ref={cMouth} position={[0, 0.06, 0]} />
    </group>
    {/* Pour streams (aimed in useFrame) */}
    <mesh ref={stream}><cylinderGeometry args={[0.004, 0.004, 1, 6]} /><meshStandardMaterial color="#e8f7fb" transparent opacity={0.8} /></mesh>
    <mesh ref={stream2}><cylinderGeometry args={[0.004, 0.0035, 1, 6]} /><meshStandardMaterial color={tea.color} transparent opacity={0.9} /></mesh>
    {/* Sand timer and a tin of leaves */}
    <group position={[-0.2, 0.008, 0.08]}>
      {[0.004, 0.096].map(y => <mesh key={y} position={[0, y, 0]}><cylinderGeometry args={[0.028, 0.028, 0.008, 12]} /><meshStandardMaterial color="#9a6b43" /></mesh>)}
      <mesh position={[0, 0.05, 0]}><cylinderGeometry args={[0.02, 0.02, 0.085, 10]} /><meshStandardMaterial color="#ffffff" transparent opacity={0.35} /></mesh>
      <mesh ref={sand} position={[0, 0.072, 0]}><coneGeometry args={[0.015, 0.035, 10]} /><meshStandardMaterial color="#e9c98a" /></mesh>
      <mesh position={[0, 0.022, 0]}><coneGeometry args={[0.016, 0.03, 10]} /><meshStandardMaterial color="#e9c98a" /></mesh>
    </group>
    <group position={[-0.24, 0.008, -0.08]}>
      <mesh position={[0, 0.035, 0]}><cylinderGeometry args={[0.03, 0.03, 0.07, 16]} /><meshStandardMaterial color="#c94f3d" roughness={0.4} /></mesh>
      <mesh position={[0, 0.074, 0]}><cylinderGeometry args={[0.032, 0.032, 0.012, 16]} /><meshStandardMaterial color="#c9a46a" metalness={0.4} roughness={0.4} /></mesh>
      <mesh position={[0, 0.035, 0.0305]}><planeGeometry args={[0.03, 0.03]} /><meshStandardMaterial color="#f3ecdf" /></mesh>
    </group>
  </group>;
}
