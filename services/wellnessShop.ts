import { isAdmin } from './entitlements';

/**
 * 웰니스 가게 (prototype) — real-world wellness goods shown inside the game.
 *
 * - Nothing is sold yet. Prices, names and pictures are placeholders, and every "구경하러 가기" button
 *   only shows a "아직 준비 중" note until SHOP_LINKS_LIVE is turned on and each product gets a `link`.
 * - The shop is only visible to the admin (dev build or ?admin=1) until SHOP_ENABLED is turned on,
 *   so a deploy never shows unfinished prices to players.
 * - Each product can name the in-game item it matches (`gameItemId`), so the sauna panel can say
 *   "이 모자, 진짜로도 있어요". The in-game item is never unlocked by buying the real one: that would make
 *   it digital content, which Google Play / App Store require to go through their own billing.
 *
 * See docs/wellness-store.md for how each way of selling would plug in here.
 */
export const SHOP_ENABLED = false;
export const SHOP_LINKS_LIVE = false;

/** Shown at the top of the shop and on every card. Korean ad rules want it plain, near the product, and in Korean. */
export const SHOP_DISCLOSURE = '광고 · 이 가게 링크로 구매하면 조이아일랜드가 수수료를 받아요';

export type ShopCategory = 'sauna' | 'bath' | 'sleep' | 'move';
export const SHOP_CATEGORIES: { id: ShopCategory | 'all'; label: string }[] = [
  { id: 'all', label: '전체' },
  { id: 'sauna', label: '사우나' },
  { id: 'bath', label: '목욕' },
  { id: 'sleep', label: '잠' },
  { id: 'move', label: '움직임' },
];

export interface ShopProduct {
  id: string;
  name: string;
  blurb: string;
  /** Placeholder price in won. */
  price: number;
  category: ShopCategory;
  /** Placeholder picture: an emoji on a soft clay tile in these two colours. */
  emoji: string;
  tint: [string, string];
  /** The in-game item this product matches, if any. */
  gameItemId?: string;
  gameItemName?: string;
  /** Real shop / affiliate link. Empty in the prototype. */
  link?: string;
  badge?: string;
}

export const SHOP_PRODUCTS: ShopProduct[] = [
  { id: 'felt_sauna_hat', name: '양모 펠트 사우나 모자', blurb: '머리는 시원하게, 몸은 따뜻하게. 핀란드식 사우나 필수템.', price: 19000, category: 'sauna', emoji: '🧢', tint: ['#f6e3c8', '#e7c9a2'], gameItemId: 'nordic_sauna', gameItemName: '북유럽 우드 사우나', badge: '섬 주민 픽' },
  { id: 'hair_turban', name: '극세사 헤어 터번', blurb: '사우나 뒤 젖은 머리를 폭 감싸요.', price: 8900, category: 'sauna', emoji: '🧖', tint: ['#fde2ea', '#f6c4d3'], gameItemId: 'nordic_sauna', gameItemName: '북유럽 우드 사우나' },
  { id: 'lavender_salt', name: '라벤더 입욕 소금', blurb: '보랏빛 물에 몸을 담그는 저녁.', price: 12900, category: 'bath', emoji: '💜', tint: ['#ece3fb', '#d6c6f4'], gameItemId: 'onsen_lavender', gameItemName: '라벤더 노천탕' },
  { id: 'yuzu_bathbomb', name: '유자 배스밤 3개입', blurb: '동동 뜨는 상큼한 유자 향.', price: 9900, category: 'bath', emoji: '🍋', tint: ['#fff3c4', '#fbe08a'], gameItemId: 'onsen_yuzu', gameItemName: '유자 노천탕' },
  { id: 'hinoki_cube', name: '편백 큐브 한 줌', blurb: '욕조에 띄우면 숲 냄새가 나요.', price: 14000, category: 'bath', emoji: '🪵', tint: ['#efe4d2', '#dcc8a8'], gameItemId: 'onsen_hinoki', gameItemName: '히노키 노천탕' },
  { id: 'silk_eyemask', name: '실크 수면 안대', blurb: '해먹에서 낮잠 잘 때처럼 깜깜하게.', price: 16500, category: 'sleep', emoji: '😴', tint: ['#e1ecf8', '#c4d8f0'], gameItemId: 'palm_hammock', gameItemName: '야자수 해먹' },
  { id: 'cork_yoga_mat', name: '코르크 요가 매트', blurb: '미끄럽지 않은 자연 소재 매트.', price: 39000, category: 'move', emoji: '🧘', tint: ['#e3f1dc', '#c6e2b9'], gameItemId: 'yoga_mat', gameItemName: '힐링 요가 매트' },
];

export const isShopVisible = () => SHOP_ENABLED || isAdmin();
export const productsFor = (gameItemId: string) => SHOP_PRODUCTS.filter(p => p.gameItemId === gameItemId);
export const formatWon = (n: number) => `${n.toLocaleString('ko-KR')}원`;

/** Open the shop from anywhere (e.g. the sauna panel) without threading props through the tree. */
export const OPEN_SHOP_EVENT = 'zc-open-shop';
export function openShop(focusProductId?: string) {
  window.dispatchEvent(new CustomEvent(OPEN_SHOP_EVENT, { detail: { focus: focusProductId } }));
}

/** Tiny local wishlist ("찜"), kept on this device only. */
const WISH_KEY = 'zc-shop-wish';
export function getWishlist(): string[] {
  try { return JSON.parse(localStorage.getItem(WISH_KEY) ?? '[]'); } catch { return []; }
}
export function toggleWish(id: string): string[] {
  const next = getWishlist().includes(id) ? getWishlist().filter(x => x !== id) : [...getWishlist(), id];
  localStorage.setItem(WISH_KEY, JSON.stringify(next));
  return next;
}
