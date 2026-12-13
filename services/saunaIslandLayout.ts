import { AVAILABLE_ITEMS } from '../constants';
import { FloorType, GameItem, GameState, WaterTheme } from '../types';

/**
 * 사우나 섬 — the whole island becomes a sauna retreat built around the "sauna → cold plunge → rest outside" loop:
 * - a ring of five different saunas (wood, barrel, smoke, retro bathhouse, charcoal kiln) plus an open-air onsen;
 * - pools and onsens along the shore to cool off in, with a big blue lagoon at the front;
 * - loungers, camping chairs and drink coolers between them for resting outside;
 * - cold showers by the saunas, a foot bath and zen garden in the middle, a stepping-stone path from the beach;
 * - a birch-and-pine forest ring, stone lanterns, festoon lights and low path lights for the evening.
 * The tents move to a clearing at the back.
 * Rows: [itemId, angleDeg (0 = toward the camera/sea, + = right), radius, facing]; facing 'sea' turns the item's
 * front toward the water, 'in' toward the island centre, a number = rotation in degrees.
 */
type Row = [string, number, number, 'sea' | 'in' | number];

const FOREST: Row[] = Array.from({ length: 30 }, (_, i) => -174 + i * 12)
  .filter(a => Math.abs(a) > 18)
  .map((a, i) => [i % 3 === 2 ? 'tree_pine' : 'tree_birch', a, 20.6 + (i % 2) * 0.5, 0] as Row);

export const SAUNA_ISLAND_ROWS: Row[] = [
  // Saunas
  ['nordic_sauna', -45, 11, 'in'],
  ['sauna_barrel', 45, 11, 'in'],
  ['sauna_smoke', -105, 11, 'in'],
  ['sauna_sento', 105, 11, 'in'],
  ['sauna_kiln', 160, 11, 'in'],
  ['japanese_onsen', -160, 11, 'in'],
  // Cool-off pools along the shore
  ['blue_lagoon', 0, 17.5, 'sea'],
  ['onsen_rock_pool', -28, 17, 'sea'],
  ['onsen_hinoki', 28, 17, 'sea'],
  ['onsen_milky', -75, 17, 'sea'],
  ['onsen_yuzu', 75, 17, 'sea'],
  ['onsen_greentea', -130, 17, 'sea'],
  ['onsen_lavender', 130, 17, 'sea'],
  // Cold showers right by the front saunas
  ['beach_shower', -70, 8, 'in'],
  ['beach_shower', 70, 8, 'in'],
  // Resting outside (외기욕)
  ['sunbed', -60, 14, 'sea'],
  ['sunbed', 60, 14, 'sea'],
  ['camping_chair', -90, 14, 'sea'],
  ['camping_chair', 90, 14, 'sea'],
  ['coastal_bench', -118, 14, 'sea'],
  ['coastal_bench', 118, 14, 'sea'],
  ['ice_box', -76, 13.4, 'sea'],
  ['ice_box', 76, 13.4, 'sea'],
  // Middle: foot bath, singing bowl, zen garden
  ['onsen_foot', 0, 0, 0],
  ['singing_bowl', 0, 2.6, 'sea'],
  ['zen_garden', 180, 5, 0],
  // Path from the beach, lanterns and lights
  ...[4, 7, 10, 13].map(r => ['stepping_stones', 0, r, 0] as Row),
  ['stone_lantern', -12, 9, 'sea'],
  ['stone_lantern', 12, 9, 'sea'],
  ...[8.5, 12].flatMap(r => [['coast_bollard', -7, r, 'sea'], ['coast_bollard', 7, r, 'sea']] as Row[]),
  ['festoon_lights', -35, 6, 'in'],
  ['festoon_lights', 35, 6, 'in'],
  // A bamboo water feature by the rock pool, soft planting between the trees
  ['shishi_odoshi', -28, 14.2, 'sea'],
  ['bamboo_clump', -40, 19, 0],
  ['lavender_bush', 40, 19, 0],
  ['moss_rock', -100, 19, 0],
  ['lavender_bush', 100, 19, 0],
  ['moss_rock', 150, 19, 0],
  ['bamboo_clump', -150, 19, 0],
  ...FOREST,
];

/** Lay the whole island out as a sauna retreat (the caller backs up the old layout first). */
export function applySaunaIslandLayout(state: GameState): GameState {
  const blueprint = (id: string) => AVAILABLE_ITEMS.find(b => b.id === id);
  const rand = () => Math.random().toString(36).slice(2, 11);
  const fresh: GameItem[] = SAUNA_ISLAND_ROWS.flatMap(([itemId, deg, r, facing]) => {
    const bp = blueprint(itemId);
    if (!bp) return [];
    const a = deg * Math.PI / 180;
    const x = Math.round(Math.sin(a) * r * 10) / 10, z = Math.round(Math.cos(a) * r * 10) / 10;
    const rot = facing === 'sea' ? a : facing === 'in' ? a + Math.PI : facing * Math.PI / 180;
    return [{ ...bp, id: `sauna_isle_${rand()}`, itemId, position: [x, 0, z], rotation: [0, rot, 0] } as GameItem];
  });
  const n = state.tents.length;
  return {
    ...state,
    placedItems: fresh,
    floor: FloorType.GRASS,
    waterTheme: WaterTheme.BLUE,
    // Tents line up in the clearing at the back, between the kiln and the onsen.
    tents: state.tents.map((t, i) => ({ ...t, position: [(i - (n - 1) / 2) * 5.5, 0, -15] as [number, number, number] })),
  };
}
