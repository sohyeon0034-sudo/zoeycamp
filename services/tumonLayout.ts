import { AVAILABLE_ITEMS } from '../constants';
import { FloorType, GameItem, GameState, WaterTheme } from '../types';

/**
 * Tumon-Bay style beachfront (inspired by a long white-sand resort beach, not a copy of any real place):
 * the front half of the island (toward +z, the camera side) becomes a crescent beach — a row of white parasol
 * sets along the waterline, a palm promenade behind it with coconut lanterns, a beach bar and soda cooler,
 * a flower arch and boardwalk down to the sand, an emerald shallow lagoon with coral at one end and a rocky
 * headland with a little lighthouse at the other.
 * Rows: [itemId, angleDeg (0 = straight toward the camera/sea, + = to the right), radius, facing].
 * facing 'sea' turns the item's front toward the water; 'in' toward the island centre; a number = rotation in degrees.
 */
type Row = [string, number, number, 'sea' | 'in' | number];
export const TUMON_ROWS: Row[] = [
  // White parasol sets along the waterline
  ...[-48, -32, -16, 0, 16, 32].map(a => ['resort_parasol', a, 18.6, 'sea'] as Row),
  // Palm promenade
  ...[-62, -46, -30, -14, 14, 30, 46].map((a, i) => [i % 2 ? 'tree_twin_palm' : 'tree_palm', a, 15.2, 'in'] as Row),
  // Coconut lanterns between the palms
  ...[-38, -22, 22, 38].map(a => ['coconut_lantern', a, 15.0, 'sea'] as Row),
  // Entrance: flower arch, boardwalk to the beach, foot wash beside it
  ['flower_arch', 0, 11.2, 'sea'],
  ['boardwalk', 0, 13.6, 'sea'],
  ['boardwalk', 0, 16.4, 'sea'],
  ['foot_wash', 8, 14.2, 'sea'],
  // Beach bar corner (left)
  ['cocktail_bar', -24, 11.6, 'sea'],
  ['soda_cooler', -12, 11.4, 'sea'],
  ['picnic_table_bistro', -36, 11.4, 'sea'],
  // Chill corner (right)
  ['beach_cabana', 26, 11.8, 'sea'],
  ['twin_hammock', 44, 12.2, 'sea'],
  ['egg_swing_chair', 12, 11.0, 'sea'],
  // Lagoon end (far left) and kayaks
  ['emerald_lagoon', -70, 18.2, 'sea'],
  ['coral_garden', -58, 18.8, 'sea'],
  ['kayak_stand', -84, 19.0, 'sea'],
  ['shell_border', -62, 16.6, 'sea'],
  // Headland end (far right)
  ['rocky_point', 72, 19.6, 'sea'],
  ['mini_lighthouse', 86, 19.4, 'sea'],
  ['shell_border', 58, 17.2, 'sea'],
];

/** Back up the island first; then clear the beach-side half and lay out the Tumon beachfront. */
export function applyTumonLayout(state: GameState): GameState {
  const blueprint = (id: string) => AVAILABLE_ITEMS.find(b => b.id === id);
  const rand = () => Math.random().toString(36).slice(2, 11);
  const fresh: GameItem[] = TUMON_ROWS.flatMap(([itemId, deg, r, facing]) => {
    const bp = blueprint(itemId);
    if (!bp) return [];
    const a = deg * Math.PI / 180;
    const x = Math.round(Math.sin(a) * r * 10) / 10, z = Math.round(Math.cos(a) * r * 10) / 10;
    const rot = facing === 'sea' ? a : facing === 'in' ? a + Math.PI : facing * Math.PI / 180;
    return [{ ...bp, id: `tumon_${rand()}`, itemId, position: [x, 0, z], rotation: [0, rot, 0] } as GameItem];
  });
  // Keep everything on the inland/back half; the beachfront (z > 5) is redone.
  const keep = state.placedItems.filter(i => i.position[2] <= 5);
  return {
    ...state,
    placedItems: [...keep, ...fresh],
    floor: FloorType.SAND,
    waterTheme: WaterTheme.EMERALD,
    tents: state.tents.map(t => t.position[2] > 5 ? { ...t, position: [t.position[0], t.position[1], 0] } : t),
  };
}
