import type { GameState } from '../types';

/**
 * Table cooking ("테이블 요리"): sit at a picnic table with a cooker in the middle and keep adding,
 * cooking, eating and dipping — a small food-tycoon loop.
 *
 * Time model (all derived from timestamps so it survives re-renders and reloads):
 * - Items that need flipping (meat on the grill / lid): the first side cooks for cook/2 seconds, then
 *   the item asks to be flipped. If it isn't flipped within `grace` it burns. After flipping, the other
 *   side cooks for cook/2 and the item is ready; left `grace` longer it burns.
 * - Everything else is ready after `cook` seconds and burns `grace` seconds later. In the hot pot nothing
 *   burns, it just gets soft (still edible, fewer points).
 */

export type CookerId = 'hotpot' | 'grill' | 'lid' | 'kimbap';
export type IngredientShape = 'ramyeon' | 'skewer' | 'konjac' | 'radish' | 'egg' | 'fishball' | 'yubu' | 'lotus' | 'potato' | 'slab' | 'belly' | 'shrimp' | 'shiitake' | 'enoki' | 'cabbage' | 'corn' | 'onion' | 'scallion' | 'kimchi' | 'garlic' | 'tofu' | 'dumpling' | 'sausage' | 'ricecake' | 'udon' | 'fishcake' | 'pepper' | 'tongue' | 'cube' | 'pumpkin' | 'eringi' | 'rawegg' | 'pa' | 'cheeseslice' | 'eggswirl' | 'tteokguk' | 'soup' | 'bokchoy';

export interface Cooker { id: CookerId; name: string; dish: string; icon: string; slots: number; broth?: string; description: string }
export const COOKERS: Cooker[] = [
  { id: 'hotpot', name: '전골냄비', dish: '샤브샤브', icon: '🍲', slots: 8, broth: '#f3d9a4', description: '맑은 육수에 고기와 채소를 살랑살랑 데쳐 먹어요. 타지 않아요.' },
  { id: 'grill', name: '작은 불판', dish: '야키니꾸', icon: '🔥', slots: 6, description: '고기는 한 번 뒤집어야 익어요. 너무 오래 두면 타요!' },
  { id: 'kimbap', name: '김발', dish: '김밥', icon: '🍙', slots: 0, description: '김 위에 밥을 펴고 좋아하는 속재료를 올려 돌돌 말아요. 썰어서 한 조각씩!' },
  { id: 'lid', name: '솥뚜껑', dish: '삼겹살', icon: '🥓', slots: 8, description: '솥뚜껑에 삼겹살·김치·마늘을 노릇하게. 고기는 뒤집기!' },
];

/** 훠궈 broths. Each makes certain ingredients taste even better (×1.3). */
export interface Broth { id: string; name: string; icon: string; color: string; description: string; pairs: string[]; /** If set, only these ingredients are offered. */ menu?: string[] }
export const HUOGUO_BROTHS: Broth[] = [
  { id: 'hong', name: '홍탕', icon: '🌶️', color: '#c8321f', description: '고추기름이 둥둥, 얼얼하고 매콤한 마라 육수', pairs: ['shabu', 'brisket', 'lamb', 'lotus', 'potato', 'fishcake', 'udon'] },
  { id: 'bai', name: '백탕', icon: '🥛', color: '#f4ecd8', description: '대추·구기자를 넣은 뽀얗고 순한 사골 육수', pairs: ['shrimp', 'tofu', 'cabbage', 'enoki', 'dumpling', 'shiitake'] },
  { id: 'tomato', name: '토마토탕', icon: '🍅', color: '#ee5a36', description: '새콤달콤 토마토를 푹 끓인 진한 육수', pairs: ['brisket', 'lamb', 'tofu', 'corn', 'ricecake', 'udon', 'potato'] },
];
/** 어묵탕: light anchovy-kelp broth with skewered fishcakes, konjac knots, radish and eggs. */
export const EOMUK_BROTH: Broth = { id: 'eomuk', name: '어묵탕', icon: '🍢', color: '#f0d9a0', description: '멸치·다시마로 우린 시원한 국물에 어묵꼬치를 푹', pairs: ['skewer', 'fishball', 'radish', 'egg', 'yubu', 'konjac'],
  menu: ['skewer', 'fishball', 'fishcake', 'konjac', 'radish', 'egg', 'yubu', 'ricecake', 'dumpling', 'tofu', 'scallion', 'udon'] };
