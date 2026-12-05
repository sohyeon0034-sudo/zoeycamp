import { AVAILABLE_ITEMS } from '../constants';
import { AvatarState, FloorType, GameItem, GameState, ItemCategory, PetState, TentState, TimeOfDay, WaterTheme, WeatherType } from '../types';

/**
 * Invite links without accounts or a server: an island snapshot or a character card is
 * packed into the URL hash (#island=… / #friend=…). Opening the link decodes it locally.
 * The data is compressed (deflate) when the browser supports CompressionStream.
 */

type Look = { g: AvatarState['gender']; s: AvatarState['skinTone']; o: AvatarState['outfit']; sh: AvatarState['shoes']; h: AvatarState['hairstyle']; b: AvatarState['blush']; ac: string[] };
export interface FriendCard { v: 1; t: 'friend'; n: string; a: Look }
export interface IslandCard {
  v: 1; t: 'island'; n: string; a: Look;
  f: FloorType; w: WaterTheme; ti: TimeOfDay; we: WeatherType;
  /** items: [itemId, x, y, z, rotY, lit?, crop?] */
  i: Array<[string, number, number, number, number, 0 | 1, string?]>;
  /** tents: [type, size, pattern, rug, x, z] */
  te: Array<[TentState['type'], TentState['size'], TentState['pattern'], TentState['rug'], number, number]>;
  /** pets: [type, name, icon, x, z] */
  p: Array<[string, string, string, number, number]>;
}
export type ShareCard = FriendCard | IslandCard;

const r1 = (n: number) => Math.round(n * 10) / 10;
const r2 = (n: number) => Math.round(n * 100) / 100;

const lookOf = (a: AvatarState): Look => ({ g: a.gender, s: a.skinTone, o: a.outfit, sh: a.shoes, h: a.hairstyle, b: a.blush, ac: a.accessories });
const avatarFrom = (look: Look, base: AvatarState, id: string, name: string, position: [number, number, number]): AvatarState => ({
  ...base, id, name, gender: look.g, skinTone: look.s, outfit: look.o, shoes: look.sh, hairstyle: look.h, blush: look.b, accessories: look.ac ?? [],
  position, rotation: [0, 0, 0], pose: 'IDLE',
});

export const makeFriendCard = (game: GameState, name: string): FriendCard => ({ v: 1, t: 'friend', n: name, a: lookOf(game.avatar) });

export const makeIslandCard = (game: GameState, name: string): IslandCard => ({
  v: 1, t: 'island', n: name, a: lookOf(game.avatar),
  f: game.floor, w: game.waterTheme, ti: game.time, we: game.weather,
  i: game.placedItems.map(it => {
    const row: [string, number, number, number, number, 0 | 1, string?] = [it.itemId, r1(it.position[0]), r2(it.position[1]), r1(it.position[2]), r2(it.rotation?.[1] ?? 0), it.itemState?.isLit === false ? 0 : 1];
    if (it.itemState?.crop) row.push(it.itemState.crop);
    return row;
  }),
  te: game.tents.map(t => [t.type, t.size, t.pattern, t.rug, r1(t.position[0]), r1(t.position[2])]),
  p: game.pets.map(p => [p.type, p.name, p.icon, r1(p.position[0]), r1(p.position[2])]),
});

/** Friend arriving on my island as a partner character. */
export const friendFromCard = (card: FriendCard, base: AvatarState): AvatarState =>
  avatarFrom(card.a, base, `guest_${card.n}_${card.a.o}`.replace(/\s+/g, '_'), card.n, [1.5 + Math.random() * 2, 0, 9 + Math.random() * 2]);

