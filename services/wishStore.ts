/**
 * 위시 스토어 (docs/WISH_STORE.md): curated real products, each with a toy version in the game.
 * Players try the toy on, keep the product in a wish basket with a memo, and open the real product page
 * only when they tap "진짜 상품 보기". Rules kept here on purpose:
 * - No reward of any kind for opening a link, visiting the shop, or marking "샀어요".
 * - affiliateUrl is opened exactly as given (no query strings, no shortening, never in the background).
 * - No price is stored or shown: "가격은 판매처에서 확인".
 * - No popularity numbers until real ones exist (SHOW_RANKING).
 */
import { AVAILABLE_ITEMS, AVATAR_ACCESSORIES, AVATAR_OUTFITS, AVATAR_SHOES } from '../constants';
import { isAdmin } from './entitlements';
import { sampleImage, SHOP_PRODUCTS } from './wellnessShop';

export type Merchant = 'coupang' | 'ohouse' | 'naver' | 'direct';
export interface StoreItem { id: string; name: string; imageUrl: string; toyItemId: string | null; merchant: Merchant; affiliateUrl: string; comment: string; themeIds: string[]; sortOrder: number; isActive: boolean; updatedAt: string; sample?: boolean }
export interface StoreTheme { id: string; title: string; subtitle: string; emoji?: string; sortOrder: number; isActive: boolean }
export interface StoreData { themes: StoreTheme[]; items: StoreItem[]; disclosure: Partial<Record<Merchant, string>>; sample: boolean }

export interface WishBucket { id: string; title: string; emoji: string; createdAt: string }
export interface WishEntry { itemId: string; bucketId: string; memo: string; owned: boolean; addedAt: string }
export interface WishState { buckets: WishBucket[]; entries: WishEntry[] }

export const SHOW_RANKING = false;
export const MEMO_MAX = 40;
export const DEFAULT_DISCLOSURE: Record<Merchant, string> = {
  coupang: '[광고] 이 숍의 일부 상품은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.',
  ohouse: '[광고] 이 상품은 오늘의집 큐레이터 활동의 일환으로, 구매 시 이에 따른 일정액의 수수료를 제공받습니다.',
  naver: '[광고] 이 상품 링크를 통해 구매하면 일정액의 수수료를 제공받을 수 있습니다.',
  direct: '[광고] 이 상품은 판매처와의 제휴로 소개되며, 일정액의 수수료를 제공받을 수 있습니다.',
};
export const MERCHANT_NAME: Record<Merchant, string> = { coupang: '쿠팡', ohouse: '오늘의집', naver: '네이버', direct: '판매처' };

const looksReal = (i: StoreItem) => i.isActive && /^https?:\/\//.test(i.affiliateUrl) && !i.name.startsWith('여기에');

/** Example shelves for the admin preview while store-items.json has no live products yet (no links). */
function sampleData(base: StoreTheme[]): StoreData {
  const themeOf: Record<string, string> = { sauna: 'sauna-day', bath: 'bath-night', sleep: 'sleep-well', move: 'move-light' };
  const extra: StoreTheme[] = [
    { id: 'bath-night', title: '목욕하는 밤', subtitle: '물 받아 두고 천천히', sortOrder: 3, isActive: true },
    { id: 'sleep-well', title: '푹 자는 날', subtitle: '불 끄고 깜깜하게', sortOrder: 4, isActive: true },
    { id: 'move-light', title: '가볍게 움직이기', subtitle: '매트 하나면 충분해요', sortOrder: 5, isActive: true },
  ];
  const items: StoreItem[] = SHOP_PRODUCTS.map((p, i) => ({ id: p.id, name: p.name, imageUrl: p.image ?? sampleImage(p.id) ?? '', toyItemId: p.gameItemId ?? null, merchant: 'coupang', affiliateUrl: '', comment: p.blurb, themeIds: [themeOf[p.category] ?? 'sauna-day'], sortOrder: i, isActive: true, updatedAt: '', sample: true }));
  items.push({ id: 'sample-tort-sunglasses', name: '호피 뿔테 선글라스', imageUrl: '', toyItemId: 'SUNGLASSES_TORT', merchant: 'coupang', affiliateUrl: '', comment: '발리 햇살엔 동그란 호피 테. 섬에서 먼저 써 봐요.', themeIds: ['bali-trip'], sortOrder: 0, isActive: true, updatedAt: '', sample: true });
  items.push({ id: 'sample-round-sunglasses', name: '동그란 선글라스', imageUrl: '', toyItemId: 'SUNGLASSES', merchant: 'coupang', affiliateUrl: '', comment: '가볍고 동그란 기본 선글라스.', themeIds: ['bali-trip'], sortOrder: 1, isActive: true, updatedAt: '', sample: true });
  return { themes: [...base, ...extra.filter(t => !base.some(b => b.id === t.id))], items, disclosure: DEFAULT_DISCLOSURE, sample: true };
}

