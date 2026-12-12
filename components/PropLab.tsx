import React from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Text } from '@react-three/drei';
import { RetreatModel } from './RetreatModels';
import { FoodDish, FOOD_DISH_IDS } from './FoodProps';
import { ChristmasItem } from './ChristmasItems';
import { HealingDecorItem, HEALING_DECOR_IDS, SmallLight, SMALL_LIGHT_IDS } from './HealingDecor';
import { GameItem, ItemCategory } from '../types';

/** Debug page (#proplab): close-up of props to inspect geometry. */
const item = (itemId: string): GameItem => ({ id: itemId, itemId, name: itemId, icon: '', category: ItemCategory.DECORATION, position: [0, 0, 0], rotation: [0, 0, 0], itemState: {} });

export default function PropLab() {
  const q = new URLSearchParams(window.location.search);
  const ids = (q.get('ids') ?? 'star_blanket,photo_zone').split(',');
  // Optional: ?cam=x,y,z  &sp=spacing  &active=1&recipe=<course> to see a station in use.
  const cam = (q.get('cam') ?? '0,2.2,4.5').split(',').map(Number) as [number, number, number];
  const sp = Number(q.get('sp') ?? 3.5);
  const active = q.get('active') === '1';
  const recipe = q.get('recipe') ?? undefined;
  return <div style={{ position: 'fixed', inset: 0, background: '#e9efe9' }}>
    <Canvas camera={{ position: cam, fov: 45 }}>
      <ambientLight intensity={0.9} />
      <directionalLight position={[5, 10, 8]} intensity={1.2} />
      {ids.map((id, i) => <group key={id} position={[(i - (ids.length - 1) / 2) * sp, 0, 0]}>
        {FOOD_DISH_IDS.includes(id) ? <FoodDish meal={id} /> : id === 'photo_zone' ? <ChristmasItem kind={id} /> : HEALING_DECOR_IDS.includes(id) ? <HealingDecorItem kind={id} /> : SMALL_LIGHT_IDS.includes(id) ? <group scale={3}><SmallLight kind={id} lit /></group> : <RetreatModel item={item(id)} cooking={active} recipe={recipe} />}
        <Text position={[0, 2.9, 0]} fontSize={0.2} color="#203040">{id}</Text>
      </group>)}
      <OrbitControls target={[0, 0.7, 0]} />
    </Canvas>
  </div>;
}