/** 라면: a gold nickel pot of spicy broth — drop in the noodle block, egg, scallion, dumplings. */
export const RAMEN_BROTH: Broth = { id: 'ramen', name: '라면', icon: '🍜', color: '#e2552f', description: '양은냄비에 보글보글 끓이는 라면', pairs: ['ramyeon', 'raw_egg', 'pa', 'kimchi'],
  menu: ['ramyeon', 'ramen_soup', 'tteokguk', 'dumpling', 'fishcake', 'kimchi', 'pa', 'beaten_egg', 'raw_egg', 'cheese_slice'] };
export const findBroth = (id?: string) => [...HUOGUO_BROTHS, EOMUK_BROTH, RAMEN_BROTH].find(b => b.id === id);

export interface Ingredient {
  id: string; name: string; icon: string; shape: IngredientShape;
  /** Raw and cooked colours (burnt is always dark brown). */
  raw: string; done: string;
  cook: number; grace: number; flip?: boolean; cost: number; taste: number;
  /** Which cookers it makes sense in. */
  on: CookerId[];
  meat?: boolean;
  /** Meat slab look: size (w × d × h) and how much fine marbling (0–1). */
  cut?: { w: number; d: number; h: number; marble: number };
}

export const TABLE_INGREDIENTS: Ingredient[] = [
  { id: 'belly', name: '삼겹살', icon: '🥓', shape: 'belly', raw: '#e8807a', done: '#c4834a', cook: 10, grace: 7, flip: true, cost: 1, taste: 12, on: ['lid'], meat: true },
  { id: 'moksal', name: '목살', icon: '🥩', shape: 'slab', raw: '#e88d8a', done: '#b9774f', cook: 9, grace: 7, flip: true, cost: 1, taste: 12, on: ['lid'], meat: true, cut: { w: 0.11, d: 0.08, h: 0.022, marble: 0.35 } },
  { id: 'beef', name: '꽃등심', icon: '🥩', shape: 'slab', raw: '#c9414c', done: '#7c4630', cook: 7, grace: 6, flip: true, cost: 2, taste: 15, on: ['grill'], meat: true, cut: { w: 0.115, d: 0.08, h: 0.02, marble: 0.85 } },
  { id: 'kalbi', name: '갈비살', icon: '🥩', shape: 'slab', raw: '#b8363f', done: '#6e3a26', cook: 7, grace: 6, flip: true, cost: 2, taste: 15, on: ['grill'], meat: true, cut: { w: 0.14, d: 0.05, h: 0.018, marble: 0.6 } },
  { id: 'harami', name: '안창살', icon: '🥩', shape: 'slab', raw: '#a32b34', done: '#5e3021', cook: 6, grace: 6, flip: true, cost: 2, taste: 14, on: ['grill'], meat: true, cut: { w: 0.13, d: 0.06, h: 0.024, marble: 0.15 } },
  { id: 'tongue', name: '우설', icon: '👅', shape: 'tongue', raw: '#e7a3a3', done: '#b88a70', cook: 5, grace: 6, flip: true, cost: 2, taste: 13, on: ['grill'], meat: true },
  { id: 'dice', name: '주사위 스테이크', icon: '🎲', shape: 'cube', raw: '#c23c46', done: '#6b3b28', cook: 8, grace: 6, flip: true, cost: 2, taste: 14, on: ['grill'], meat: true },
  { id: 'brisket', name: '차돌박이', icon: '🥩', shape: 'slab', raw: '#e8828b', done: '#b98a72', cook: 4, grace: 12, cost: 2, taste: 12, on: ['hotpot', 'grill'], meat: true, cut: { w: 0.12, d: 0.08, h: 0.008, marble: 1 } },
  { id: 'shabu', name: '샤브 소고기', icon: '🥩', shape: 'slab', raw: '#d65a63', done: '#a77a66', cook: 3, grace: 14, cost: 2, taste: 12, on: ['hotpot'], meat: true, cut: { w: 0.13, d: 0.09, h: 0.006, marble: 0.45 } },
  { id: 'shrimp', name: '새우', icon: '🦐', shape: 'shrimp', raw: '#b9c4c8', done: '#ff8a5c', cook: 6, grace: 8, cost: 1, taste: 10, on: ['hotpot'], meat: true },
  { id: 'sausage', name: '소시지', icon: '🌭', shape: 'sausage', raw: '#e5867a', done: '#b8553f', cook: 6, grace: 8, cost: 1, taste: 9, on: ['lid'], meat: true },
  { id: 'dumpling', name: '만두', icon: '🥟', shape: 'dumpling', raw: '#f6ead2', done: '#f2d49a', cook: 8, grace: 14, cost: 1, taste: 9, on: ['hotpot', 'lid'] },
  { id: 'shiitake', name: '표고버섯', icon: '🍄', shape: 'shiitake', raw: '#8a5a3c', done: '#6e4329', cook: 5, grace: 10, cost: 0, taste: 6, on: ['hotpot', 'grill'] },
  { id: 'eringi', name: '새송이버섯', icon: '🍄', shape: 'eringi', raw: '#f6ecd8', done: '#dcb47a', cook: 5, grace: 10, cost: 0, taste: 6, on: ['grill', 'lid'] },
  { id: 'pumpkin', name: '단호박', icon: '🎃', shape: 'pumpkin', raw: '#ffb24a', done: '#f09a2e', cook: 7, grace: 10, cost: 0, taste: 6, on: ['grill'] },
  { id: 'enoki', name: '팽이버섯', icon: '🍄', shape: 'enoki', raw: '#fbf4e2', done: '#f1dfb8', cook: 3, grace: 10, cost: 0, taste: 5, on: ['hotpot'] },
  { id: 'cabbage', name: '알배추', icon: '🥬', shape: 'cabbage', raw: '#8fd45e', done: '#b9d97a', cook: 4, grace: 14, cost: 0, taste: 5, on: ['hotpot'] },
  { id: 'bokchoy', name: '청경채', icon: '🥬', shape: 'bokchoy', raw: '#3d9a3f', done: '#2f8838', cook: 3, grace: 14, cost: 0, taste: 5, on: ['hotpot'] },
  { id: 'corn', name: '옥수수', icon: '🌽', shape: 'corn', raw: '#ffe066', done: '#ffc93c', cook: 6, grace: 10, cost: 0, taste: 6, on: ['hotpot', 'grill'] },
  { id: 'onion', name: '양파', icon: '🧅', shape: 'onion', raw: '#f3eef6', done: '#e6c48f', cook: 5, grace: 8, cost: 0, taste: 4, on: ['grill'] },
  { id: 'scallion', name: '대파', icon: '🧄', shape: 'scallion', raw: '#c9ef9a', done: '#a8cf6a', cook: 3, grace: 10, cost: 0, taste: 4, on: ['hotpot', 'grill'] },
  { id: 'pepper', name: '꽈리고추', icon: '🫑', shape: 'pepper', raw: '#7fcf5a', done: '#5aa63c', cook: 3, grace: 8, cost: 0, taste: 4, on: ['lid', 'hotpot'] },
  { id: 'kimchi', name: '김치', icon: '🌶️', shape: 'kimchi', raw: '#ff7a5a', done: '#e2552f', cook: 5, grace: 10, cost: 0, taste: 6, on: ['lid'] },
  { id: 'garlic', name: '통마늘', icon: '🧄', shape: 'garlic', raw: '#fbf3e4', done: '#e8b86a', cook: 5, grace: 8, cost: 0, taste: 4, on: ['lid'] },
  { id: 'tofu', name: '두부', icon: '⬜', shape: 'tofu', raw: '#fffaf0', done: '#fff0cf', cook: 4, grace: 16, cost: 0, taste: 5, on: ['hotpot'] },
  { id: 'fishcake', name: '어묵', icon: '🍥', shape: 'fishcake', raw: '#f7d9a8', done: '#efc684', cook: 4, grace: 16, cost: 0, taste: 5, on: ['hotpot'] },
  { id: 'ricecake', name: '떡', icon: '🍡', shape: 'ricecake', raw: '#fffaf2', done: '#f5e6c8', cook: 5, grace: 14, cost: 0, taste: 5, on: ['hotpot', 'lid'] },
  { id: 'lamb', name: '양고기', icon: '🐑', shape: 'slab', raw: '#e7868c', done: '#b98e7a', cook: 4, grace: 12, cost: 2, taste: 13, on: ['hotpot'], meat: true, cut: { w: 0.12, d: 0.085, h: 0.007, marble: 0.55 } },
  { id: 'lotus', name: '연근', icon: '🪷', shape: 'lotus', raw: '#f8f1e4', done: '#efe0c0', cook: 5, grace: 14, cost: 0, taste: 5, on: ['hotpot'] },
  { id: 'potato', name: '감자', icon: '🥔', shape: 'potato', raw: '#fbe6a8', done: '#f3d27e', cook: 6, grace: 14, cost: 0, taste: 5, on: ['hotpot', 'lid'] },
  { id: 'skewer', name: '꼬치어묵', icon: '🍢', shape: 'skewer', raw: '#f4cf8e', done: '#e5b26a', cook: 4, grace: 20, cost: 1, taste: 8, on: ['hotpot'] },
  { id: 'fishball', name: '동글 어묵볼', icon: '🟠', shape: 'fishball', raw: '#f4c98a', done: '#e2a85e', cook: 4, grace: 18, cost: 0, taste: 6, on: ['hotpot'] },
  { id: 'konjac', name: '곤약', icon: '🪢', shape: 'konjac', raw: '#b4aea4', done: '#9c958a', cook: 3, grace: 24, cost: 0, taste: 4, on: ['hotpot'] },
  { id: 'radish', name: '무', icon: '⚪', shape: 'radish', raw: '#f7f6ef', done: '#e9cf94', cook: 8, grace: 20, cost: 0, taste: 6, on: ['hotpot'] },
  { id: 'egg', name: '삶은 달걀', icon: '🥚', shape: 'egg', raw: '#fffbf2', done: '#e9c58e', cook: 5, grace: 20, cost: 1, taste: 7, on: ['hotpot'] },
  { id: 'yubu', name: '유부주머니', icon: '👝', shape: 'yubu', raw: '#f3c46e', done: '#d99a46', cook: 6, grace: 18, cost: 1, taste: 9, on: ['hotpot'] },
  { id: 'ramen_soup', name: '스프', icon: '🌶️', shape: 'soup', raw: '#e2552f', done: '#e2552f', cook: 1, grace: 99, cost: 0, taste: 6, on: [] },
  { id: 'beaten_egg', name: '계란 풀기', icon: '🍳', shape: 'eggswirl', raw: '#ffe27a', done: '#ffd03a', cook: 3, grace: 30, cost: 1, taste: 6, on: [] },
  { id: 'tteokguk', name: '떡국 떡', icon: '⚪', shape: 'tteokguk', raw: '#fbf8f0', done: '#fffdf8', cook: 4, grace: 20, cost: 0, taste: 5, on: [] },
  { id: 'raw_egg', name: '날계란', icon: '🥚', shape: 'rawegg', raw: '#e4ecd9', done: '#ffffff', cook: 6, grace: 20, cost: 1, taste: 8, on: ['hotpot'] },
  { id: 'pa', name: '송송 썬 파', icon: '🌿', shape: 'pa', raw: '#9fdc6a', done: '#7cbf4a', cook: 2, grace: 14, cost: 0, taste: 4, on: ['hotpot'] },
  { id: 'cheese_slice', name: '슬라이스 치즈', icon: '🧀', shape: 'cheeseslice', raw: '#ffd23f', done: '#ffbf1f', cook: 2, grace: 14, cost: 1, taste: 7, on: ['hotpot'] },
  { id: 'ramyeon', name: '라면사리', icon: '🍜', shape: 'ramyeon', raw: '#f4d27a', done: '#f7df9c', cook: 5, grace: 14, cost: 1, taste: 9, on: ['hotpot'] },
  { id: 'udon', name: '우동사리', icon: '🍜', shape: 'udon', raw: '#fff6dc', done: '#f6e3b0', cook: 6, grace: 16, cost: 1, taste: 8, on: ['hotpot'] },
];
export const findIngredient = (id: string) => TABLE_INGREDIENTS.find(i => i.id === id);

