import React from 'react';
import CharacterBodyFace from './CharacterBodyFace';
import TwinTailsHair from './TwinTailsHair';
import SideBraidHair from './SideBraidHair';
import HoodieOutfit from './HoodieOutfit';
import { SweaterSkirtOutfit } from './SweaterSkirtOutfit';

type Position3 = [number, number, number];

type Character3DProps = {
  hair?: 'twinTails' | 'sideBraid';
  outfit?: 'hoodie' | 'sweaterSkirt';
  position?: Position3;
};

export function Character3D({
  hair = 'twinTails',
  outfit = 'hoodie',
  position = [0, 0, 0],
}: Character3DProps) {
  return (
    <group position={position}>
      <CharacterBodyFace />
      {hair === 'twinTails' && <TwinTailsHair />}
      {hair === 'sideBraid' && <SideBraidHair />}
      {outfit === 'hoodie' && <HoodieOutfit />}
      {outfit === 'sweaterSkirt' && <SweaterSkirtOutfit />}
    </group>
  );
}
export default Character3D;
