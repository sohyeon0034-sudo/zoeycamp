import { GameItem, GameState } from '../types';

/**
 * Island tourism, in the spirit of a theme-park tycoon:
 * - The prettier the island (decor level), the more tourists come by boat.
 * - Tourists pay to use rides (activity spots) and buy food at stalls. Coins are the park's money.
 * - Rides and food stalls cost coins and only appear on the island once you buy and place them.
 * - Food has to be eaten sitting at a table, so a stall without tables nearby sells nothing.
 */

export type RideKind = 'thrill' | 'water' | 'gentle' | 'relax';

export interface RideInfo {
  /** Coins to build / open it. */
  price: number;
  /** What a tourist pays per visit. */
  ticket: number;
  kind: RideKind;
  /** How much a visit cheers a tourist up. */
  fun: number;
  /** Seconds a tourist spends on it. */
  seconds: number;
}

const r = (price: number, ticket: number, kind: RideKind, fun: number, seconds: number): RideInfo => ({ price, ticket, kind, fun, seconds });

export const RIDES: Record<string, RideInfo> = {
  sea_slide: r(600, 8, 'thrill', 30, 6),
  ocean_swing: r(250, 4, 'thrill', 20, 6),
  surfboard_rack: r(300, 6, 'thrill', 26, 8),
  volleyball_court: r(300, 4, 'thrill', 18, 8),
  kayak_stand: r(350, 6, 'water', 22, 9),
  boat_pier: r(800, 10, 'water', 30, 22),
  snorkel_spot: r(300, 5, 'water', 22, 9),
  swim_buoys: r(200, 3, 'water', 15, 7),
  swim_ring_stand: r(150, 3, 'water', 14, 7),
  plankton_cove: r(900, 8, 'gentle', 30, 8),
  outdoor_cinema: r(700, 8, 'gentle', 28, 12),
  tide_pool: r(150, 2, 'gentle', 12, 6),
  treasure_sign: r(200, 3, 'gentle', 15, 7),
  kite_stand: r(150, 2, 'gentle', 12, 6),
  sea_easel: r(120, 3, 'gentle', 12, 8),
  craft_table: r(220, 5, 'gentle', 16, 9),
  fishing_spot: r(150, 3, 'gentle', 14, 8),
  photo_zone: r(150, 2, 'gentle', 12, 4),
  photo_zone_flower: r(150, 2, 'gentle', 12, 4),
  ukulele_stool: r(100, 2, 'gentle', 10, 6),
  nordic_sauna: r(450, 7, 'relax', 24, 9),
  japanese_onsen: r(700, 9, 'relax', 28, 10),
  blue_lagoon: r(700, 9, 'relax', 28, 10),
  onsen_hinoki: r(400, 6, 'relax', 22, 9),
  onsen_rock_pool: r(400, 6, 'relax', 22, 9),
  onsen_milky: r(400, 6, 'relax', 22, 9),
  onsen_yuzu: r(400, 6, 'relax', 22, 9),
  onsen_greentea: r(400, 6, 'relax', 22, 9),
  onsen_sakura: r(400, 6, 'relax', 22, 9),
  onsen_lavender: r(400, 6, 'relax', 22, 9),
  onsen_rose: r(400, 6, 'relax', 22, 9),
  onsen_foot: r(200, 3, 'relax', 14, 7),
  selfcare_bath: r(500, 7, 'relax', 24, 9),
  sand_bath: r(180, 4, 'relax', 16, 8),
  yoga_mat: r(100, 2, 'relax', 10, 7),
  star_blanket: r(150, 3, 'relax', 14, 7),
  palm_hammock: r(120, 2, 'relax', 12, 7),
  singing_bowl: r(120, 2, 'relax', 12, 6),
  bike_rental: r(350, 5, 'gentle', 22, 16),
};

/** How a guest's body sits while using something. */
export type UsePose = 'play' | 'sit' | 'lie' | 'ground' | 'stand' | 'bike' | 'inside';

export interface AmenityInfo {
  fee: number;
  kind: RideKind;
  fun: number;
  seconds: number;
  /** Energy a guest gets back (resting spots are where tired guests go, like park benches). */
  rest: number;
  pose: UsePose;
  /** Where guests sit/lie, in the item's local frame (one guest per spot), and the seat height. */
  spots: Array<[number, number]>;
  y: number;
}

const a = (fee: number, pose: UsePose, rest: number, spot: [number, number] | Array<[number, number]> = [0, 0], y = 0, kind: RideKind = 'relax', fun = 8, seconds = 10): AmenityInfo =>
  ({ fee, kind, fun, seconds, rest, pose, spots: Array.isArray(spot[0]) ? spot as Array<[number, number]> : [spot as [number, number]], y });

