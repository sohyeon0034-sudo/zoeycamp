import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { GameState } from '../types';

function Rod({ a, b, color = '#75a99a', radius = 0.022 }: { a: [number,number,number]; b: [number,number,number]; color?: string; radius?: number }) {
  const { center, rotation, length } = useMemo(() => {
    const start = new THREE.Vector3(...a); const end = new THREE.Vector3(...b); const direction = end.clone().sub(start);
    return { center: start.clone().add(end).multiplyScalar(0.5), rotation: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0), direction.clone().normalize()), length: direction.length() };
  }, [a[0],a[1],a[2],b[0],b[1],b[2]]);
  return <mesh position={center} quaternion={rotation}><cylinderGeometry args={[radius,radius,length,10]} /><meshStandardMaterial color={color} metalness={0.3} roughness={0.5} /></mesh>;
}

/** Pink step-through city bike: white saddle, silver curved bars, wire front basket, rear rack and a flowery chain guard. */
export function Bicycle({ moving = false, movingRef }: { moving?: boolean; movingRef?: React.MutableRefObject<boolean> }) {
  const wheels = useRef<THREE.Group[]>([]);
  const crankRef = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (!(movingRef?.current ?? moving)) return;
    wheels.current.forEach(w => { w.rotation.x += dt * 8; });
    if (crankRef.current) crankRef.current.rotation.x += dt * 5;
  });
  const PINK = '#ff8fb1', SILVER = '#c9d3da', TIRE = '#3c4048';
  const rear: [number,number,number] = [0,0.25,-0.46];
  const front: [number,number,number] = [0,0.25,0.46];
  const crank: [number,number,number] = [0,0.22,-0.02];
  const seatPost: [number,number,number] = [0,0.5,-0.2];
  const neck: [number,number,number] = [0,0.56,0.33];
  return <group>
    {[-0.46,0.46].map((z,i) => <group key={z} ref={el => { if(el) wheels.current[i] = el; }} position={[0,0.25,z]}>
      <mesh rotation={[0,Math.PI/2,0]}><torusGeometry args={[0.225,0.028,12,32]} /><meshStandardMaterial color={TIRE} roughness={0.8} /></mesh>
      <mesh rotation={[0,Math.PI/2,0]}><torusGeometry args={[0.195,0.008,6,32]} /><meshStandardMaterial color={SILVER} metalness={0.5} roughness={0.3} /></mesh>
      {Array.from({ length: 8 }, (_, n) => <mesh key={n} rotation={[n*Math.PI/8,0,0]}><boxGeometry args={[0.006,0.39,0.006]} /><meshStandardMaterial color={SILVER} /></mesh>)}
      <mesh rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[0.03,0.03,0.06,12]} /><meshStandardMaterial color={SILVER} metalness={0.5} /></mesh>
    </group>)}
    {/* Step-through frame: a low swooping down tube, seat tube and chain stays */}
    <Rod a={neck} b={[0,0.3,0.08]} color={PINK} radius={0.028} />
    <Rod a={[0,0.3,0.08]} b={crank} color={PINK} radius={0.028} />
    <Rod a={crank} b={seatPost} color={PINK} radius={0.026} />
    <Rod a={crank} b={rear} color={PINK} radius={0.018} />
    <Rod a={seatPost} b={rear} color={PINK} radius={0.016} />
    <Rod a={neck} b={front} color={SILVER} radius={0.018} />
    {/* Handlebars: stem up, then curved bars sweeping back to white grips */}
    <Rod a={neck} b={[0,0.7,0.34]} color={SILVER} />
    <Rod a={[-0.2,0.72,0.3]} b={[0.2,0.72,0.3]} color={SILVER} radius={0.016} />
    {[-1,1].map(s => <group key={s}>
      <Rod a={[s*0.2,0.72,0.3]} b={[s*0.27,0.73,0.2]} color={SILVER} radius={0.016} />
      <mesh position={[s*0.28,0.73,0.17]} rotation={[Math.PI/2,0,0]}><capsuleGeometry args={[0.022,0.06,6,10]} /><meshStandardMaterial color="#ffffff" /></mesh>
    </group>)}
    {/* Seat post and a puffy white saddle */}
    <Rod a={seatPost} b={[0,0.58,-0.22]} color={SILVER} radius={0.014} />
    <mesh position={[0,0.6,-0.2]} scale={[1,0.45,1.3]}><sphereGeometry args={[0.1,18,12]} /><meshStandardMaterial color="#fff6f8" roughness={0.5} /></mesh>
    {/* Front wire basket */}
    <group position={[0,0.6,0.56]}>
      <mesh position={[0,-0.1,0]}><boxGeometry args={[0.3,0.01,0.22]} /><meshStandardMaterial color="#ffffff" /></mesh>
      {[-0.15,0.15].map(x => <mesh key={x} position={[x,0,0]}><boxGeometry args={[0.008,0.2,0.22]} /><meshStandardMaterial color="#ffffff" transparent opacity={0.85} /></mesh>)}
      {[-0.11,0.11].map(z => <mesh key={z} position={[0,0,z]}><boxGeometry args={[0.3,0.2,0.008]} /><meshStandardMaterial color="#ffffff" transparent opacity={0.85} /></mesh>)}
      {Array.from({ length: 6 }, (_, i) => <mesh key={`b${i}`} position={[-0.125 + i*0.05,0,0.112]}><boxGeometry args={[0.012,0.2,0.01]} /><meshStandardMaterial color="#ffffff" /></mesh>)}
      <mesh position={[0,0.1,0]}><boxGeometry args={[0.31,0.014,0.23]} /><meshStandardMaterial color="#ffffff" /></mesh>
      <mesh position={[0.04,0.03,0]}><sphereGeometry args={[0.05,12,10]} /><meshStandardMaterial color="#ffd86b" /></mesh>
    </group>
    {/* Rear rack over the back wheel */}
    <group position={[0,0.5,-0.48]}>
      <mesh><boxGeometry args={[0.2,0.012,0.32]} /><meshStandardMaterial color={SILVER} metalness={0.4} /></mesh>
      {[-0.06,0,0.06].map(x => <mesh key={x} position={[x,0.006,0]}><boxGeometry args={[0.008,0.01,0.32]} /><meshStandardMaterial color="#ffffff" /></mesh>)}
      <Rod a={[0.09,0,0.12]} b={[0.04,-0.25,0.02]} color={SILVER} radius={0.008} />
      <Rod a={[-0.09,0,0.12]} b={[-0.04,-0.25,0.02]} color={SILVER} radius={0.008} />
    </group>
    {/* Mudguards */}
    {[-0.46,0.46].map(z => <mesh key={`g${z}`} position={[0,0.25,z]} rotation={[0,Math.PI/2,0]}><torusGeometry args={[0.26,0.02,6,20,Math.PI*0.9]} /><meshStandardMaterial color={PINK} /></mesh>)}
    {/* Chain guard with little flowers, pedals and crank */}
    <group position={[0.05,0.24,-0.24]}>
      <mesh scale={[0.25,0.6,1]} rotation={[0,Math.PI/2,0]}><capsuleGeometry args={[0.09,0.3,8,16]} /><meshStandardMaterial color={PINK} /></mesh>
      {[[-0.08,0.02],[0.05,-0.02],[0.14,0.03]].map(([z,y],i) => <group key={i} position={[0.025,y,z]} rotation={[0,Math.PI/2,0]}>
        {Array.from({ length: 5 }, (_, k) => <mesh key={k} position={[Math.cos(k*1.2566)*0.016,Math.sin(k*1.2566)*0.016,0]}><circleGeometry args={[0.013,10]} /><meshStandardMaterial color="#fff6d6" side={THREE.DoubleSide} /></mesh>)}
        <mesh position={[0,0,0.001]}><circleGeometry args={[0.008,10]} /><meshStandardMaterial color="#ffd84a" side={THREE.DoubleSide} /></mesh>
      </group>)}
    </group>
    <group ref={crankRef} position={crank}>
      {[-1,1].map(s => <group key={s} rotation={[s > 0 ? 0 : Math.PI,0,0]}>
        <mesh position={[s*0.09,-0.06,0]}><boxGeometry args={[0.014,0.12,0.02]} /><meshStandardMaterial color={SILVER} /></mesh>
        <mesh position={[s*0.13,-0.12,0]}><boxGeometry args={[0.08,0.018,0.05]} /><meshStandardMaterial color="#3c4048" /></mesh>
      </group>)}
    </group>
    {/* Kickstand */}
    <Rod a={[0.04,0.22,-0.12]} b={[0.16,0.01,-0.2]} color={SILVER} radius={0.009} />
    {/* Little headlamp and bell */}
    <mesh position={[0,0.5,0.42]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[0.03,0.025,0.04,12]} /><meshStandardMaterial color="#ffffff" emissive="#fff3c4" emissiveIntensity={0.3} /></mesh>
    <mesh position={[0.12,0.75,0.3]}><sphereGeometry args={[0.022,10,8,0,Math.PI*2,0,Math.PI/2]} /><meshStandardMaterial color="#ffd86b" metalness={0.4} /></mesh>
  </group>;
}

