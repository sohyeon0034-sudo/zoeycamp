import { AVAILABLE_ITEMS } from '../constants';
import { FloorType, GameState, TimeOfDay, WaterTheme, WeatherType } from '../types';

export const FRIEND_ISLAND_VERSION = 'retreat-v2';

export function decorateFriendIsland(base: GameState, name: string): GameState {
  const beach = name.startsWith('소라');
  const items: GameState['placedItems'] = [];
  const place = (itemId: string, x: number, z: number, angle = 0, lit = true) => {
    const blueprint = AVAILABLE_ITEMS.find(item => item.id === itemId)!;
    items.push({ ...blueprint, id: `retreat_${items.length}`, itemId, position: [x, 0, z], rotation: [0, angle, 0], itemState: { isLit: lit } });
  };
  if (beach) {
    // A spacious, symmetrical beach club with sand, palms and sunset lanterns.
    [-11, -6, 6, 11].forEach(x => place('tree_palm', x, -7 + Math.abs(x) * 0.25));
    place('rain_shelter', 0, -7);
    place('bamboo_screen', -3, -8); place('bamboo_screen', 3, -8);
    [-6, 6].forEach(x => {
      place('bali_parasol', x, 1);
      place('bali_daybed', x, 3);
      place('flower_bowl', x + (x < 0 ? 1.7 : -1.7), 1.5);
      place('bamboo_torch', x, 6);
    });
    place('festoon_lights', 0, -4);
    place('flower_bowl', 0, -1);
    place('surfboard', 10, 4, -0.3);
    place('coconut_juice', -4, 5);
    place('stone_lantern', -2, 10); place('stone_lantern', 2, 10);
  } else {
    // An asymmetrical woodland hideaway around a pond and a warm light trail.
    [[-10,-7],[-6,-10],[0,-11],[6,-9],[10,-4],[-11,1],[11,3]].forEach(([x,z], i) => place(i % 2 ? 'tree_birch' : 'tree_pine', x, z));
    place('pond', -4, -2);
    place('rain_shelter', 4, -5, -0.25);
    place('camping_table', 4, -1);
    place('coffee_pot', 4, -1);
    place('campfire', 1, 3);
    place('camping_chair', -0.6, 4, 0.5);
    place('camping_chair', 2.6, 4, -0.5);
    place('festoon_lights', 3, -2);
    place('flower_bowl', -6, 0);
    [[-2,11],[2,8],[-2,5],[-5,2],[-6,-4],[3,-8]].forEach(([x,z]) => place('stone_lantern', x, z));
    place('mini_tree', 7, 0);
    place('books', 5, -3);
  }
  return {
    ...base,
    islandTheme: FRIEND_ISLAND_VERSION,
    floor: beach ? FloorType.SAND : FloorType.GRASS,
    time: beach ? TimeOfDay.SUNSET : TimeOfDay.NIGHT,
    weather: WeatherType.SUNNY,
    waterTheme: beach ? WaterTheme.EMERALD : WaterTheme.BLUE,
    tents: beach ? [] : [{ ...base.tents[0], id: 'forest_tent', type: 'WINDOW', size: 'SMALL', pattern: 'KHAKI_OUTDOOR', isLit: true, position: [-6, 0, 6] }],
    placedItems: items,
    pets: [{ ...base.pets[0], id: 'host_pet', type: beach ? 'Turtle' : 'CheeseCat', position: [-3, 0, 3] }],
    partners: [{ ...base.avatar, id: 'friend_host', outfit: beach ? 'SKY_BIKINI_SKIRT' : 'GREEN_ONEPIECE', hairstyle: 'LONG', accessories: beach ? ['FLOWER_LEI'] : [], position: [2, 0, 3] }],
  };
}
