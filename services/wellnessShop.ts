import { isAdmin } from './entitlements';

/**
 * 웰니스 가게 — real-world wellness goods shown inside the game, sold through 쿠팡 파트너스 links.
 *
 * How to go live (see docs/wellness-store.md):
 * 1. Make a 쿠팡 파트너스 link for each product (파트너스 사이트 → 링크 생성) and paste it into `link`.
 *    A product with a link opens it on tap; a product without one shows "아직 연결 전".
 * 2. Change name / blurb to the real product you linked. Products with a link hide the fixed price,
 *    because 쿠팡 prices change and a stale price in the game would mislead players.
 * 3. Turn on SHOP_ENABLED so players (and 쿠팡's approval review) can see the shop.
 *
 * - Until then the shop is only visible to the admin (dev build or ?admin=1).
 * - Builds made with VITE_TARGET=toss (앱인토스) never show the shop: 앱인토스 allows only 토스페이 for
 *   physical goods and limits external links, so ask 앱인토스 before turning it on there.
 * - Buying the real product never unlocks the in-game item: that would make it digital content,
 *   which Google Play / App Store require to go through their own billing.
 * - Rules from 쿠팡: no auto-opening the 쿠팡 app, no floating or covering banners, no designs that
 *   push players to click. Links open only when the player taps "쿠팡에서 보기".
 */
export const SHOP_ENABLED = false;

/** 쿠팡 파트너스' required sentence, shown at the top of the shop. Each card also carries a "광고" label. */
export const SHOP_DISCLOSURE = '이 게시물은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.';

export type ShopCategory = 'sauna' | 'bath' | 'sleep' | 'move';
export const SHOP_CATEGORIES: { id: ShopCategory | 'all'; label: string }[] = [
  { id: 'all', label: '전체' },
  { id: 'sauna', label: '사우나' },
  { id: 'bath', label: '목욕' },
  { id: 'sleep', label: '잠' },
  { id: 'move', label: '움직임' },
];

/** Finer groups inside each category (sauna hats, sauna wear, ...), by product id. */
export const SHOP_SUBS: Record<string, { label: string; ids: string[] }[]> = {
  sauna: [
    { label: '사우나 모자', ids: ['felt_sauna_hat', 'mushroom_sauna_hat', 'yangmeori_towel'] },
    { label: '찜질복·타월', ids: ['jjimjil_set', 'sauna_poncho', 'hair_turban'] },
    { label: '사우나 도구', ids: ['birch_vihta', 'loyly_aroma', 'sauna_mat', 'sauna_timer'] },
  ],
  bath: [
    { label: '입욕 소금', ids: ['lavender_salt'] },
    { label: '배스밤', ids: ['yuzu_bathbomb'] },
    { label: '향·우드', ids: ['hinoki_cube'] },
  ],
  sleep: [{ label: '안대', ids: ['silk_eyemask'] }],
  move: [{ label: '요가 매트', ids: ['cork_yoga_mat'] }],
};