export function YogaMat() {
  return <group><mesh position={[0,0.018,0]}><boxGeometry args={[0.85,0.035,1.65]} /><meshStandardMaterial color="#8eae9f" /></mesh><mesh position={[0,0.04,-0.66]}><boxGeometry args={[0.7,0.008,0.05]} /><meshStandardMaterial color="#dae3d0" /></mesh></group>;
}

export function MovementControls({ game, onStop }: { game: GameState; onStop: () => void }) {
  if (game.avatar.pose !== 'RIDE') return null;
  const riding = game.avatar.pose === 'RIDE';
  return <div style={{position:'absolute',bottom:'calc(104px + env(safe-area-inset-bottom, 0px))',left:'50%',transform:'translateX(-50%)',zIndex:30,pointerEvents:'auto',whiteSpace:'nowrap'}}>
    <button type="button" className="bg-[#fffdf6] border border-white rounded-full shadow-lg px-4 py-3 text-xs font-bold text-teal-900"
      onPointerDown={e => e.stopPropagation()} onClick={e => { e.stopPropagation(); onStop(); }}>
      {riding ? '🚲 자전거에서 내리기' : '🧘 요가 마치기'}
      <span className="block mt-1 text-[10px] font-normal text-slate-500">{riding ? '사물을 누르면 내려서 이용해요' : '천천히 숨 쉬며 스트레칭해요'}</span>
    </button>
  </div>;
}
