/** Face customisation options (avatar.face). Defaults reproduce the original chibi face. */
export type EyeShape = 'round' | 'big' | 'almond' | 'droopy' | 'smile';
export type BrowShape = 'thin' | 'straight' | 'arched' | 'thick' | 'worried';
export type LashShape = 'flick' | 'line' | 'long' | 'bottom' | 'none';
export type MouthShape = 'cat' | 'smile' | 'dot' | 'grin' | 'pout' | 'tongue';
export type FaceShape = 'round' | 'oval' | 'chubby' | 'slim';
export interface FaceSettings { eyes?: EyeShape; iris?: string; brows?: BrowShape; lashes?: LashShape; mouth?: MouthShape; shape?: FaceShape }

export const EYE_SHAPES: Array<{ id: EyeShape; name: string; icon: string }> = [
  { id: 'round', name: '동글눈', icon: '👀' }, { id: 'big', name: '왕눈이', icon: '🥺' }, { id: 'almond', name: '아몬드눈', icon: '😏' },
  { id: 'droopy', name: '처진 강아지눈', icon: '🐶' }, { id: 'smile', name: '웃는 눈', icon: '😊' },
];
export const IRIS_COLORS: Array<{ id: string; name: string }> = [
  { id: '#7b4a2a', name: '브라운' }, { id: '#3a2418', name: '다크브라운' }, { id: '#2b2b33', name: '블랙' }, { id: '#3f7fc4', name: '블루' },
  { id: '#3f9a6a', name: '그린' }, { id: '#9a6ad0', name: '바이올렛' }, { id: '#c48a2a', name: '앰버' }, { id: '#d0668a', name: '핑크' },
];
export const BROW_SHAPES: Array<{ id: BrowShape; name: string; icon: string }> = [
  { id: 'thin', name: '얇은 눈썹', icon: '〰️' }, { id: 'straight', name: '일자 눈썹', icon: '➖' }, { id: 'arched', name: '아치 눈썹', icon: '🌙' },
  { id: 'thick', name: '진한 눈썹', icon: '▬' }, { id: 'worried', name: '처진 눈썹', icon: '🥹' },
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
  { id: 'chubby', name: '통통 볼', icon: '🍡', scale: [1.08, 0.97, 1.02] }, { id: 'slim', name: '작은 얼굴', icon: '🔹', scale: [0.93, 0.98, 0.98] },
];