/** Dipping-sauce bases; mixing 2–3 of them makes a named sauce. */
export const SAUCE_BASES = [
  { id: 'peanut', name: '땅콩소스', icon: '🥜', color: '#c98f4e' },
  { id: 'chili', name: '칠리소스', icon: '🌶️', color: '#e8452c' },
  { id: 'chili_oil', name: '고추기름', icon: '🔥', color: '#b8241a' },
  { id: 'soy', name: '간장', icon: '🫙', color: '#5a3320' },
  { id: 'sesame', name: '참기름', icon: '🌻', color: '#d9a441' },
  { id: 'salt', name: '소금', icon: '🧂', color: '#f4f1ea' },
  { id: 'ssamjang', name: '쌈장', icon: '🟤', color: '#8a5a2b' },
  { id: 'gochujang', name: '고추장', icon: '🌶️', color: '#c8321f' },
  { id: 'garlic', name: '다진마늘', icon: '🧄', color: '#f3e6c2' },
  { id: 'wasabi', name: '와사비', icon: '🟢', color: '#a7d36a' },
  { id: 'lemon', name: '레몬즙', icon: '🍋', color: '#ffe066' },
  { id: 'sugar', name: '설탕', icon: '🍬', color: '#ffffff' },
  { id: 'sesame_seed', name: '깨', icon: '⚪', color: '#efe0b8' },
];

