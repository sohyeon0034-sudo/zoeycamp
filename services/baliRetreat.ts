import { AVAILABLE_ITEMS } from '../constants';
import { FloorType, GameState, TimeOfDay, WaterTheme, WeatherType } from '../types';

export const BALI_RETREAT_THEME = 'bali-spa-home-v1';

export function decorateBaliRetreat(base: GameState): GameState {
  const items: GameState['placedItems'] = [];
  const put = (itemId: string, x: number, z: number, angle = 0, state: Record<string, unknown> = {}) => {
    const blueprint = AVAILABLE_ITEMS.find(item => item.id === itemId);
    if (!blueprint) return;
    items.push({ ...blueprint, id: `bali_home_${items.length}`, itemId, position: [x, 0, z], rotation: [0, angle, 0], itemState: { isLit: true, ...state } });
  };
  // An open central axis connects the dock, spa, living tent and beach lounge.
  [[-12,-7],[-10,0],[-12,7],[-5,-11],[1,-12],[9,-10],[12,-4],[12,5],[8,11],[-9,12]].forEach(([x,z]) => put('tree_palm', x, z));
  put('bicycle', 2.5, 13);
  put('yoga_mat', -2.5, 3);
  put('tree_lemon', 10, 0);
  put('nordic_sauna', -7, -7);
  put('japanese_onsen', -5, -1);
  put('bamboo_screen', -8.6, -3, Math.PI / 2);
  put('bamboo_screen', -8.6, -5.2, Math.PI / 2);
  put('bamboo_screen', -5, -9);
  put('flower_bowl', -2.7, -1);
  put('beach_shower', -7.8, 1.6);
  put('rain_shelter', 4.5, 5.5);
  put('outdoor_kitchen', 5, 1);
  put('vegetable_patch', 8.2, 1.5, 0, { crop: 'tomato', plantedAt: Date.now() - 45000, grown: true });
  put('vegetable_patch', 8.2, 4, 0, { crop: 'asparagus', plantedAt: Date.now() - 45000, grown: true });
  put('bali_parasol', -5.5, 6.5);
  put('bali_daybed', -5.5, 8.4);
  put('flower_bowl', -3.3, 7);
  put('picnic_table_small', -3.4, 9.7);
  put('coconut_juice', -3.4, 9.7);
  put('surfboard_rack', -9.2, 8);
  put('coastal_bench', 3.3, 11, -0.25);
  put('festoon_lights', 4.5, 7.6);
  [[-1.8,14],[1.8,10],[-1.8,5],[1.8,0],[-3.8,-5]].forEach(([x,z]) => put('stone_lantern', x, z));
  put('bamboo_torch', -7.2, 5);
  put('bamboo_torch', -3.8, 5);
  return {
    ...base,
    islandTheme: BALI_RETREAT_THEME,
    floor: FloorType.SAND,
    waterTheme: WaterTheme.EMERALD,
    weather: WeatherType.SUNNY,
    time: TimeOfDay.SUNSET,
    cameraMode: 'ISLAND',
    restingTentId: null,
    cookingJob: null,
    tents: [{ id: 'bali_living_tent', type: 'WINDOW', size: 'LARGE', pattern: 'BOTANICAL', rug: 'ETHNIC', isLit: true, isDoorOpen: true, position: [5, 0, -6] }],
    placedItems: items,
    avatar: { ...base.avatar, outfit: 'WHITE_TOWEL_WRAP', shoes: 'BAREFOOT', accessories: ['FLOWER_PIN'], position: [0,0,8], rotation: [0,0,0], pose: 'IDLE' },
    pets: base.pets.map((pet, i) => ({ ...pet, position: [-1 - i * 0.8, 0, 7] })),
    partners: base.partners.map((friend, i) => ({ ...friend, position: [3 + i, 0, 10], pose: 'IDLE' })),
  };
}
