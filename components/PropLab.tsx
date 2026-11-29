import React from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Text } from '@react-three/drei';
import { RetreatModel } from './RetreatModels';
import { ChristmasItem } from './ChristmasItems';
import { HealingDecorItem, HEALING_DECOR_IDS, SmallLight, SMALL_LIGHT_IDS } from './HealingDecor';
import { GameItem, ItemCategory } from '../types';

/** Debug page (#proplab): close-up of props to inspect geometry. */
const item = (itemId: string): GameItem => ({ id: itemId, itemId, name: itemId, icon: '', category: ItemCategory.DECORATION, position: [0, 0, 0], rotation: [0, 0, 0], itemState: {} });

export default function PropLab() {
  const ids = (new URLSearchParams(window.location.search).get('ids') ?? 'star_blanket,photo_zone').split(',');
  return <div style={{ position: 'fixed', inset: 0, background: '#e9efe9' }}>
    <Canvas camera={{ position: [0, 2.2, 4.5], fov: 45 }}>
      <ambientLight intensity={0.9} />
      <directionalLight position={[5, 10, 8]} intensity={1.2} />
      {ids.map((id, i) => <group key={id} position={[(i - (ids.length - 1) / 2) * 3.5, 0, 0]}>
        {id === 'photo_zone' ? <ChristmasItem kind={id} /> : HEALING_DECOR_IDS.includes(id) ? <HealingDecorItem kind={id} /> : SMALL_LIGHT_IDS.includes(id) ? <group scale={3}><SmallLight kind={id} lit /></group> : <RetreatModel item={item(id)} />}
        <Text position={[0, 2.9, 0]} fontSize={0.2} color="#203040">{id}</Text>
      </group>)}
      <OrbitControls target={[0, 0.7, 0]} />
    </Canvas>
  </div>;
}