/**
 * Everyday spots that are free for you to place but cost guests a small fee each time they use them:
 * renting a parasol or sunbed, a bench to sit on, a shower…
 */
export const AMENITIES: Record<string, AmenityInfo> = {
  striped_parasol: a(3, 'ground', 18, [0.35, 0.35]),
  bali_parasol: a(3, 'ground', 18, [0.35, 0.35]),
  sunbed: a(4, 'lie', 25, [0, 0.15], 0.28),
  sunbed_teak: a(4, 'lie', 25, [0, 0.1], 0.3),
  sunbed_stripe: a(3, 'lie', 20, [0, 0], 0.25),
  sunbed_rattan: a(5, 'lie', 28, [0, 0.1], 0.32),
  sunbed_double: a(4, 'lie', 25, [[-0.42, 0.1], [0.42, 0.1]], 0.3),
  sunbed_canopy: a(6, 'lie', 32, [0, 0.1], 0.35, 'relax', 10, 12),
  nomad_desk: a(6, 'sit', 0, [0, -0.55], 0.45, 'gentle', 12, 15),
  bali_daybed: a(5, 'lie', 30, [0, 0], 0.45, 'relax', 10, 12),
  coastal_bench: a(1, 'sit', 12, [0, 0], 0.45, 'relax', 4, 8),
  camping_chair: a(1, 'sit', 12, [0, 0], 0.4, 'relax', 4, 8),
  rain_shelter: a(2, 'sit', 14, [0, 0], 0.4, 'relax', 5, 9),
  picnic_mat: a(2, 'ground', 14, [0, 0]),
  orange_mat: a(2, 'ground', 14, [0, 0]),
  outrigger_canoe: a(3, 'sit', 6, [0, 0], 0.3, 'water', 10, 8),
  beach_shower: a(2, 'stand', 6, [0, 0.3], 0, 'water', 6, 5),
  pond: a(2, 'stand', 4, [0, -1.0], 0, 'gentle', 8, 6),
  sandcastle: a(1, 'stand', 0, [0, -0.8], 0, 'gentle', 8, 7),
  lifeguard_tower: a(1, 'stand', 0, [0, -1.2], 0, 'gentle', 5, 5),
};

/** Small tents guests rent to stay in for a while (they go inside and come out rested). */
export interface LodgeInfo { price: number; fee: number; beds: number }
export const LODGES: Record<string, LodgeInfo> = {
  tent_dome: { price: 200, fee: 8, beds: 2 },
  tent_aframe: { price: 220, fee: 8, beds: 2 },
  tent_teepee: { price: 300, fee: 10, beds: 2 },
  tent_safari: { price: 400, fee: 12, beds: 2 },
  tent_bell: { price: 500, fee: 15, beds: 2 },
  tent_bubble: { price: 650, fee: 20, beds: 2 },
};

export interface StallInfo { price: number; menu: Array<{ name: string; icon: string; cost: number; drink?: boolean; souvenir?: boolean }> }

/** Food & drink stalls. Food must be eaten at a table seat; drinks can be sipped while walking. */
export const STALLS: Record<string, StallInfo> = {
  snack_bar: { price: 300, menu: [
    { name: '참치 김밥', icon: '🍙', cost: 4 }, { name: '핫도그', icon: '🌭', cost: 5 }, { name: '떡볶이', icon: '🍢', cost: 5 },
    { name: '망고 빙수', icon: '🍧', cost: 6 }, { name: '레모네이드', icon: '🍋', cost: 3, drink: true }, { name: '아이스 커피', icon: '🧋', cost: 3, drink: true },
  ] },
  coconut_stand: { price: 250, menu: [{ name: '코코넛 주스', icon: '🥥', cost: 4, drink: true }, { name: '코코넛 아이스크림', icon: '🍨', cost: 5 }] },
  mango_juice: { price: 300, menu: [{ name: '망고 주스', icon: '🥭', cost: 5, drink: true }, { name: '망고 스무디', icon: '🍹', cost: 6, drink: true }, { name: '수박 주스', icon: '🍉', cost: 4, drink: true }, { name: '망고 스티키라이스', icon: '🍚', cost: 7 }] },
  bingsu_shop: { price: 350, menu: [{ name: '망고 빙수', icon: '🍧', cost: 8 }, { name: '팥빙수', icon: '🍧', cost: 7 }, { name: '딸기 빙수', icon: '🍓', cost: 8 }] },
  chicken_skewer: { price: 300, menu: [{ name: '닭꼬치', icon: '🍢', cost: 4 }, { name: '매운 닭꼬치', icon: '🌶️', cost: 5 }, { name: '사테', icon: '🍡', cost: 5 }] },
  burger_shop: { price: 450, menu: [{ name: '치즈버거', icon: '🍔', cost: 7 }, { name: '감자튀김', icon: '🍟', cost: 3 }, { name: '콜라', icon: '🥤', cost: 2, drink: true }] },
  padthai_shop: { price: 450, menu: [{ name: '팟타이', icon: '🍜', cost: 7 }, { name: '똠얌꿍', icon: '🍲', cost: 8 }, { name: '타이 밀크티', icon: '🧋', cost: 3, drink: true }] },
  bungeoppang_cart: { price: 250, menu: [{ name: '붕어빵', icon: '🐟', cost: 3 }, { name: '슈크림 붕어빵', icon: '🍮', cost: 4 }] },
  cocktail_bar: { price: 450, menu: [{ name: '선셋 칵테일', icon: '🍹', cost: 7, drink: true }, { name: '코코넛 주스', icon: '🥥', cost: 4, drink: true }] },
  souvenir_shop: { price: 400, menu: [
    { name: '조개 키링', icon: '🐚', cost: 5, souvenir: true }, { name: '섬 엽서', icon: '💌', cost: 3, souvenir: true },
    { name: '섬 티셔츠', icon: '👕', cost: 8, souvenir: true }, { name: '밀짚모자', icon: '👒', cost: 7, souvenir: true }, { name: '스노우볼', icon: '🔮', cost: 9, souvenir: true },
  ] },
};

