/** Face customisation options (avatar.face). Defaults reproduce the original chibi face. */
export type EyeShape = 'round' | 'big' | 'almond' | 'droopy' | 'smile';
export type BrowShape = 'basic' | 'arched' | 'straight' | 'thin';
export type LashShape = 'flick' | 'line' | 'long' | 'bottom' | 'none';
export type MouthShape = 'cat' | 'smile' | 'dot' | 'grin' | 'pout' | 'tongue';
export type FaceShape = 'round' | 'oval' | 'chubby' | 'slim';
/** 앞머리. antenna = the original two little strands. */
export type BangStyle = 'antenna' | 'straight' | 'side' | 'none' | 'part55' | 'perm' | 'slick' | 'see';
export interface FaceSettings { eyes?: EyeShape; iris?: string; brows?: BrowShape; lashes?: LashShape; mouth?: MouthShape; shape?: FaceShape; bangs?: BangStyle }
export const BANG_STYLES: Array<{ id: BangStyle; name: string; icon: string }> = [
  { id: 'antenna', name: '기본 더듬이', icon: '🐜' }, { id: 'straight', name: '일자 앞머리', icon: '➖' }, { id: 'side', name: '사이드뱅', icon: '↗️' },
  { id: 'see', name: '시스루뱅', icon: '🌫️' }, { id: 'perm', name: '앞머리 펌', icon: '🌀' }, { id: 'part55', name: '5:5 가르마', icon: '〽️' },
  { id: 'slick', name: '슬릭번', icon: '🍡' }, { id: 'none', name: '앞머리 없음', icon: '○' },
];

export const EYE_SHAPES: Array<{ id: EyeShape; name: string; icon: string }> = [
  { id: 'round', name: '동글눈', icon: '👀' }, { id: 'big', name: '왕눈이', icon: '🥺' }, { id: 'almond', name: '아몬드눈', icon: '😏' },
  { id: 'droopy', name: '처진 강아지눈', icon: '🐶' }, { id: 'smile', name: '웃는 눈', icon: '😊' },
];
export const IRIS_COLORS: Array<{ id: string; name: string }> = [
  { id: '#7b4a2a', name: '브라운' }, { id: '#3a2418', name: '다크브라운' }, { id: '#2b2b33', name: '블랙' }, { id: '#2c5a92', name: '블루' },
  { id: '#2c6a4a', name: '그린' }, { id: '#5e4290', name: '퍼플' }, { id: '#8a6220', name: '옐로' }, { id: '#9a4a66', name: '핑크' },
];
export const BROW_SHAPES: Array<{ id: BrowShape; name: string; icon: string }> = [
  { id: 'basic', name: '기본 눈썹', icon: '🙂' }, { id: 'arched', name: '아치 눈썹', icon: '🌙' },
  { id: 'straight', name: '일자 눈썹', icon: '➖' }, { id: 'thin', name: '얇은 눈썹', icon: '〰️' },
];
export const LASH_SHAPES: Array<{ id: LashShape; name: string; icon: string }> = [
  { id: 'flick', name: '꼬리 속눈썹', icon: '✨' }, { id: 'line', name: '기본 라인', icon: '➰' }, { id: 'long', name: '긴 속눈썹', icon: '🦋' },
  { id: 'bottom', name: '언더 속눈썹', icon: '💫' }, { id: 'none', name: '없음', icon: '○' },
];
export const MOUTH_SHAPES: Array<{ id: MouthShape; name: string; icon: string }> = [
  { id: 'cat', name: '고양이 입', icon: 'ω' }, { id: 'smile', name: '미소', icon: '🙂' }, { id: 'dot', name: '쪼끄만 입', icon: '·' },
  { id: 'grin', name: '활짝', icon: '😄' }, { id: 'pout', name: '뾰로통', icon: '😗' }, { id: 'tongue', name: '메롱', icon: '😛' },
];
export const FACE_SHAPES: Array<{ id: FaceShape; name: string; icon: string; scale: [number, number, number] }> = [
  { id: 'round', name: '동글', icon: '⚪', scale: [1, 1, 1] }, { id: 'oval', name: '갸름', icon: '🥚', scale: [0.95, 1.06, 1] },
  { id: 'chubby', name: '말랑 볼', icon: '🍡', scale: [1.02, 0.99, 1] }, { id: 'slim', name: '작은 얼굴', icon: '🔹', scale: [0.93, 0.98, 0.98] },
];