export interface SauceRecipe { id: string; name: string; icon: string; parts: string[]; color: string; pairs: string[] }
export const SAUCE_RECIPES: SauceRecipe[] = [
  { id: 'gireumjang', name: '기름장', icon: '🌻', parts: ['sesame', 'salt'], color: '#d9a441', pairs: ['belly', 'moksal', 'beef', 'brisket', 'harami'] },
  { id: 'ssam', name: '마늘 쌈장', icon: '🟤', parts: ['ssamjang', 'garlic'], color: '#8a5a2b', pairs: ['belly', 'moksal', 'pepper', 'garlic'] },
  { id: 'ponzu', name: '폰즈', icon: '🍋', parts: ['soy', 'lemon'], color: '#9a6a2a', pairs: ['brisket', 'cabbage', 'tofu', 'enoki', 'shiitake'] },
  { id: 'wasabi_soy', name: '와사비 간장', icon: '🟢', parts: ['soy', 'wasabi'], color: '#6a5a2a', pairs: ['beef', 'dice', 'brisket', 'shrimp'] },
  { id: 'tare', name: '야키니꾸 타레', icon: '🍯', parts: ['soy', 'sugar', 'garlic'], color: '#6b3a1e', pairs: ['kalbi', 'harami', 'beef', 'pumpkin', 'eringi', 'corn'] },
  { id: 'negi_shio', name: '파소금 레몬', icon: '🍋', parts: ['salt', 'lemon'], color: '#eef2d8', pairs: ['tongue', 'kalbi', 'dice', 'onion'] },
  { id: 'chojang', name: '매콤 초장', icon: '🌶️', parts: ['gochujang', 'lemon', 'sugar'], color: '#e0442f', pairs: ['shrimp', 'fishcake', 'dumpling', 'ricecake'] },
  { id: 'peanut_dip', name: '땅콩 소스', icon: '🥜', parts: ['peanut'], color: '#c98f4e', pairs: ['shabu', 'brisket', 'lamb', 'cabbage', 'bokchoy', 'tofu', 'enoki', 'shiitake', 'udon'] },
  { id: 'mala_dip', name: '마라 고추기름 소스', icon: '🔥', parts: ['chili_oil', 'garlic', 'soy'], color: '#b8241a', pairs: ['shabu', 'lamb', 'fishball', 'lotus', 'potato', 'konjac', 'dumpling'] },
  { id: 'peanut_chili', name: '매콤 땅콩 소스', icon: '🥜', parts: ['peanut', 'chili_oil'], color: '#b8602e', pairs: ['shabu', 'brisket', 'lamb', 'cabbage', 'bokchoy', 'tofu', 'udon', 'fishball'] },
  { id: 'sweet_chili', name: '스위트 칠리', icon: '🌶️', parts: ['chili', 'lemon'], color: '#e8452c', pairs: ['shrimp', 'fishball', 'dumpling', 'fishcake', 'corn'] },
  { id: 'sesame_soy', name: '고소 깨간장', icon: '⚪', parts: ['soy', 'sesame', 'sesame_seed'], color: '#7a4b22', pairs: ['dumpling', 'udon', 'tofu', 'fishcake'] },
];

