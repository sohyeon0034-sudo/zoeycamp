import React from 'react';
import { Hem, LegMode, SoftBoxGeometry, RoundTorsoGeometry, BodyShellGeometry } from './CharacterFit';

const HIP_Y = -0.25;
const LEG_LENGTH = 0.34;

export default function SpaOutfit({ robe, skin, legs }: { robe: boolean; skin: string; legs: LegMode }) {
  const white = '#fffaf1';
  const seated = legs === 'seated' || legs === 'cross';
  if (!robe) return <group>
    <mesh><RoundTorsoGeometry args={[0.36, 0.5, 0.22]} /><meshToonMaterial color={skin} /></mesh>
    {/* Towel wrapped from the chest to just under the hip */}
    <Hem color={white} width={0.39} depth={0.27} topY={0.18} hipY={HIP_Y} below={0.04} legLength={LEG_LENGTH} mode={legs} straightTop />
    <mesh position={[0, 0.18, 0]}><BodyShellGeometry w={0.36} h={0.5} d={0.22} at={0.18} y0={0.1575} y1={0.2025} mw={0.0175} md={0.03} /><meshToonMaterial color="#f0eee5" /></mesh>
    <mesh position={[0.115, seated ? -0.03 : -0.06, 0.142]}><SoftBoxGeometry args={[0.035, seated ? 0.4 : 0.4, 0.012]} /><meshToonMaterial color="#eeeae0" /></mesh>
  </group>;
  return <group>
    {/* Robe body down to the hip, skirt part follows the legs */}
    <Hem color={white} width={0.4} depth={0.28} topY={0.255} hipY={HIP_Y} below={0.145} legLength={LEG_LENGTH} mode={legs} straightTop />
    <mesh position={[0, 0.18, 0.146]}><SoftBoxGeometry args={[0.105, 0.13, 0.012]} /><meshToonMaterial color={skin} /></mesh>
    {[-1, 1].map(side => <mesh key={side} position={[side * 0.057, 0.145, 0.16]} rotation={[0, 0, side * 0.38]}>
      <SoftBoxGeometry args={[0.045, 0.23, 0.025]} /><meshToonMaterial color="#eeeae2" />
    </mesh>)}
    <mesh position={[0, -0.09, 0]}><BodyShellGeometry w={0.36} h={0.5} d={0.22} at={-0.09} y0={-0.1125} y1={-0.0675} mw={0.025} md={0.0375} /><meshToonMaterial color="#e4e0d7" /></mesh>
    <mesh position={[0.035, -0.09, 0.16]}><SoftBoxGeometry args={[0.065, 0.045, 0.03]} /><meshToonMaterial color={white} /></mesh>
    {[-1, 1].map(side => <mesh key={side} position={[0.035 + side * 0.024, -0.16, 0.165]} rotation={[0, 0, side * 0.15]}><SoftBoxGeometry args={[0.025, 0.13, 0.015]} /><meshToonMaterial color="#f0ece4" /></mesh>)}
    <mesh position={[-0.115, -0.18, 0.15]}><SoftBoxGeometry args={[0.075, 0.07, 0.014]} /><meshToonMaterial color="#f0ece4" /></mesh>
  </group>;
}