/** Rebuild a playable island from a card, with the owner standing in the plaza to greet visitors. */
export function islandFromCard(card: IslandCard, base: GameState, me: AvatarState): GameState {
  const items: GameItem[] = card.i.map(([itemId, x, y, z, rot, lit, crop], idx) => {
    const bp = AVAILABLE_ITEMS.find(b => b.id === itemId);
    return {
      id: `shared_${idx}`, itemId, name: bp?.name ?? itemId, icon: bp?.icon ?? '✨', category: bp?.category ?? ItemCategory.DECORATION,
      position: [x, y, z], rotation: [0, rot, 0],
      itemState: { isLit: lit !== 0, ...(crop ? { crop, plantedAt: Date.now() - 3600_000, grown: true } : {}) },
    };
  });
  const tents: TentState[] = card.te.map(([type, size, pattern, rug, x, z], idx) => ({ id: `shared_tent_${idx}`, type, size, pattern, rug, isLit: true, isDoorOpen: true, position: [x, 0, z] }));
  const pets: PetState[] = card.p.map(([type, name, icon, x, z], idx) => ({ id: `shared_pet_${idx}`, type, name, icon, mood: 'Happy', lastThought: '', position: [x, 0, z], rotation: [0, 0, 0] }));
  return {
    ...base,
    islandTheme: 'shared-island-v1',
    floor: card.f, waterTheme: card.w, time: card.ti, weather: card.we,
    placedItems: items, tents, pets,
    partners: [avatarFrom(card.a, me, 'island_host', card.n, [1.5, 0, 11])],
    avatar: { ...me, position: [0, 0, 17], pose: 'IDLE' },
    cookingJob: null, activityJob: null, activeBikeId: null, restingTentId: null, cameraMode: 'ISLAND',
  };
}

// ------------------------------------------------------------------ encoding

const toB64Url = (bytes: Uint8Array) => {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
const fromB64Url = (s: string) => {
  const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4));
  return Uint8Array.from(bin, c => c.charCodeAt(0));
};
const pipe = async (bytes: Uint8Array, stream: { readable: ReadableStream<Uint8Array>; writable: WritableStream<Uint8Array> }) =>
  new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream as unknown as TransformStream<Uint8Array, Uint8Array>)).arrayBuffer());

/** "z…" = deflate-compressed, "p…" = plain (older browsers). */
export async function encodeCard(card: ShareCard): Promise<string> {
  return encodeJson(card);
}

async function encodeJson(value: unknown): Promise<string> {
  const raw = new TextEncoder().encode(JSON.stringify(value));
  if (typeof CompressionStream !== 'undefined') {
    try { return 'z' + toB64Url(await pipe(raw, new CompressionStream('deflate-raw'))); } catch { /* fall through */ }
  }
  return 'p' + toB64Url(raw);
}

async function decodeJson(code: string): Promise<any | null> {
  const kind = code[0];
  let bytes = fromB64Url(code.slice(1));
  if (kind === 'z') {
    if (typeof DecompressionStream === 'undefined') return null;
    bytes = await pipe(bytes, new DecompressionStream('deflate-raw'));
  } else if (kind !== 'p') return null;
  return JSON.parse(new TextDecoder().decode(bytes));
}

export async function decodeCard(code: string): Promise<ShareCard | null> {
  try {
    const card = await decodeJson(code);
    if (card?.v !== 1 || (card.t !== 'island' && card.t !== 'friend') || typeof card.n !== 'string' || !card.a) return null;
    return card as ShareCard;
  } catch {
    return null;
  }
}

// ------------------------------------------------------------------ moving a whole island to another device

/** Full save for moving my own island to another device (photos are left out to keep the link small). */
export async function encodeSave(game: GameState): Promise<string> {
  const { photos, ...rest } = game;
  return encodeJson({ v: 1, t: 'save', s: rest });
}

export async function decodeSave(code: string): Promise<Partial<GameState> | null> {
  try {
    const data = await decodeJson(code);
    if (data?.v !== 1 || data.t !== 'save' || !data.s?.avatar || !Array.isArray(data.s.placedItems)) return null;
    return data.s as Partial<GameState>;
  } catch {
    return null;
  }
}

/** Link to this page with the card in the hash. */
export const shareUrl = (code: string, kind: ShareCard['t'] | 'save') => `${window.location.origin}${window.location.pathname}#${kind}=${code}`;

/** Pull a card code out of a pasted link or a bare code. */
export function extractCode(text: string): { kind: ShareCard['t'] | 'save' | null; code: string } | null {
  const m = text.trim().match(/#(island|friend|save)=([A-Za-z0-9_-]+)/);
  if (m) return { kind: m[1] as ShareCard['t'] | 'save', code: m[2] };
  const bare = text.trim();
  return /^[zp][A-Za-z0-9_-]{10,}$/.test(bare) ? { kind: null, code: bare } : null;
}