/** Name and colour for any 1–3 base mix: a known recipe if the parts match, else "my own sauce". */
export function mixSauce(parts: string[]): { id: string; name: string; icon: string; color: string; pairs: string[] } {
  const key = [...parts].sort().join('+');
  const hit = SAUCE_RECIPES.find(r => [...r.parts].sort().join('+') === key);
  if (hit) return hit;
  const first = SAUCE_BASES.find(b => b.id === parts[0]);
  return { id: `custom:${key}`, name: '나만의 소스', icon: '🥣', color: first?.color ?? '#c9a879', pairs: [] };
}

export interface TablePiece { uid: number; ing: string; slot: number; addedAt: number; flippedAt?: number }
export interface TableCookSession {
  tableId: string; cooker: CookerId; pieces: TablePiece[]; nextUid: number;
  sauceParts: string[]; sauce?: string; broth?: string; /** 라면: when the soup packet went in (water until then) */ soupAt?: number; /** Drink set beside you (icebox drink id) */ drink?: string; /** 라면: pot finished and empty until you start another */ emptied?: boolean; kimbap?: KimbapState; score: number; eaten: number; combo: number; startedAt: number;
}

export type PieceState = 'raw' | 'flip' | 'cooking' | 'ready' | 'soft' | 'burnt';

