import { AVAILABLE_ITEMS } from '../constants';
import { FloorType, GameState, TimeOfDay, WaterTheme, WeatherType } from '../types';

export const FRIEND_ISLAND_VERSION = 'retreat-v2';
/** Grey-shingle coast under snowy mountains, inspired by Kaikōura, New Zealand. */
export const KAIKOURA_THEME = 'kaikoura-coast-v1';
export const KAIKOURA_ISLAND = '하루의 카이코우라 해변';
export const ICELAND_THEME = 'iceland-snow-v1';
export const ICELAND_ISLAND = '오로라의 아이슬란드 설산';
export const BORA_THEME = 'bora-bora-lagoon-v1';
export const BORA_ISLAND = '보라의 보라보라섬';
export const FRIEND_ISLANDS = ['소라의 바다 정원', '유자의 숲속 쉼터', KAIKOURA_ISLAND, ICELAND_ISLAND, BORA_ISLAND];
export const FRIEND_ISLAND_INFO: Record<string, { icon: string; blurb?: string }> = {
  '소라의 바다 정원': { icon: '🐚' },
  '유자의 숲속 쉼터': { icon: '🌲' },
  [KAIKOURA_ISLAND]: { icon: '🏔️', blurb: '설산 아래 초원과 자갈 해변 · 물개와 고래를 만나요' },
  [ICELAND_ISLAND]: { icon: '🌌', blurb: '눈 덮인 섬, 검은 모래 해변과 현무암 기둥 · 밤하늘 오로라' },
  [BORA_ISLAND]: { icon: '🏝️', blurb: '에메랄드 라군 위 수상 방갈로와 화산봉 · 하얀 모래 해변' },
};
export const isFriendIslandTheme = (theme?: string) => [FRIEND_ISLAND_VERSION, KAIKOURA_THEME, ICELAND_THEME, BORA_THEME].includes(theme ?? '');

function decorateKaikoura(base: GameState): GameState {
  const items: GameState['placedItems'] = [];
  const place = (itemId: string, x: number, z: number, angle = 0, state: Record<string, unknown> = { isLit: true }) => {
    const blueprint = AVAILABLE_ITEMS.find(item => item.id === itemId);
    if (!blueprint) return;
    items.push({ ...blueprint, id: `kaikoura_${items.length}`, itemId, position: [x, 0, z], rotation: [0, angle, 0], itemState: state });
  };
  // Hardy coastal trees on the inland (mountain) side, an open shingle beach toward the sea.
  [[-12, -9], [-7, -12], [0, -13], [7, -12], [12, -9]].forEach(([x, z], i) => place(i % 2 ? 'tree_pine' : 'tree_round', x, z));
  place('rain_shelter', -6, -6, 0.3);
  place('picnic_table_small', -2, -3);
  place('coffee_pot', -2, -3);
  place('campfire', 3, -2);
  place('camping_chair', 1.6, -0.6, 0.8);
  place('camping_chair', 4.4, -0.6, -0.8);
  place('coastal_bench', -8, 4, 0.4);
  place('coastal_bench', 8, 4, -0.4);
  place('nautical_lamp', -4, 8); place('nautical_lamp', 4, 8);
  place('surfboard_rack', 10, -2, -0.6);
  place('snorkel_spot', -10, 12, 0.6);
  place('swim_ring_stand', 10, 12, -0.6);
  return {
    ...base,
    islandTheme: KAIKOURA_THEME,
    floor: FloorType.DIRT,
    time: TimeOfDay.DAY,
    weather: WeatherType.CLOUDY,
    waterTheme: WaterTheme.BLUE,
    tents: [],
    placedItems: items,
    pets: [{ ...base.pets[0], id: 'host_pet', name: 'Kiwi', type: 'CheeseCat', icon: '🐱', position: [-3, 0, 2] }],
    partners: [{ ...base.avatar, id: 'friend_host', outfit: 'NAVY_HOODIE', hairstyle: 'SHORT', accessories: [], position: [2, 0, 3] }],
  };
}