/** What a guest pays to use something once (rides and everyday amenities), or null if it's free to look at. */
export const usageFee = (itemId: string): number | null => RIDES[itemId]?.ticket ?? AMENITIES[itemId]?.fee ?? LODGES[itemId]?.fee ?? null;

/** Things you pay for: rides and stalls. Everything else (trees, lights, tables…) stays free to place. */
export const paidPrice = (itemId: string): number | null => RIDES[itemId]?.price ?? STALLS[itemId]?.price ?? LODGES[itemId]?.price ?? null;
export const isPaidAttraction = (itemId: string) => paidPrice(itemId) !== null;
/** A ride/stall counts as bought once placed from the catalog with coins; unbought ones are removed on load. */
export const isOpen = (item: GameItem) => !isPaidAttraction(item.itemId) || item.itemState?.opened === true;

/**
 * Rides and food stalls only exist once the player buys and places them. Ones that came with a layout
 * (never bought) are taken off the island; the first time, they're backed up in case they're wanted back.
 */
export const stripUnboughtAttractions = (state: GameState): GameState => {
  const unbought = state.placedItems.filter(i => !isOpen(i));
  if (!unbought.length) return state;
  try { if (!localStorage.getItem('zoey-before-tourism-v1')) localStorage.setItem('zoey-before-tourism-v1', JSON.stringify(unbought)); } catch { /* backup is best effort */ }
  return { ...state, placedItems: state.placedItems.filter(i => isOpen(i)) };
};

/**
 * The island becomes a tourist business: start decorating from an empty island (tents stay) with fresh coins,
 * once per save. Large tents are gone (only small/medium now).
 */
export const startTourismFresh = (state: GameState): GameState => {
  let next = state.tents.some(t => t.size === 'LARGE') ? { ...state, tents: state.tents.map(t => t.size === 'LARGE' ? { ...t, size: 'MEDIUM' as const } : t) } : state;
  // One-time manager grant: 10,000 coins to build with.
  if (!next.storyEvents?.managerGrant10k) next = { ...next, coins: (next.storyEvents?.tourismFreshV1 ? getCoins(next) : STARTING_COINS) + 10000, storyEvents: { ...next.storyEvents, managerGrant10k: true } };
  if (next.storyEvents?.tourismFreshV1) return next;
  try { if (next.placedItems.length && !localStorage.getItem('zoey-before-tourism-fresh')) localStorage.setItem('zoey-before-tourism-fresh', JSON.stringify(next.placedItems)); } catch { /* backup is best effort */ }
  next = { ...next, placedItems: [], revenue: {}, storyEvents: { ...next.storyEvents, tourismFreshV1: true } };
  return next;
};

export const STARTING_COINS = 500;
export const getCoins = (game: GameState) => game.coins ?? STARTING_COINS;
export const REFUND_RATE = 0.5;