export type ShopSort = 'new' | 'popular' | 'liked';
/** Stand-in popularity and like counts until real numbers come from a server (stable per product). */
const seed = (id: string, k: number) => { let h = k; for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
export const shopViews = (id: string) => 300 + (seed(id, 7) % 4700);
export const shopLikes = (id: string) => 20 + (seed(id, 13) % 680);

export interface ShopProduct {
  id: string;
  name: string;
  blurb: string;
  /** Example price in won, shown only while the product has no link. */
  price?: number;
  category: ShopCategory;
  /** Placeholder picture: an emoji on a soft clay tile in these two colours. */
  emoji: string;
  tint: [string, string];
  /** The in-game item this product matches, if any. */
  gameItemId?: string;
  gameItemName?: string;
  /** Product photo URL from 쿠팡 파트너스 (the image its link tool gives). Until then an example illustration is drawn. */
  image?: string;
  /** 쿠팡 파트너스 link (from 링크 생성). Paste it here; empty means not connected yet. */
  link?: string;
  badge?: string;
}

const SAMPLE_PHOTOS = new Set(['felt_sauna_hat','hair_turban','mushroom_sauna_hat','birch_vihta','sauna_poncho','loyly_aroma','sauna_mat','sauna_timer','yangmeori_towel','jjimjil_set','lavender_salt','yuzu_bathbomb','hinoki_cube','silk_eyemask','cork_yoga_mat']);
/** Example photo made with Higgsfield (no real brand), served from public/shop. A product's own `image` wins. */
export const sampleImage = (id: string) => SAMPLE_PHOTOS.has(id) ? `${(import.meta as any).env?.BASE_URL ?? '/'}shop/${id}.jpg` : undefined;

export const SHOP_PRODUCTS: ShopProduct[] = [
  { id: 'felt_sauna_hat', name: '양모 펠트 사우나 모자', blurb: '머리는 시원하게, 몸은 따뜻하게. 핀란드식 사우나 필수템.', price: 19000, category: 'sauna', emoji: '🧢', tint: ['#f6e3c8', '#e7c9a2'], gameItemId: 'nordic_sauna', gameItemName: '양모 펠트 사우나 모자', badge: '섬 주민 픽', link: '' },
  { id: 'hair_turban', name: '극세사 헤어 터번', blurb: '사우나 뒤 젖은 머리를 폭 감싸요.', price: 8900, category: 'sauna', emoji: '🧖', tint: ['#fde2ea', '#f6c4d3'], gameItemId: 'nordic_sauna', gameItemName: '북유럽 우드 사우나', link: '' },
  { id: 'mushroom_sauna_hat', name: '버섯 사우나 모자', blurb: '동글동글 귀여운 버섯 모양, 사우나 사진 필수템.', price: 22000, category: 'sauna', emoji: '🍄', tint: ['#fde0dc', '#f4b5ab'], gameItemId: 'sauna_smoke', gameItemName: '버섯 사우나 모자', link: '' },
  { id: 'birch_vihta', name: '자작나무 비흐타', blurb: '핀란드식 사우나에서 몸을 톡톡, 숲 향이 퍼져요.', price: 18000, category: 'sauna', emoji: '🌿', tint: ['#e5f0dc', '#c8deb6'], gameItemId: 'sauna_smoke', gameItemName: '핀란드 스모크 사우나', link: '' },
  { id: 'sauna_poncho', name: '사우나 판초 타월', blurb: '사우나 나와서 바깥바람 쐴 때 폭 뒤집어써요.', price: 32000, category: 'sauna', emoji: '🧥', tint: ['#e8e4f6', '#cfc8ea'], gameItemId: 'sauna_barrel', gameItemName: '북유럽 배럴 사우나', link: '' },
  { id: 'loyly_aroma', name: '로울리 아로마 워터', blurb: '달군 돌에 끼얹는 물에 몇 방울, 자작나무·유칼립투스 향.', price: 15000, category: 'sauna', emoji: '💧', tint: ['#dff1f4', '#b9e0e7'], gameItemId: 'sauna_barrel', gameItemName: '로울리 코스', link: '' },
  { id: 'sauna_mat', name: '접이식 사우나 방석', blurb: '뜨거운 벤치 위에 깔고 앉는 개인 방석.', price: 12000, category: 'sauna', emoji: '🟫', tint: ['#f3e6d2', '#e2c9a6'], gameItemId: 'sauna_sento', gameItemName: '레트로 동네 목욕탕 사우나', link: '' },
  { id: 'sauna_timer', name: '12분 모래시계', blurb: '사우나 한 세트 시간 재기. 냉탕-외기욕 루틴의 시작.', price: 9000, category: 'sauna', emoji: '⏳', tint: ['#fff0d4', '#f6d79a'], gameItemId: 'sauna_sento', gameItemName: '레트로 동네 목욕탕 사우나', link: '' },
  { id: 'yangmeori_towel', name: '양머리 수건 (분홍)', blurb: '찜질방 감성 그대로, 돌돌 말아 쓰는 양머리.', price: 7900, category: 'sauna', emoji: '🐑', tint: ['#fde2ea', '#f6c4d3'], gameItemId: 'sauna_kiln', gameItemName: '찜질방 양머리 수건', link: '' },
  { id: 'jjimjil_set', name: '찜질복 상하의 세트', blurb: '집에서도 찜질방처럼, 헐렁하고 시원한 면 세트.', price: 19900, category: 'sauna', emoji: '🧡', tint: ['#ffe3cc', '#f8c497'], gameItemId: 'sauna_kiln', gameItemName: '찜질방 반팔·반바지', link: '' },
  { id: 'lavender_salt', name: '라벤더 입욕 소금', blurb: '보랏빛 물에 몸을 담그는 저녁.', price: 12900, category: 'bath', emoji: '💜', tint: ['#ece3fb', '#d6c6f4'], gameItemId: 'onsen_lavender', gameItemName: '라벤더 노천탕', link: '' },
  { id: 'yuzu_bathbomb', name: '유자 배스밤 3개입', blurb: '동동 뜨는 상큼한 유자 향.', price: 9900, category: 'bath', emoji: '🍋', tint: ['#fff3c4', '#fbe08a'], gameItemId: 'onsen_yuzu', gameItemName: '유자 노천탕', link: '' },
  { id: 'hinoki_cube', name: '편백 큐브 한 줌', blurb: '욕조에 띄우면 숲 냄새가 나요.', price: 14000, category: 'bath', emoji: '🪵', tint: ['#efe4d2', '#dcc8a8'], gameItemId: 'onsen_hinoki', gameItemName: '히노키 노천탕', link: '' },
  { id: 'silk_eyemask', name: '실크 수면 안대', blurb: '해먹에서 낮잠 잘 때처럼 깜깜하게.', price: 16500, category: 'sleep', emoji: '😴', tint: ['#e1ecf8', '#c4d8f0'], gameItemId: 'palm_hammock', gameItemName: '야자수 해먹', link: '' },
  { id: 'cork_yoga_mat', name: '코르크 요가 매트', blurb: '미끄럽지 않은 자연 소재 매트.', price: 39000, category: 'move', emoji: '🧘', tint: ['#e3f1dc', '#c6e2b9'], gameItemId: 'yoga_mat', gameItemName: '힐링 요가 매트', link: '' },
];

const IS_TOSS_BUILD = (import.meta as any).env?.VITE_TARGET === 'toss';
export const isShopVisible = () => !IS_TOSS_BUILD && (SHOP_ENABLED || isAdmin());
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
