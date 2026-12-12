import { GameState } from '../types';

/**
 * Locks & unlocks (monetisation groundwork).
 *
 * - The admin (the owner, while building the game) always sees everything.
 * - Real players see some items, features, stories and islands behind a 🔒 and open them with
 *   💎 pearls (bought with real money later) or by watching a short rewarded ad.
 * - MONETIZATION_ENABLED is OFF until payments / ads are wired to a server, so today nothing is locked
 *   for anybody. Turning it on only changes what non-admin players see.
 *
 * Every new piece of content should get an entry in LOCKS (or be left free on purpose) as it is made.
 * See docs/monetization-plan.md.
 */
export const MONETIZATION_ENABLED = false;

export type UnlockWay = { pearls?: number; ad?: boolean; free?: boolean };
export type LockKind = 'item' | 'feature' | 'story' | 'island' | 'outfit';
export type Lock = { id: string; kind: LockKind; name: string; way: UnlockWay; note?: string };

/** Content that will be locked for players (ids match item ids / feature keys / scene ids). */
export const LOCKS: Lock[] = [
  // Farming & crafting
  { id: 'wine_barrel', kind: 'item', name: '와인 숙성 오크통', way: { pearls: 30, ad: true } },
  { id: 'grape_vine', kind: 'item', name: '포도나무 덩굴 정자', way: { pearls: 20, ad: true } },
  { id: 'rice_paddy', kind: 'item', name: '작은 논', way: { pearls: 20, ad: true } },
  // Big set pieces
  { id: 'blue_lagoon', kind: 'item', name: '블루라군 온천', way: { pearls: 60 } },
  { id: 'outdoor_cinema', kind: 'item', name: '야외 영화관', way: { pearls: 50 } },
  { id: 'sea_slide', kind: 'item', name: '바다 미끄럼틀', way: { pearls: 40, ad: true } },
  // Stories: the first one is always free so everyone meets 덕덕이
  { id: 'story:origin', kind: 'story', name: '이 섬에 오게 된 날', way: { free: true } },
  { id: 'story:bird', kind: 'story', name: '새가 물어온 전갈', way: { ad: true, pearls: 10 } },
  // Features
  { id: 'feature:friend_islands', kind: 'feature', name: '친구 섬 여행', way: { pearls: 40, ad: true }, note: '하루 1회 무료 체험' },
];
const BY_ID = Object.fromEntries(LOCKS.map(l => [l.id, l]));
export const lockFor = (id: string): Lock | undefined => BY_ID[id];

/** The admin flag lives on this device: on in local development, or after opening the game once with ?admin=1. */
export function isAdmin(): boolean {
  try {
    const q = new URLSearchParams(window.location.search).get('admin');
    if (q === '1') localStorage.setItem('zc-role', 'admin');
    if (q === '0') localStorage.removeItem('zc-role');
    return (import.meta as any).env?.DEV || localStorage.getItem('zc-role') === 'admin';
  } catch { return false; }
}

export const getPearls = (g: GameState) => g.pearls ?? 0;

/** Can this player use it right now? */
export function isUnlocked(g: GameState, id: string): boolean {
  if (!MONETIZATION_ENABLED || isAdmin()) return true;
  const lock = BY_ID[id];
  if (!lock || lock.way.free) return true;
  return (g.unlocks ?? []).includes(id);
}

export function unlockWithPearls(g: GameState, id: string): GameState {
  const lock = BY_ID[id];
  if (!lock?.way.pearls || getPearls(g) < lock.way.pearls || (g.unlocks ?? []).includes(id)) return g;
  return { ...g, pearls: getPearls(g) - lock.way.pearls, unlocks: [...(g.unlocks ?? []), id] };
}

/**
 * Rewarded ad placeholder. Replace with the real ad SDK (e.g. AdMob rewarded / Google Ad Placement API)
 * and only resolve true when the network reports the reward was earned.
 */
export async function showRewardedAd(): Promise<boolean> {
  return new Promise(resolve => setTimeout(() => resolve(true), 1500));
}

export function unlockWithAd(g: GameState, id: string): GameState {
  const lock = BY_ID[id];
  if (!lock?.way.ad || (g.unlocks ?? []).includes(id)) return g;
  return { ...g, unlocks: [...(g.unlocks ?? []), id] };
}