let cache: Promise<StoreData> | null = null;
/** Loaded only when the shop opens (once per session). */
export function loadStore(): Promise<StoreData> {
  cache ??= fetch(`${import.meta.env.BASE_URL}data/store-items.json`, { cache: 'no-cache' }).then(r => r.json()).then((d: any) => {
    const themes: StoreTheme[] = (d.themes ?? []).filter((t: StoreTheme) => t.isActive).sort((a: StoreTheme, b: StoreTheme) => a.sortOrder - b.sortOrder);
    const items: StoreItem[] = (d.items ?? []).filter(looksReal).sort((a: StoreItem, b: StoreItem) => a.sortOrder - b.sortOrder);
    if (!items.length && isAdmin()) return sampleData(themes);
    return { themes, items, disclosure: { ...DEFAULT_DISCLOSURE, ...(d.disclosure ?? {}) }, sample: false };
  }).catch(() => { cache = null; return { themes: [], items: [], disclosure: DEFAULT_DISCLOSURE, sample: false }; });
  return cache;
}

/** What the toy version is: something she can wear (try-on), or something placed on the island. */
export type Toy = { kind: 'accessory' | 'outfit' | 'shoes'; id: string; name: string } | { kind: 'place'; id: string; name: string } | null;
export function toyFor(id: string | null): Toy {
  if (!id) return null;
  const a = AVATAR_ACCESSORIES.find(x => x.id === id); if (a) return { kind: 'accessory', id, name: a.name };
  const o = AVATAR_OUTFITS.find(x => x.id === id); if (o) return { kind: 'outfit', id, name: o.name };
  const s = AVATAR_SHOES.find(x => x.id === id); if (s) return { kind: 'shoes', id, name: s.name };
  const p = AVAILABLE_ITEMS.find(x => x.id === id); if (p) return { kind: 'place', id, name: p.name };
  return null;
}

export const emptyWish = (): WishState => ({ buckets: [{ id: 'default', title: '기본 바구니', emoji: '🧺', createdAt: new Date().toISOString() }], entries: [] });
export const wishOf = (w?: WishState): WishState => w?.buckets?.length ? w : emptyWish();

/** Tiny local event log (counts only, on this device) for 숍 방문 / 입혀보기 / 담기 / 진짜 상품 보기. */
export function logStore(ev: 'visit' | 'tryon' | 'save' | 'outlink', itemId?: string) {
  try {
    const k = 'zc-store-log', d = JSON.parse(localStorage.getItem(k) ?? '{}');
    const key = itemId ? `${ev}:${itemId}` : ev;
    d[key] = (d[key] ?? 0) + 1;
    localStorage.setItem(k, JSON.stringify(d));
  } catch { /* storage full or blocked: skip the log */ }
}

/** Open the real product page exactly as given, only from the player's own tap. Never rewarded. */
export function openRealProduct(item: StoreItem) {
  if (!/^https?:\/\//.test(item.affiliateUrl)) return false;
  logStore('outlink', item.id);
  window.open(item.affiliateUrl, '_blank', 'noopener,noreferrer');
  return true;
}