/** Where a piece is in its life, and 0..1 progress toward ready (for rings and colour). */
export function pieceState(p: TablePiece, cooker: CookerId, now: number): { state: PieceState; progress: number; flipped: boolean } {
  const ing = findIngredient(p.ing);
  if (!ing) return { state: 'burnt', progress: 1, flipped: false };
  const t = (now - p.addedAt) / 1000;
  const half = ing.cook / 2;
  // A forgiving window before things burn.
  const grace = ing.grace * 1.5;
  const needsFlip = !!ing.flip && cooker !== 'hotpot';
  if (needsFlip && !p.flippedAt) {
    if (t < half) return { state: 'raw', progress: (t / ing.cook), flipped: false };
    if (t < half + grace) return { state: 'flip', progress: 0.5, flipped: false };
    return { state: 'burnt', progress: 1, flipped: false };
  }
  if (needsFlip && p.flippedAt) {
    const t2 = (now - p.flippedAt) / 1000;
    if (t2 < half) return { state: 'cooking', progress: 0.5 + t2 / ing.cook, flipped: true };
    if (t2 < half + grace) return { state: 'ready', progress: 1, flipped: true };
    return { state: 'burnt', progress: 1, flipped: true };
  }
  if (t < ing.cook) return { state: t < ing.cook * 0.35 ? 'raw' : 'cooking', progress: t / ing.cook, flipped: false };
  if (t < ing.cook + grace) return { state: 'ready', progress: 1, flipped: false };
  return { state: cooker === 'hotpot' ? 'soft' : 'burnt', progress: 1, flipped: false };
}

export const sessionOf = (g: GameState): TableCookSession | null => g.tableCook ?? null;

// ------------------------------------------------------------------ kimbap

