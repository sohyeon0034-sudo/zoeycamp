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

export function Bicycle({ moving = false, movingRef }: { moving?: boolean; movingRef?: React.MutableRefObject<boolean> }) {
  const wheels = useRef<THREE.Group[]>([]);
  useFrame((_, dt) => { if (movingRef?.current ?? moving) wheels.current.forEach(w => { w.rotation.x += dt * 8; }); });
  const rear: [number,number,number] = [0,0.25,-0.46];
  const front: [number,number,number] = [0,0.25,0.46];
  const crank: [number,number,number] = [0,0.25,-0.02];
  const seat: [number,number,number] = [0,0.56,-0.18];
  const neck: [number,number,number] = [0,0.59,0.33];
  return <group>
    {[-0.46,0.46].map((z,i) => <group key={z} ref={el => { if(el) wheels.current[i] = el; }} position={[0,0.25,z]}>
      <mesh rotation={[0,Math.PI/2,0]}><torusGeometry args={[0.23,0.025,10,28]} /><meshStandardMaterial color="#384d47" /></mesh>
      {[0,1,2,3].map(n => <mesh key={n} rotation={[n*Math.PI/4,0,0]}><boxGeometry args={[0.012,0.44,0.012]} /><meshStandardMaterial color="#b6c6bd" /></mesh>)}
    </group>)}
    {[[rear,seat],[rear,crank],[seat,crank],[seat,neck],[neck,crank],[neck,front]].map(([a,b],i) => <Rod key={i} a={a} b={b} />)}
    <Rod a={neck} b={[0,0.72,0.36]} color="#a9bcb4" />
    <Rod a={[-0.23,0.72,0.36]} b={[0.23,0.72,0.36]} color="#526e62" />
    <mesh position={[0,0.58,-0.18]}><boxGeometry args={[0.22,0.055,0.2]} /><meshStandardMaterial color="#956c48" /></mesh>
    <mesh position={[0,0.63,0.54]}><boxGeometry args={[0.3,0.2,0.22]} /><meshStandardMaterial color="#c8af7e" wireframe /></mesh>
    <Rod a={[-0.16,0.25,-0.02]} b={[0.16,0.25,-0.02]} color="#81958a" />
  </group>;
}

export function YogaMat() {
  return <group><mesh position={[0,0.018,0]}><boxGeometry args={[0.85,0.035,1.65]} /><meshStandardMaterial color="#8eae9f" /></mesh><mesh position={[0,0.04,-0.66]}><boxGeometry args={[0.7,0.008,0.05]} /><meshStandardMaterial color="#dae3d0" /></mesh></group>;
}

export function MovementControls({ game, onStop }: { game: GameState; onStop: () => void }) {
  if (!['RIDE', 'YOGA'].includes(game.avatar.pose)) return null;
  const riding = game.avatar.pose === 'RIDE';
  return <div style={{position:'absolute',bottom:'calc(104px + env(safe-area-inset-bottom, 0px))',left:'50%',transform:'translateX(-50%)',zIndex:30,pointerEvents:'auto',whiteSpace:'nowrap'}}>
    <button type="button" className="bg-[#fffdf6] border border-white rounded-full shadow-lg px-4 py-3 text-xs font-bold text-teal-900"
      onPointerDown={e => e.stopPropagation()} onClick={e => { e.stopPropagation(); onStop(); }}>
      {riding ? '🚲 자전거에서 내리기' : '🧘 요가 마치기'}
      <span className="block mt-1 text-[10px] font-normal text-slate-500">{riding ? '사물을 누르면 내려서 이용해요' : '천천히 숨 쉬며 스트레칭해요'}</span>
    </button>
  </div>;
}
