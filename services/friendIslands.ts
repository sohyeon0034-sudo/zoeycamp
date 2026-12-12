import { AVAILABLE_ITEMS } from '../constants';
import { FloorType, GameState, TimeOfDay, WaterTheme, WeatherType } from '../types';

export const FRIEND_ISLAND_VERSION = 'retreat-v3';
/** Grey-shingle coast under snowy mountains, inspired by Kaikōura, New Zealand. */
export const KAIKOURA_THEME = 'kaikoura-coast-v3';
export const KAIKOURA_ISLAND = '뉴질랜드 카이코우라 해변';
export const ICELAND_THEME = 'iceland-snow-v3';
export const ICELAND_ISLAND = '아이슬란드의 겨울 해변';
export const BORA_THEME = 'bora-bora-lagoon-v3';
export const BORA_ISLAND = '보라의 보라보라섬';
export const PHUKET_THEME = 'phuket-andaman-v3';
export const PHUKET_ISLAND = '푸켓 섬';
export const REDSEA_THEME = 'egypt-red-sea-v3';
export const REDSEA_ISLAND = '이집트 홍해';
export const GILI_THEME = 'bali-gili-v3';
export const GILI_ISLAND = '발리 길리섬';
export const OLUDENIZ_THEME = 'turkiye-antalya-v4';
export const OLUDENIZ_ISLAND = '튀르키예 안탈리아';
export const GREEK_THEME = 'greece-cyclades-v3';
export const GREEK_ISLAND = '그리스 산토리니 섬';
export const MALDIVES_THEME = 'maldives-atoll-v3';
export const MALDIVES_ISLAND = '몰디브 섬';
export const HAWAII_THEME = 'hawaii-oahu-v3';
export const HAWAII_ISLAND = '하와이 섬';
export const FRIEND_ISLANDS = [HAWAII_ISLAND, MALDIVES_ISLAND, GILI_ISLAND, OLUDENIZ_ISLAND, GREEK_ISLAND, KAIKOURA_ISLAND, ICELAND_ISLAND, BORA_ISLAND, PHUKET_ISLAND, REDSEA_ISLAND];
/** Earlier names, so a saved visit carries over after a rename (only where the concept stayed the same). */
export const LEGACY_ISLAND_NAMES: Record<string, string> = {
  [KAIKOURA_ISLAND]: '하루의 카이코우라 해변',
  [ICELAND_ISLAND]: '오로라의 아이슬란드 설산',
};
export const FRIEND_ISLAND_INFO: Record<string, { icon: string; blurb?: string }> = {
  [KAIKOURA_ISLAND]: { icon: '🏔️', blurb: '설산 아래 초원과 자갈 해변 · 등 대고 떠다니는 수달과 아장아장 꼬마 펭귄들' },
  [ICELAND_ISLAND]: { icon: '🧊', blurb: '검은 모래 위 다이아몬드 얼음과 현무암 기둥 · 밤하늘 오로라와 블루라군' },
  [BORA_ISLAND]: { icon: '🏝️', blurb: '에메랄드 라군 위 수상 방갈로와 화산봉 · 하얀 모래 해변' },
  [PHUKET_ISLAND]: { icon: '🛶', blurb: '팡아만 석회암 기둥과 롱테일 보트 · 타이 마사지와 코코넛' },
  [GILI_ISLAND]: { icon: '🐢', blurb: '자동차 없는 하얀 모래섬 · 코코넛 주스 가판대와 빈티지 소품 장터, 바다 그네' },
  [OLUDENIZ_ISLAND]: { icon: '⛵', blurb: '토로스 산맥 아래 지중해 리조트 · 줄지어 선 하얀 선베드와 파라솔, 폭포 절벽' },
  [GREEK_ISLAND]: { icon: '🏛️', blurb: '언덕을 덮은 하얀 집과 파란 돔 · 창마다 불이 켜지는 아름다운 야경' },
  [MALDIVES_ISLAND]: { icon: '🐬', blurb: '산호 환초 위 수상 빌라와 투명한 라군 · 수상비행기, 만타가오리와 거북이, 밤엔 야광 바다' },
  [HAWAII_ISLAND]: { icon: '🌺', blurb: '분화구 능선과 초록 산 아래 와이키키 같은 해변 · 서퍼와 무지개, 티키 횃불과 하와이안 주방' },
  [REDSEA_ISLAND]: { icon: '🐠', blurb: '붉은 시나이 산맥과 산호초 · 스노클링으로 만나는 형형색색 열대어' },
};
export const isFriendIslandTheme = (theme?: string) => [KAIKOURA_THEME, ICELAND_THEME, BORA_THEME, PHUKET_THEME, REDSEA_THEME, GILI_THEME, OLUDENIZ_THEME, GREEK_THEME, MALDIVES_THEME, HAWAII_THEME].includes(theme ?? '');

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
  place('seal_rock', 13, 13, -0.6);
  place('flax_bush', -12, -6);
  place('flax_bush', 12, -6);
  place('cabbage_tree', -8, -12);
  place('cabbage_tree', 8, -12);
  place('pohutukawa', 0, -15);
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
  place('turf_house', -12, -6, 0.6);
  place('ice_cave_arch', 12, -6, -0.6);
  place('lupine_patch', -8, 7);
  place('lupine_patch', 8, 7);
  place('lupine_patch', -14, -2);
  place('moss_rock', 14, -3);
  place('moss_rock', -4, -13);
  place('tree_birch', 4, -13);
  return {
    ...base,
    islandTheme: ICELAND_THEME,
    floor: FloorType.SNOW,
    time: TimeOfDay.NIGHT,
    weather: WeatherType.SNOWY,
    waterTheme: WaterTheme.BLUE,
    tents: [{ ...base.tents[0], id: 'iceland_tent', type: 'WINDOW', size: 'MEDIUM', pattern: 'SKY_CLOUD', isLit: true, isDoorOpen: true, position: [-9, 0, 4] }],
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
  return { ...decorateFriendIslandLayout(base, name), islandLayout: FRIEND_ISLAND_VERSION };
}
function decorateFriendIslandLayout(base: GameState, name: string): GameState {
  if (name === KAIKOURA_ISLAND) return decorateKaikoura(base);
  if (name === ICELAND_ISLAND) return decorateIceland(base);
  if (name === BORA_ISLAND) return decorateBoraBora(base);
  if (name === PHUKET_ISLAND) return decoratePhuket(base);
  if (name === GILI_ISLAND) return decorateGili(base);
  if (name === OLUDENIZ_ISLAND) return decorateOludeniz(base);
  if (name === GREEK_ISLAND) return decorateGreek(base);
  if (name === MALDIVES_ISLAND) return decorateMaldives(base);
  if (name === HAWAII_ISLAND) return decorateHawaii(base);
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
  place('tuk_tuk', -10, -5, 0.8);
  place('tree_traveler', -14, -8);
  place('tree_banana', 14, -8);
  place('orchid_pot', -3, -5);
  place('tree_monstera', 10, 4);
  return {
    ...base,
    islandTheme: PHUKET_THEME,
    floor: FloorType.SAND,
    time: TimeOfDay.DAY,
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
  place('camel_rest', -9, -1, 0.6);
  place('date_palm', -12, -10);
  place('date_palm', 12, -10);
  place('date_palm', 0, -15);
  place('papyrus', -15, 4);
  place('agave', 15, 3);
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

/** Bali · Gili: car-free white-sand island — bicycles, a sea swing at the waterline, beanbag-style daybeds, turtles offshore. */
function decorateGili(base: GameState): GameState {
  const { items, place } = placer('gili');
  [[-14, -5], [-10, -11], [-3, -13], [5, -12], [11, -8], [15, 0], [-16, 3], [-13, 12], [13, 12], [16, 7]].forEach(([x, z], i) => place(i % 3 === 1 ? 'tree_twin_palm' : 'tree_palm', x, z));
  place('tree_plumeria', -5, -7); place('tree_banana', 6, -7);
  place('ocean_swing', 6.5, 18.8, -0.35);
  place('ocean_swing', -7, 18.6, 0.35);
  place('bicycle', 3, 6, -0.4); place('bicycle', 4.2, 6.4, -0.5);
  place('bali_daybed', -7, 9, 0.3); place('bali_parasol', -8.6, 8);
  place('bali_daybed', 7, 9, -0.3); place('bali_parasol', 8.6, 8);
  place('cocktail_bar', -6, -2, 0.3);
  place('soda_cooler', -3.6, -1.4, 0.2);
  place('festoon_lights', 0, 2);
  place('bamboo_torch', -2.4, 12); place('bamboo_torch', 2.4, 12); place('bamboo_torch', -2.4, 15); place('bamboo_torch', 2.4, 15);
  place('palm_hammock', 11, -2, -0.8);
  place('snorkel_spot', 12, 16, -0.7);
  place('outrigger_canoe', -12, 17, 0.6);
  place('flower_arch', 0, 9.5, 0);
  place('pony_cart', 9, 3, -0.6);
  // Little market: coconut juice stalls and a vintage bric-a-brac stall along the sandy lane
  place('coconut_stall', -10, 2, 0.5); place('coconut_stall', 10.5, -4, -0.9); place('coconut_stall', -2, -10, 0.1);
  place('vintage_stall', 3, -9.5, -0.15); place('vintage_stall', -12.5, -5, 0.9);
  place('coconut_juice', -9, 3.4); place('coconut_juice', 9.4, -2.8);
  place('beach_beanbags', 0, 16, 0);
  place('bamboo_clump', -17, -1);
  place('tree_banana', -9, -13);
  place('tree_plumeria', 9, -13);
  place('orchid_pot', -4, -4);
  return {
    ...base,
    islandTheme: GILI_THEME,
    floor: FloorType.SAND,
    time: TimeOfDay.SUNSET,
    weather: WeatherType.SUNNY,
    waterTheme: WaterTheme.EMERALD,
    tents: [],
    placedItems: items,
    pets: [{ ...base.pets[0], id: 'host_pet', name: 'Penyu', type: 'Turtle', icon: '🐢', position: [-3, 0, 6] }],
    partners: [{ ...base.avatar, id: 'friend_host', outfit: 'LIME_FLORAL_TUBE', hairstyle: 'HIPPIE', accessories: ['ALOHA_PIN'], shoes: 'BLACK_SANDALS', position: [2, 0, 3] }],
  };
}

/** Türkiye · Antalya: Mediterranean pebble beach below the snowy Taurus range, a cliff waterfall into the sea, gulets at anchor. */
function decorateOludeniz(base: GameState): GameState {
  const { items, place } = placer('oludeniz');
  [[-15, -4], [-12, -10], [-6, -13], [1, -14], [8, -13], [13, -9], [16, -2], [-16, 4]].forEach(([x, z]) => place('tree_pine', x, z));
  [-44, -26, 26, 44].forEach(deg => { const a = deg * Math.PI / 180; place('resort_parasol', Math.round(Math.sin(a) * 17.5 * 10) / 10, Math.round(Math.cos(a) * 17.5 * 10) / 10, a); });
  // Resort rows: white loungers in pairs facing the sea, a white parasol between each pair.
  [-58, -50, -34, -18, 18, 34, 50, 58].forEach(deg => { const a = deg * Math.PI / 180; [-0.55, 0.55].forEach(o => { const r = 19.3; place('white_lounger', Math.round((Math.sin(a) * r + Math.cos(a) * o) * 10) / 10, Math.round((Math.cos(a) * r - Math.sin(a) * o) * 10) / 10, a + Math.PI); }); });
  // Palm promenade along the beach, like the seafront in town
  [[-12, 8], [-14, 2], [12, 8], [14, 2]].forEach(([x, z]) => place('tree_palm', x, z));
  place('coastal_bench', -10, 11, 0.6); place('coastal_bench', 10, 11, -0.6);
  place('boardwalk', 0, 12.5, 0); place('boardwalk', 0, 15.3, 0);
  place('cocktail_bar', 7, -1, -0.5);
  place('picnic_table_bistro', 3.5, 1.5, -0.2);
  place('lantern', -3, 0); place('lantern', 3, -3); place('lantern', -5, 4);
  place('beach_cabana', -7, 1, 0.4);
  place('kayak_stand', 14, 12, -0.8);
  place('swim_ring_stand', 9, 16, -0.5);
  place('rocky_point', 19, -4, -1.2);
  // Flowers everywhere: hibiscus and frangipani along the promenade, a flower arch and lavender pots
  [[-9, -6], [9, -6], [-5, -10], [5, -10]].forEach(([x, z]) => place('tree_hibiscus', x, z));
  place('tree_plumeria', -11, 5); place('tree_plumeria', 11, 5);
  place('flower_arch', 0, 9.5, 0);
  place('herb_planter', -3, 7); place('herb_planter', 3, 7); place('herb_planter', -5, -2);
  place('flower_bowl', -2, 3); place('flower_bowl', 2, 3);
  place('mosaic_lamps', -3, -5, 0.3);
  place('tulip_tea_set', 0, -2, 0);
  place('olive_tree', -12, -10);
  place('olive_tree', 12, -10);
  place('cypress', -6, -15);
  place('cypress', 6, -15);
  place('lavender_bush', -9, -4);
  place('lavender_bush', 9, -4);
  place('agave', 15, 2);
  return {
    ...base,
    islandTheme: OLUDENIZ_THEME,
    floor: FloorType.SAND,
    time: TimeOfDay.DAY,
    weather: WeatherType.SUNNY,
    waterTheme: WaterTheme.EMERALD,
    tents: [],
    placedItems: items,
    pets: [{ ...base.pets[0], id: 'host_pet', name: 'Lokum', type: 'CheeseCat', icon: '🐱', position: [-3, 0, 3] }],
    partners: [{ ...base.avatar, id: 'friend_host', outfit: 'BROWN_TANK_LILAC_WRAP', hairstyle: 'LONG', accessories: ['SCARF_WHITE'], shoes: 'PURPLE_FLIPFLOPS', position: [2, 0, 3] }],
  };
}

/** Greece · Cyclades: whitewashed terrace with blue accents, a pink-flowered arch, lanterns and a sunset café by the Aegean. */
function decorateGreek(base: GameState): GameState {
  const { items, place } = placer('greek');
  [[-14, -6], [-9, -12], [9, -12], [14, -6]].forEach(([x, z]) => place('tree_round', x, z));
  place('tree_hibiscus', -4, -9); place('tree_hibiscus', 4, -9); place('tree_plumeria', 0, -12);
  place('flower_arch', 0, 6, 0);
  place('boardwalk', 0, 10, 0); place('boardwalk', 0, 12.8, 0);
  place('picnic_table_bistro', -6, 2, 0.4); place('picnic_table_bistro', 6, 2, -0.4);
  place('festoon_lights', 0, 1);
  place('lantern', -3, -3); place('lantern', 3, -3);
  place('cocktail_bar', 9, -3, -0.7);
  place('outdoor_kitchen', -9, -3, 0.7, { kitchenStyle: 'island' });
  [-30, 30].forEach(deg => { const a = deg * Math.PI / 180; place('resort_parasol', Math.round(Math.sin(a) * 17.5 * 10) / 10, Math.round(Math.cos(a) * 17.5 * 10) / 10, a); });
  place('mini_lighthouse', -17, 9, 0.8);
  place('rocky_point', 18, 6, -1.2);
  place('swim_ring_stand', 10, 15, -0.6);
  place('blue_door_wall', 0, -9, 0);
  place('amphora_trio', -4, -7, 0.4);
  place('olive_tree', -13, -6);
  place('cypress', 13, -8);
  place('cypress', 15, -4);
  place('agave', -6, -12);
  place('prickly_pear', 8, -12);
  place('lavender_bush', -10, 2);
  return {
    ...base,
    islandTheme: GREEK_THEME,
    floor: FloorType.SAND,
    time: TimeOfDay.NIGHT,
    weather: WeatherType.SUNNY,
    waterTheme: WaterTheme.BLUE,
    tents: [],
    placedItems: items,
    pets: [{ ...base.pets[0], id: 'host_pet', name: 'Feta', type: 'CheeseCat', icon: '🐱', position: [-3, 0, 3] }],
    partners: [{ ...base.avatar, id: 'friend_host', outfit: 'WHITE_LONG_DRESS', hairstyle: 'LONG', accessories: ['HAIR_TIE'], shoes: 'GREY_FLIPFLOPS', position: [2, 0, 3] }],
  };
}

/** Maldives: powder-white atoll, overwater villas offshore, hammocks and swings in the palms, glowing plankton shore at night. */
function decorateMaldives(base: GameState): GameState {
  const { items, place } = placer('maldives');
  [[-15, -4], [-11, -11], [-4, -14], [4, -14], [11, -11], [15, -4], [-17, 5], [17, 5], [-14, 12], [14, 12]].forEach(([x, z], i) => place(i % 3 === 1 ? 'tree_twin_palm' : 'tree_palm', x, z));
  place('twin_hammock', -8, -7, 0.4);
  place('egg_swing_chair', 8, -7, -0.4);
  place('ocean_swing', -7, 18.6, 0.35);
  place('ocean_swing', 7, 18.6, -0.35);
  [-46, -28, 28, 46].forEach(deg => { const a = deg * Math.PI / 180; place('resort_parasol', Math.round(Math.sin(a) * 17.5 * 10) / 10, Math.round(Math.cos(a) * 17.5 * 10) / 10, a); });
  place('beach_cabana', -6, 2, 0.4);
  place('cocktail_bar', 6, 1, -0.5);
  place('soda_cooler', 3.6, 3, -0.3);
  place('boardwalk', 0, 11, 0); place('boardwalk', 0, 13.8, 0);
  [[-3, 8], [3, 8], [-3, 15], [3, 15]].forEach(([x, z]) => place('coconut_lantern', x, z));
  place('plankton_cove', -15, 15, 0.8);
  place('snorkel_spot', 15, 15, -0.8);
  place('kayak_stand', 18, 2, -1.3);
  place('coral_garden', -18, -1, 1.2);
  place('dhoni_boat', -11, 13, 0.6);
  place('sandbar_dinner', 10, 12, -0.4);
  place('pandanus', -16, -8);
  place('pandanus', 16, -8);
  place('naupaka', -13, 9);
  place('naupaka', 13, 9);
  place('naupaka', 0, -16);
  return {
    ...base,
    islandTheme: MALDIVES_THEME,
    floor: FloorType.SAND,
    time: TimeOfDay.DAY,
    weather: WeatherType.SUNNY,
    waterTheme: WaterTheme.EMERALD,
    tents: [],
    placedItems: items,
    pets: [{ ...base.pets[0], id: 'host_pet', name: 'Manta', type: 'Turtle', icon: '🐢', position: [-3, 0, 6] }],
    partners: [{ ...base.avatar, id: 'friend_host', outfit: 'SKY_BIKINI_SKIRT', hairstyle: 'LONG', accessories: ['ALOHA_PIN'], shoes: 'BAREFOOT', position: [2, 0, 3] }],
  };
}

/** Hawaii: palm-lined surf beach under a crater ridge — tiki torches, plumeria and hibiscus, a Hawaiian kitchen, ukulele and surfboards. */
function decorateHawaii(base: GameState): GameState {
  const { items, place } = placer('hawaii');
  [[-15, -5], [-11, -11], [-4, -14], [4, -14], [11, -11], [15, -5], [-17, 4], [17, 4]].forEach(([x, z], i) => place(i % 3 === 1 ? 'tree_twin_palm' : 'tree_palm', x, z));
  [[-7, -9], [7, -9], [-13, 1], [13, 1]].forEach(([x, z], i) => place(i % 2 ? 'tree_hibiscus' : 'tree_plumeria', x, z));
  place('outdoor_kitchen', -8, -3, 0.6, { kitchenStyle: 'hawaiian' });
  place('cocktail_bar', 8, -3, -0.6);
  place('ukulele_stool', -2.5, -1, 0.3);
  place('flower_arch', 0, 9.5, 0);
  place('boardwalk', 0, 12.5, 0);
  [[-3, 6], [3, 6], [-3, 14], [3, 14]].forEach(([x, z]) => place('bamboo_torch', x, z));
  place('surfboard_rack', 12, 10, -0.8);
  place('surfboard', 9.5, 12, -0.5);
  place('outrigger_canoe', -12, 16, 0.6);
  place('palm_hammock', -12, 8, 0.7);
  [-40, 40].forEach(deg => { const a = deg * Math.PI / 180; place('striped_parasol', Math.round(Math.sin(a) * 17 * 10) / 10, Math.round(Math.cos(a) * 17 * 10) / 10, a); });
  place('flower_bowl', -2, 3); place('flower_bowl', 2, 3);
  place('snorkel_spot', 15, 15, -0.8);
  place('tiki_statue', -5, 7, 0.3);
  place('shave_ice_cart', 4.5, -2, -0.3);
  place('ti_plant', -10, -7);
  place('ti_plant', 10, -7);
  place('taro_patch', -14, -10);
  place('tree_bird_paradise', 14, -9);
  place('tree_monstera', -16, 8);
  return {
    ...base,
    islandTheme: HAWAII_THEME,
    floor: FloorType.SAND,
    time: TimeOfDay.SUNRISE,
    weather: WeatherType.SUNNY,
    waterTheme: WaterTheme.BLUE,
    tents: [],
    placedItems: items,
    pets: [{ ...base.pets[0], id: 'host_pet', name: 'Honu', type: 'Turtle', icon: '🐢', position: [-3, 0, 6] }],
    partners: [{ ...base.avatar, id: 'friend_host', outfit: 'GREEN_TANK_FLORAL', hairstyle: 'LONG', accessories: ['FLOWER_LEI', 'FLOWER_PIN'], shoes: 'BAREFOOT', position: [2, 0, 3] }],
  };
}
