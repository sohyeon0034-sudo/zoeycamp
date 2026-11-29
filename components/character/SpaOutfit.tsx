import React from 'react';
import { SoftBoxGeometry } from './CharacterFit';

export default function SpaOutfit({ robe, skin, seated }: { robe: boolean; skin: string; seated: boolean }) {
  const white = '#fffaf1';
  if (!robe) return <group>
    <mesh><SoftBoxGeometry args={[0.36, 0.5, 0.22]} /><meshToonMaterial color={skin} /></mesh>
    <mesh position={[0, seated ? -0.015 : -0.055, 0]}>
      <SoftBoxGeometry args={[0.39, seated ? 0.39 : 0.47, 0.27]} /><meshToonMaterial color={white} />
    </mesh>
    <mesh position={[0, 0.18, 0]}><SoftBoxGeometry args={[0.395, 0.045, 0.28]} /><meshToonMaterial color="#f0eee5" /></mesh>
    <mesh position={[0.115, seated ? -0.02 : -0.06, 0.142]}><SoftBoxGeometry args={[0.035, seated ? 0.32 : 0.4, 0.012]} /><meshToonMaterial color="#eeeae0" /></mesh>
  </group>;
  return <group>
    <mesh position={[0, seated ? 0 : -0.07, 0]}>
      <SoftBoxGeometry args={[0.4, seated ? 0.5 : 0.65, 0.28]} /><meshToonMaterial color={white} />
    </mesh>
    <mesh position={[0, 0.18, 0.146]}><SoftBoxGeometry args={[0.105, 0.13, 0.012]} /><meshToonMaterial color={skin} /></mesh>
    {[-1, 1].map(side => <mesh key={side} position={[side * 0.057, 0.145, 0.16]} rotation={[0, 0, side * 0.38]}>
      <SoftBoxGeometry args={[0.045, 0.23, 0.025]} /><meshToonMaterial color="#eeeae2" />
    </mesh>)}
    <mesh position={[0, -0.09, 0]}><SoftBoxGeometry args={[0.41, 0.045, 0.295]} /><meshToonMaterial color="#e4e0d7" /></mesh>
    <mesh position={[0.035, -0.09, 0.16]}><SoftBoxGeometry args={[0.065, 0.045, 0.03]} /><meshToonMaterial color={white} /></mesh>
    {[-1, 1].map(side => <mesh key={side} position={[0.035 + side * 0.024, -0.16, 0.165]} rotation={[0, 0, side * 0.15]}><SoftBoxGeometry args={[0.025, 0.13, 0.015]} /><meshToonMaterial color="#f0ece4" /></mesh>)}
    <mesh position={[-0.115, -0.18, 0.15]}><SoftBoxGeometry args={[0.075, 0.07, 0.014]} /><meshToonMaterial color="#f0ece4" /></mesh>
  </group>;
}
