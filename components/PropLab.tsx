import React from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Text } from '@react-three/drei';
import { RetreatModel } from './RetreatModels';
import { WhiteLounger, CoconutStall, VintageStall } from './IslandFeatures';
import { TropicalPlant, TROPICAL_PLANT_IDS } from './TropicalPlants';
import { CozyItem, COZY_ITEM_IDS, LivelyFire, PrettyMailbox, CuteUmbrellaCanopy, CuteUmbrellaHandle, GooseDelivery } from './CozyExtras';
import { FoodDish, FOOD_DISH_IDS } from './FoodProps';
import { ChristmasItem } from './ChristmasItems';
import { HealingDecorItem, HEALING_DECOR_IDS, SmallLight, SMALL_LIGHT_IDS } from './HealingDecor';
import { GameItem, ItemCategory } from '../types';
import { SmoothPalm, SmoothPine, SmoothRoundTree } from './SmoothNature';
import { KiteShape } from './OceanPlay';
import { setLampDarkness } from './DecorLight';

/** Debug page (#proplab): close-up of props to inspect geometry. */
const item = (itemId: string): GameItem => {
  // fruit_tree:<crop> shows a ripe orchard tree.
  const [base, crop] = itemId.split(':');
  return { id: itemId, itemId: base, name: itemId, icon: '', category: ItemCategory.DECORATION, position: [0, 0, 0], rotation: [0, 0, 0], itemState: crop ? { crop, plantedAt: 1 } : {} } as GameItem;
};
const TREES: Record<string, React.ReactNode> = { pine: <SmoothPine />, egg: <SmoothRoundTree shape="egg" />, round: <SmoothRoundTree shape="round" color="#9ad85a" />, palm: <SmoothPalm /> };

export default function PropLab() {
  const q = new URLSearchParams(window.location.search);
  const ids = (q.get('ids') ?? 'star_blanket,photo_zone').split(',');
  // Optional: ?cam=x,y,z  &sp=spacing  &active=1&recipe=<course> to see a station in use.
  const cam = (q.get('cam') ?? '0,2.2,4.5').split(',').map(Number) as [number, number, number];
  const sp = Number(q.get('sp') ?? 3.5);
  const active = q.get('active') === '1';
  const recipe = q.get('recipe') ?? undefined;
  const dark = Number(q.get('dark') ?? 0);
  React.useEffect(() => { setLampDarkness(dark); }, [dark]);
  return <div style={{ position: 'fixed', inset: 0, background: dark ? '#1d2338' : '#e9efe9' }}>
    <Canvas camera={{ position: cam, fov: 45 }}>
      <ambientLight intensity={dark ? 0.25 : 0.9} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} userData={{ itemRoot: true }}><planeGeometry args={[30, 30]} /><meshStandardMaterial color="#d9c49a" /></mesh>
      <directionalLight position={[5, 10, 8]} intensity={1.2} />
      {ids.map((id, i) => <group key={id} position={[(i - (ids.length - 1) / 2) * sp, 0, 0]}>
        {id === 'white_lounger' ? <WhiteLounger /> : id === 'coconut_stall' ? <CoconutStall /> : id === 'vintage_stall' ? <VintageStall /> : id === 'goose' ? <GooseDelivery target={[0, 0, 0]} onDrop={() => {}} onDone={() => {}} /> : COZY_ITEM_IDS.includes(id) ? <CozyItem kind={id} /> : id === 'fire' ? <LivelyFire /> : id === 'mailbox2' ? <PrettyMailbox isOpen={active} /> : id === 'umbrella' ? <group position={[0, 1, 0]}><CuteUmbrellaCanopy /><mesh position={[0, -0.6, 0]}><cylinderGeometry args={[0.012, 0.012, 1.2, 6]} /><meshStandardMaterial color="#f5f0e6" /></mesh><group position={[0, -1.2, 0]}><CuteUmbrellaHandle /></group></group> : TROPICAL_PLANT_IDS.includes(id) ? <TropicalPlant kind={id} /> : id.startsWith('kite:') ? <group position={[0, 1.2, 0]}><KiteShape id={id.slice(5)} /></group> : TREES[id] ? TREES[id] : FOOD_DISH_IDS.includes(id) ? <FoodDish meal={id} /> : id === 'photo_zone' ? <ChristmasItem kind={id} /> : HEALING_DECOR_IDS.includes(id) ? <HealingDecorItem kind={id} /> : SMALL_LIGHT_IDS.includes(id) ? <group scale={3}><SmallLight kind={id} lit /></group> : <RetreatModel item={item(id)} cooking={active} recipe={recipe} />}
        <Text position={[0, 2.9, 0]} fontSize={0.2} color="#203040">{id}</Text>
      </group>)}
      <OrbitControls target={(q.get('tgt') ?? '0,0.7,0').split(',').map(Number) as [number, number, number]} />
    </Canvas>
  </div>;
}