function decorateIceland(base: GameState): GameState {
  const items: GameState['placedItems'] = [];
  const place = (itemId: string, x: number, z: number, angle = 0, state: Record<string, unknown> = { isLit: true }) => {
    const blueprint = AVAILABLE_ITEMS.find(item => item.id === itemId);
    if (!blueprint) return;
    items.push({ ...blueprint, id: `iceland_${items.length}`, itemId, position: [x, 0, z], rotation: [0, angle, 0], itemState: state });
  };
  [[-11, -8], [-6, -12], [6, -12], [11, -8], [-13, 3], [13, 3]].forEach(([x, z]) => place('tree_pine', x, z));
  place('mini_tree', -3, -9);
  place('blue_lagoon', -6, -4);
  place('nordic_sauna', 6, -6, -0.3);
  place('campfire', 1, 2);
  place('camping_chair', -0.6, 3.2, 0.6);
  place('camping_chair', 2.6, 3.2, -0.6);
  place('lantern', -3, 5); place('lantern', 4, 5);
  place('stone_lantern', -1.5, 9); place('stone_lantern', 1.5, 9);
  place('reading_nook', 9, 2, -0.8);
  return {
    ...base,
    islandTheme: ICELAND_THEME,
    floor: FloorType.SNOW,
    time: TimeOfDay.NIGHT,
    weather: WeatherType.SNOWY,
    waterTheme: WaterTheme.BLUE,
    tents: [{ ...base.tents[0], id: 'iceland_tent', type: 'WINDOW', size: 'MEDIUM', pattern: 'NAVY_STARS', isLit: true, isDoorOpen: true, position: [-9, 0, 4] }],
    placedItems: items,
    pets: [{ ...base.pets[0], id: 'host_pet', name: 'Snaer', type: 'Maltese', position: [-3, 0, 3] }],
    partners: [{ ...base.avatar, id: 'friend_host', outfit: 'GREY_HOODIE', hairstyle: 'BUN_GREEN', accessories: [], position: [2, 0, 3] }],
  };
}

function decorateBoraBora(base: GameState): GameState {
  const items: GameState['placedItems'] = [];
  const place = (itemId: string, x: number, z: number, angle = 0, state: Record<string, unknown> = { isLit: true }) => {
    const blueprint = AVAILABLE_ITEMS.find(item => item.id === itemId);
    if (!blueprint) return;
    items.push({ ...blueprint, id: `bora_${items.length}`, itemId, position: [x, 0, z], rotation: [0, angle, 0], itemState: state });
  };
  [[-13, -6], [-9, -11], [-2, -13], [5, -12], [12, -8], [15, 0], [-15, 2], [-11, 10], [10, 11]].forEach(([x, z]) => place('tree_palm', x, z));
  place('palm_hammock', -6, -7, 0.2);
  place('palm_hammock', 4, -8, -0.2);
  place('bali_daybed', -7, 3, 0.4); place('striped_parasol', -8.6, 2.2);
  place('bali_daybed', 7, 3, -0.4); place('striped_parasol', 8.6, 2.2);
  place('cocktail_bar', 0, -3);
  place('outrigger_canoe', -9, 15, 0.6);
  place('outrigger_canoe', 7, 16.5, -0.5);
  place('flower_bowl', -2.5, 3); place('flower_bowl', 2.5, 3);
  place('bamboo_torch', -4, 8); place('bamboo_torch', 4, 8); place('bamboo_torch', -4, 12); place('bamboo_torch', 4, 12);
  place('snorkel_spot', -14, 12, 0.8);
  place('swim_ring_stand', 14, 10, -0.8);
  return {
    ...base,
    islandTheme: BORA_THEME,
    floor: FloorType.SAND,
    time: TimeOfDay.DAY,
    weather: WeatherType.SUNNY,
    waterTheme: WaterTheme.EMERALD,
    tents: [],
    placedItems: items,
    pets: [{ ...base.pets[0], id: 'host_pet', name: 'Moana', type: 'Turtle', icon: '🐢', position: [-3, 0, 6] }],
    partners: [{ ...base.avatar, id: 'friend_host', outfit: 'PURPLE_BIKINI_GRADIENT_SKIRT', hairstyle: 'LONG', accessories: ['FLOWER_LEI'], position: [2, 0, 3] }],
  };
}

export function decorateFriendIsland(base: GameState, name: string): GameState {
  if (name === KAIKOURA_ISLAND) return decorateKaikoura(base);
  if (name === ICELAND_ISLAND) return decorateIceland(base);
  if (name === BORA_ISLAND) return decorateBoraBora(base);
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
