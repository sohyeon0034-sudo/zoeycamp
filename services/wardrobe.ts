/** Mix-and-match tops and bottoms (outfit 'MIX'). One-piece dresses and swimsuits stay whole outfits. */
export type TopStyle = 'tee' | 'tank' | 'crop' | 'cardigan' | 'blouse' | 'runvest';
export type BottomStyle = 'shorts' | 'mini' | 'midi' | 'long' | 'pants' | 'leggings5';
export interface TopDef { id: string; name: string; icon: string; color: string; style: TopStyle; print?: 'hafa' | 'blue_floral' | 'stripe'; trim?: string }
export interface BottomDef { id: string; name: string; icon: string; color: string; style: BottomStyle; print?: 'yellow_floral' | 'denim'; trim?: string }

export const TOPS: TopDef[] = [
  { id: 'tee_hafa', name: '하늘색 하파데이 티', icon: '🩵', color: '#a9dcf5', style: 'tee', print: 'hafa' },
  { id: 'tee_white', name: '흰 반팔 티', icon: '👕', color: '#fbfaf6', style: 'tee' },
  { id: 'tee_pink', name: '핑크 반팔 티', icon: '🩷', color: '#ffc2d4', style: 'tee' },
  { id: 'tee_stripe', name: '마린 줄무늬 티', icon: '⚓', color: '#ffffff', style: 'tee', print: 'stripe' },
  { id: 'crop_blue_floral', name: '파란 꽃 크롭티', icon: '💙', color: '#5b8fe0', style: 'crop', print: 'blue_floral', trim: '#4a7bd0' },
  { id: 'tank_brown', name: '브라운 나시', icon: '🤎', color: '#8a5a3c', style: 'tank' },
  { id: 'tank_green', name: '풀색 나시', icon: '💚', color: '#7cc35a', style: 'tank' },
  { id: 'tank_black', name: '블랙 나시', icon: '🖤', color: '#2b2b2e', style: 'tank' },
  { id: 'blouse_white', name: '흰 오프숄더 블라우스', icon: '🤍', color: '#fbf8f2', style: 'blouse' },
  { id: 'cardigan_lavender', name: '라벤더 크롭 가디건', icon: '💜', color: '#c9b3ef', style: 'cardigan', trim: '#f4efe6' },
  { id: 'tee_jjimjil_orange', name: '찜질방 주황 반팔', icon: '🧡', color: '#f6a25b', style: 'tee' },
  { id: 'tee_jjimjil_pink', name: '찜질방 분홍 반팔', icon: '🩷', color: '#f5b3c4', style: 'tee' },
  { id: 'tee_sauna_navy', name: '사우나 남색 반팔', icon: '💙', color: '#3c4f7a', style: 'tee' },
  { id: 'tee_run_lime', name: '라임 러닝 반팔티', icon: '🏃', color: '#c8ef5a', style: 'tee', trim: '#ffffff' },
  { id: 'tee_run_coral', name: '코랄 러닝 반팔티', icon: '🏃', color: '#ff8a7a', style: 'tee', trim: '#ffffff' },
  { id: 'vest_run_black', name: '블랙 러닝 조끼', icon: '🎽', color: '#2b2d33', style: 'runvest', trim: '#c8ef5a' },
  { id: 'vest_run_sky', name: '하늘 러닝 조끼', icon: '🎽', color: '#8fc7ef', style: 'runvest', trim: '#ffffff' },
];

export const BOTTOMS: BottomDef[] = [
  { id: 'shorts_white', name: '흰 반바지', icon: '🩳', color: '#fbfaf6', style: 'shorts', trim: '#efece4' },
  { id: 'shorts_black', name: '검은 반바지', icon: '🖤', color: '#2b2b2e', style: 'shorts', trim: '#3a3a3e' },
  { id: 'shorts_navy', name: '남색 반바지', icon: '💙', color: '#24345e', style: 'shorts', trim: '#2f4272' },
  { id: 'shorts_denim', name: '데님 반바지', icon: '👖', color: '#7aa6dc', style: 'shorts', trim: '#9fc0e8' },
  { id: 'skirt_pleats_white', name: '흰 플리츠 미니스커트', icon: '🤍', color: '#fbfaf6', style: 'mini' },
  { id: 'skirt_satin_lavender', name: '라벤더 새틴 스커트', icon: '💜', color: '#e3d6f6', style: 'midi' },
  { id: 'skirt_yellow_floral', name: '노란 꽃무늬 치마', icon: '🌼', color: '#ffe48a', style: 'midi', print: 'yellow_floral' },
  { id: 'skirt_lilac_wrap', name: '연보라 랩스커트', icon: '🪻', color: '#d9c9f2', style: 'long' },
  { id: 'jeans', name: '청바지', icon: '👖', color: '#4a7bd0', style: 'pants' },
  { id: 'pants_linen', name: '베이지 린넨 바지', icon: '🧺', color: '#e8dcc4', style: 'pants' },
  { id: 'shorts_jjimjil_orange', name: '찜질방 주황 반바지', icon: '🧡', color: '#f6a25b', style: 'shorts', trim: '#e88f47' },
  { id: 'shorts_jjimjil_pink', name: '찜질방 분홍 반바지', icon: '🩷', color: '#f5b3c4', style: 'shorts', trim: '#eb9db1' },
  { id: 'skirt_sauna_kilt', name: '수건 사우나 킬트', icon: '🧖', color: '#f6f2ea', style: 'mini', trim: '#e3ddd0' },
  { id: 'pants_run_black', name: '블랙 러닝 바지', icon: '🏃', color: '#2b2d33', style: 'pants', trim: '#c8ef5a' },
  { id: 'leggings5_black', name: '블랙 5부 레깅스', icon: '🩱', color: '#26272c', style: 'leggings5', trim: '#3a3c44' },
  { id: 'leggings5_navy', name: '네이비 5부 레깅스', icon: '🩱', color: '#2c3a63', style: 'leggings5', trim: '#ff8a7a' },
];

/** Swimsuits you can layer a top and/or bottom over. */
export const SWIM_OUTFITS = ['PINK_BIKINI', 'SKY_BIKINI_SKIRT', 'PURPLE_BIKINI_GRADIENT_SKIRT', 'BLACK_ONEPIECE', 'NEON_ONEPIECE', 'GREEN_ONEPIECE', 'GRASS_ONEPIECE', 'RED_ONEPIECE', 'BROWN_BIKINI', 'WHITE_UNDERWEAR'];
/** The plain layer left when every piece of clothing is taken off. */
export const UNDERWEAR = 'WHITE_UNDERWEAR' as const;
export const findTop = (id?: string) => TOPS.find(t => t.id === id) ?? TOPS[0];
export const findBottom = (id?: string) => BOTTOMS.find(b => b.id === id) ?? BOTTOMS[0];
/** Old two-piece outfits now live as separate tops and bottoms. */
export const LEGACY_SETS: Record<string, [string, string]> = {
  BLUE_FLORAL_CROP_SET: ['crop_blue_floral', 'shorts_white'],
  BROWN_TANK_LILAC_WRAP: ['tank_brown', 'skirt_lilac_wrap'],
  GREEN_TANK_FLORAL: ['tank_green', 'skirt_yellow_floral'],
  LAVENDER_CARDIGAN: ['cardigan_lavender', 'skirt_satin_lavender'],
  OFFSHOULDER_SKIRT: ['blouse_white', 'skirt_pleats_white'],
};
