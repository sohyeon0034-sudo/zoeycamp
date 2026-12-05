import { AVAILABLE_ITEMS } from '../constants';
import { FloorType, GameState, TimeOfDay, WaterTheme, WeatherType } from '../types';

export const FRIEND_ISLAND_VERSION = 'retreat-v2';
/** Grey-shingle coast under snowy mountains, inspired by Kaikōura, New Zealand. */
export const KAIKOURA_THEME = 'kaikoura-coast-v1';
export const KAIKOURA_ISLAND = '뉴질랜드 카이코우라 해변';
export const ICELAND_THEME = 'iceland-snow-v1';
export const ICELAND_ISLAND = '아이슬란드의 겨울 해변';
export const BORA_THEME = 'bora-bora-lagoon-v1';
export const BORA_ISLAND = '보라의 보라보라섬';
export const PHUKET_THEME = 'phuket-andaman-v1';
export const PHUKET_ISLAND = '푸켓 섬';
export const REDSEA_THEME = 'egypt-red-sea-v1';
export const REDSEA_ISLAND = '이집트 홍해';
export const FRIEND_ISLANDS = [KAIKOURA_ISLAND, ICELAND_ISLAND, BORA_ISLAND, PHUKET_ISLAND, REDSEA_ISLAND];
/** Earlier names, so a saved visit carries over after a rename (only where the concept stayed the same). */
export const LEGACY_ISLAND_NAMES: Record<string, string> = {
  [KAIKOURA_ISLAND]: '하루의 카이코우라 해변',
  [ICELAND_ISLAND]: '오로라의 아이슬란드 설산',
};
export const FRIEND_ISLAND_INFO: Record<string, { icon: string; blurb?: string }> = {
  [KAIKOURA_ISLAND]: { icon: '🏔️', blurb: '설산 아래 초원과 자갈 해변 · 물개와 고래를 만나요' },
  [ICELAND_ISLAND]: { icon: '🧊', blurb: '검은 모래 위 다이아몬드 얼음과 현무암 기둥 · 밤하늘 오로라와 블루라군' },
  [BORA_ISLAND]: { icon: '🏝️', blurb: '에메랄드 라군 위 수상 방갈로와 화산봉 · 하얀 모래 해변' },
  [PHUKET_ISLAND]: { icon: '🛶', blurb: '팡아만 석회암 기둥과 롱테일 보트 · 타이 마사지와 코코넛' },
  [REDSEA_ISLAND]: { icon: '🐠', blurb: '붉은 시나이 산맥과 산호초 · 다우 범선과 베두인 텐트' },
};
export const isFriendIslandTheme = (theme?: string) => [KAIKOURA_THEME, ICELAND_THEME, BORA_THEME, PHUKET_THEME, REDSEA_THEME].includes(theme ?? '');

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
  if (name === PHUKET_ISLAND) return decoratePhuket(base);
  return decorateRedSea(base);
}

function placer(prefix: string) {
  const items: GameState['placedItems'] = [];
  const place = (itemId: string, x: number, z: number, angle = 0, state: Record<string, unknown> = { isLit: true }) => {
    const blueprint = AVAILABLE_ITEMS.find(item => item.id === itemId);
    if (!blueprint) return;
    items.push({ ...blueprint, id: `${prefix}_${items.length}`, itemId, position: [x, 0, z], rotation: [0, angle, 0], itemState: state });
  };
  return { items, place };
}

/** Phuket: Andaman beach with palms, Thai-massage daybeds, a coconut cocktail bar and longtail boats. */
function decoratePhuket(base: GameState): GameState {
  const { items, place } = placer('phuket');
  [[-13, -6], [-9, -11], [-2, -13], [6, -12], [12, -7], [15, 1], [-15, 2], [-12, 11], [12, 11]].forEach(([x, z], i) => place(i % 3 === 1 ? 'tree_twin_palm' : 'tree_palm', x, z));
  place('tree_banana', -5, -9); place('tree_plumeria', 5, -9); place('tree_monstera', -10, -3);
  place('bali_daybed', -6, 3, 0.3); place('bali_parasol', -7.6, 2);
  place('bali_daybed', 6, 3, -0.3); place('bali_parasol', 7.6, 2);
  place('cocktail_bar', 0, -4);
  place('outdoor_kitchen', 7, -5, -0.6);
  place('yoga_mat', -4, -4, 0.2);
  place('flower_bowl', -2, 4); place('flower_bowl', 2, 4);
  place('bamboo_torch', -3, 9); place('bamboo_torch', 3, 9); place('bamboo_torch', -3, 13); place('bamboo_torch', 3, 13);
  place('snorkel_spot', -12, 15, 0.7);
  place('swim_ring_stand', 12, 14, -0.7);
  place('outrigger_canoe', -8, 17, 0.5);
  return {
    ...base,
    islandTheme: PHUKET_THEME,
    floor: FloorType.SAND,
    time: TimeOfDay.SUNSET,
    weather: WeatherType.SUNNY,
    waterTheme: WaterTheme.EMERALD,
    tents: [],
    placedItems: items,
    pets: [{ ...base.pets[0], id: 'host_pet', name: 'Mali', type: 'CheeseCat', icon: '🐱', position: [-3, 0, 3] }],
    partners: [{ ...base.avatar, id: 'friend_host', outfit: 'GREEN_TANK_FLORAL', hairstyle: 'LONG', accessories: ['FLOWER_LEI'], position: [2, 0, 3] }],
  };
}

/** Egypt · Red Sea: desert beach under the Sinai mountains, a Bedouin camp, lanterns and coral reefs to snorkel. */
function decorateRedSea(base: GameState): GameState {
  const { items, place } = placer('redsea');
  [[-12, -4], [11, -6], [14, 4], [-14, 6]].forEach(([x, z]) => place('tree_palm', x, z));
  place('campfire', -6, -3);
  place('picnic_mat', -6, -1, 0.3);
  place('lantern', -8, -5); place('lantern', -4, -6); place('lantern', 4, 6); place('lantern', -4, 6);
  place('cocktail_bar', 6, -4, -0.4);
  place('star_blanket', 4, -9, 0);
  place('snorkel_spot', -10, 15, 0.6); place('snorkel_spot', 9, 16, -0.6); place('snorkel_spot', 16, 10, -1.0);
  place('swim_ring_stand', 0, 17, 0);
  place('sunbed', -4, 11, 0.2); place('sunbed', 4, 11, -0.2);
  place('striped_parasol', 0, 10);
  return {
    ...base,
    islandTheme: REDSEA_THEME,
    floor: FloorType.SAND,
    time: TimeOfDay.SUNSET,
    weather: WeatherType.SUNNY,
    waterTheme: WaterTheme.EMERALD,
    tents: [],
    placedItems: items,
    pets: [{ ...base.pets[0], id: 'host_pet', name: 'Nemo', type: 'Turtle', icon: '🐢', position: [-3, 0, 6] }],
    partners: [{ ...base.avatar, id: 'friend_host', outfit: 'WHITE_LONG_DRESS', hairstyle: 'LONG', accessories: ['SCARF_WHITE'], position: [2, 0, 3] }],
  };
}