/** Seats where tourists can sit down to eat: local [x, y(seat height), z, facing yaw, floor-sitting?]. */
export type TableSeat = [number, number, number, number, number?];
const PI = Math.PI;
const around = (r: number, y: number, n = 4): TableSeat[] => Array.from({ length: n }, (_, i) => { const t = (i / n) * PI * 2; return [Math.sin(t) * -r, y, Math.cos(t) * -r, t] as TableSeat; });
const rows = (xs: number[], z: number, y: number): TableSeat[] => xs.flatMap(x => [[x, y, -z, 0], [x, y, z, PI]] as TableSeat[]);
export const TABLE_SEATS: Record<string, TableSeat[]> = {
  dining_table: around(0.72, 0.42),
  picnic_table_small: [[-0.45, 0.34, -0.8, 0], [0.45, 0.34, -0.8, 0], [-0.45, 0.34, 0.8, PI], [0.45, 0.34, 0.8, PI]],
  table_bistro: [[0, 0.45, -0.5, 0], [0, 0.45, 0.5, PI]],
  table_long_picnic: rows([-0.7, 0, 0.7], 0.6, 0.42),
  table_bamboo: around(0.7, 0.4),
  table_low_korean: [[0, 0.3, -0.55, 0, 1], [0.55, 0.3, 0, -PI / 2, 1], [0, 0.3, 0.55, PI, 1], [-0.55, 0.3, 0, PI / 2, 1]],
  table_bar_high: [[-0.6, 0.72, -0.45, 0], [0, 0.72, -0.45, 0], [0.6, 0.72, -0.45, 0]],
  table_spool: around(0.75, 0.38),
  table_thatch: around(0.75, 0.42),
  table_family: rows([-0.9, -0.3, 0.3, 0.9], 0.65, 0.42),
  table_heart: [[-0.5, 0.45, 0, PI / 2], [0.5, 0.45, 0, -PI / 2]],
};

// ----------------------------------------------------------------- island decor level

export const ISLAND_LEVELS = [
  { at: 0, name: '아무도 모르는 섬' },
  { at: 15, name: '작은 쉼터' },
  { at: 35, name: '입소문 난 캠핑장' },
  { at: 60, name: '주말 여행지' },
  { at: 90, name: '인기 휴양지' },
  { at: 130, name: 'SNS 핫플 섬' },
  { at: 180, name: '꿈의 리조트' },
  { at: 240, name: '전설의 낙원' },
];

const NOT_SCENERY = new Set(['mailbox']);

/** Decor score: variety counts most, repeats count a little (up to 3 of a kind), open attractions count big. */
export function islandScore(items: GameItem[]): number {
  const counts: Record<string, number> = {};
  let score = 0;
  for (const it of items) {
    if (NOT_SCENERY.has(it.itemId)) continue;
    if (isPaidAttraction(it.itemId)) { if (isOpen(it)) score += STALLS[it.itemId] ? 4 : 6; continue; }
    counts[it.itemId] = (counts[it.itemId] ?? 0) + 1;
  }
  for (const n of Object.values(counts)) score += 2 + Math.min(3, n);
  return score;
}

export function islandLevel(items: GameItem[]) {
  const score = islandScore(items);
  let i = 0;
  while (i + 1 < ISLAND_LEVELS.length && score >= ISLAND_LEVELS[i + 1].at) i++;
  const next = ISLAND_LEVELS[i + 1];
  return {
    level: i + 1,
    name: ISLAND_LEVELS[i].name,
    score,
    next: next?.at ?? null,
    progress: next ? (score - ISLAND_LEVELS[i].at) / (next.at - ISLAND_LEVELS[i].at) : 1,
  };
}

/** How many tourists can be on the island at once. */
export const maxTourists = (level: number) => Math.min(16, 1 + level * 2);
/** Island entrance fee each tourist pays when stepping off the boat. */
export const entranceFee = (level: number) => 1 + Math.floor(level / 2);

// ----------------------------------------------------------------- live tourism stats (read by the HUD)

export interface TourismLive {
  guests: number;
  earnedToday: number;
  /** Average guest happiness, 0–100. */
  satisfaction: number;
  /** Recent guest thoughts, newest first: like the park's "guest thoughts" list. */
  thoughts: Array<{ icon: string; text: string; at: number }>;
}

let live: TourismLive = { guests: 0, earnedToday: 0, satisfaction: 70, thoughts: [] };
const listeners = new Set<() => void>();
export const tourismLive = {
  get: () => live,
  subscribe: (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; },
  set: (patch: Partial<TourismLive>) => { live = { ...live, ...patch }; listeners.forEach(fn => fn()); },
  think: (icon: string, text: string) => {
    // Collapse repeats so the list shows what many guests feel.
    const thoughts = [{ icon, text, at: Date.now() }, ...live.thoughts.filter(t => t.text !== text)].slice(0, 8);
    tourismLive.set({ thoughts });
  },
};