export interface KimbapFilling { id: string; name: string; icon: string; color: string; cost: number; /** cross-section look */ cut: 'strip' | 'dot' | 'leaf' | 'mayo' }
export const KIMBAP_FILLINGS: KimbapFilling[] = [
  { id: 'pickle', name: '단무지', icon: '🟨', color: '#f6c62a', cost: 0, cut: 'strip' },
  { id: 'egg', name: '계란지단', icon: '🍳', color: '#ffe48a', cost: 0, cut: 'strip' },
  { id: 'spinach', name: '시금치', icon: '🥬', color: '#3c9a3e', cost: 0, cut: 'leaf' },
  { id: 'carrot', name: '당근', icon: '🥕', color: '#ff8a3d', cost: 0, cut: 'dot' },
  { id: 'burdock', name: '우엉', icon: '🪵', color: '#7a5233', cost: 0, cut: 'dot' },
  { id: 'kimchi', name: '김치', icon: '🌶️', color: '#e2552f', cost: 0, cut: 'leaf' },
  { id: 'mukeunji', name: '묵은지', icon: '🥬', color: '#c4702c', cost: 0, cut: 'leaf' },
  { id: 'perilla', name: '깻잎', icon: '🌿', color: '#4f8f3a', cost: 0, cut: 'leaf' },
  { id: 'tuna', name: '참치마요', icon: '🐟', color: '#efdcb8', cost: 1, cut: 'mayo' },
  { id: 'cheese', name: '치즈', icon: '🧀', color: '#ffd23f', cost: 1, cut: 'strip' },
  { id: 'ham', name: '햄', icon: '🥓', color: '#ff9fae', cost: 1, cut: 'strip' },
  { id: 'crab', name: '게맛살', icon: '🦀', color: '#ff5a4a', cost: 1, cut: 'dot' },
  { id: 'fishcake', name: '어묵볶음', icon: '🍥', color: '#d9a35e', cost: 0, cut: 'strip' },
  { id: 'bulgogi', name: '불고기', icon: '🥩', color: '#7a3e25', cost: 2, cut: 'mayo' },
];
export const findFilling = (id: string) => KIMBAP_FILLINGS.find(f => f.id === id);
export const KIMBAP_MAX_FILLINGS = 8;
export const KIMBAP_SLICES = 8;

export interface KimbapRecipe { name: string; need: string[]; bonus: number }
export const KIMBAP_RECIPES: KimbapRecipe[] = [
  { name: '계란폭탄김밥', need: ['egg', 'egg', 'egg'], bonus: 1.9 },
  { name: '묵은지참치김밥', need: ['mukeunji', 'tuna'], bonus: 1.9 },
  { name: '묵은지김밥', need: ['mukeunji'], bonus: 1.6 },
  { name: '꽉 찬 옛날 김밥', need: ['pickle', 'egg', 'spinach', 'carrot', 'burdock', 'ham'], bonus: 2 },
  { name: '김치참치김밥', need: ['kimchi', 'tuna', 'perilla'], bonus: 1.8 },
  { name: '불고기김밥', need: ['bulgogi', 'spinach', 'carrot'], bonus: 1.8 },
  { name: '참치김밥', need: ['tuna', 'perilla'], bonus: 1.5 },
  { name: '김치김밥', need: ['kimchi', 'egg'], bonus: 1.4 },
  { name: '치즈김밥', need: ['cheese', 'ham'], bonus: 1.5 },
  { name: '게맛살 김밥', need: ['crab', 'egg'], bonus: 1.4 },
  { name: '야채김밥', need: ['spinach', 'carrot', 'pickle'], bonus: 1.4 },
];
/** The best recipe whose fillings are all in the roll, or a plain "나만의 김밥". */
export function kimbapRecipe(fillings: string[]): KimbapRecipe {
  // A recipe may ask for the same filling more than once (e.g. three egg strips for 계란폭탄).
  const count = (list: string[], id: string) => list.filter(x => x === id).length;
  const hits = KIMBAP_RECIPES.filter(r => r.need.every(n => count(fillings, n) >= count(r.need, n)));
  return hits.sort((a, b) => b.bonus - a.bonus || b.need.length - a.need.length)[0] ?? { name: '나만의 김밥', need: [], bonus: 1 };
}
/** Points for one slice. */
export const kimbapSlicePoints = (fillings: string[]) => Math.round((3 + fillings.length) * kimbapRecipe(fillings).bonus);

export interface KimbapState { fillings: string[]; stage: 'fill' | 'rolling' | 'sliced'; at: number; slices: number; rolled?: string[] }
export const KIMBAP_ROLL_MS = 1800;
