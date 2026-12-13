import { PAINT_SCENES, paintingDataUrl } from './paintings';
import { countQuest } from './gooseMail';
import { TEAS } from './tea';
import { SODAS } from '../components/SodaCooler';
import { ICEBOX_DRINKS } from './iceboxDrinks';
import { CUP_RECIPES, INGREDIENT_ICONS, RECIPES, STARTER_PANTRY, saunaScale } from './retreatActivities';
import { ActivityJob, GameItem, GameState, PlayerStats, PoseType, TimeOfDay } from '../types';

/**
 * Sims-style timed activities.
 *
 * Each activity is started from a placed item (its "station"). While the job runs the
 * avatar holds `pose` (animated in GameCanvas' Player), a progress bubble follows the
 * avatar, and when `finishAt` passes the activity's `complete` reward is applied.
 * Jobs are timestamp based, so time spent away from the game still counts.
 *
 * To add a new activity: add a definition here, a station item (constants.ts +
 * ACTIVITY_ITEMS + RetreatModels), a pose animation in Player (or reuse one), and a
 * menu section in RetreatActivities.
 */

export interface ActivityCourse {
  id: string;
  /** Rest points this course uses up; the course is unavailable when rest is lower. */
  restCost?: number;
  name: string;
  icon: string;
  seconds: number;
  /** Shown in the progress bubble while the motion plays. */
  motion: string;
  description: string;
  /** Free-form tag, e.g. a book genre. */
  tag?: string;
  /** Reward ids from the activity's collection, weighted by repetition. */
  finds?: string[];
  /** Pantry ingredients used up when the job starts (returned on cancel). */
  needs?: Record<string, number>;
  /** Gradient stops (top → bottom) for drinks. */
  gradient?: string[];
  /** A finished meal (GameState.meals key) carried to the table and eaten. */
  meal?: string;
  /** A finished cocktail (GameState.drinks key) sipped at the bar. */
  drink?: string;
  /** Only offered at these station item ids (default: every station of the activity). */
  onlyAt?: string[];
  /** Pose override for this course. */
  pose?: PoseType;
  /** Shell pieces earned (nomad work). */
  pay?: number;
  /** Completion line shown to the player. */
  result?: string;
  /** Only available at these times of day. */
  onlyTimes?: TimeOfDay[];
  /** A snack (GameState.snacks key) eaten by hand. */
  snack?: string;
}

export interface CollectionEntry { id: string; name: string; icon: string; note: string }

/** `next` chains straight into another activity at the same station (e.g. eat what you just made). */
export interface CompletionResult { patch: Partial<GameState>; message: string; next?: { activityId: string; courseId: string } }

export interface TimedActivityDef {
  id: string;
  stationItemIds: string[];
  pose: PoseType;
  verb: string;
  storyEvent?: string;
  collectionName?: string;
  collection?: CollectionEntry[];
  courses: ActivityCourse[];
  /** Where the avatar performs the activity, relative to the station. */
  placeAvatar: (station: GameItem) => { position: [number, number, number]; rotation: [number, number, number] };
  /** Where the avatar returns when the activity ends. */
  returnAvatar: (station: GameItem) => [number, number, number];
  /** Optional per-course placement (overrides placeAvatar). */
  placeCourse?: (station: GameItem, course: ActivityCourse) => { position: [number, number, number]; rotation: [number, number, number] } | undefined;
  complete: (prev: GameState, course: ActivityCourse, station: GameItem | undefined, roll: number, now: number) => CompletionResult;
}

// ---------------------------------------------------------------- stats

export const REST_MAX = 100;
/** Rest drains slowly while time passes: one point per minute. */
const REST_DECAY_PER_MS = 1 / 60000;
export const KNOWLEDGE_PER_LEVEL = 30;

const DEFAULT_STATS: PlayerStats = { rest: 50, restAt: 0, knowledge: 0 };

export const getStats = (game: GameState): PlayerStats => ({ ...DEFAULT_STATS, ...game.stats });

export function currentRest(game: GameState, now = Date.now()): number {
  const s = getStats(game);
  if (!s.restAt) return s.rest;
  return Math.max(0, Math.min(REST_MAX, s.rest - (now - s.restAt) * REST_DECAY_PER_MS));
}

export const knowledgeLevel = (knowledge: number) => ({
  level: Math.floor(knowledge / KNOWLEDGE_PER_LEVEL) + 1,
  progress: (knowledge % KNOWLEDGE_PER_LEVEL) / KNOWLEDGE_PER_LEVEL,
});

export const addRest = (prev: GameState, gain: number, now: number): PlayerStats => ({
  ...getStats(prev),
  rest: Math.min(REST_MAX, currentRest(prev, now) + gain),
  restAt: now,
});

const spendRest = (prev: GameState, cost: number, now: number): PlayerStats => ({
  ...getStats(prev),
  rest: Math.max(0, currentRest(prev, now) - cost),
  restAt: now,
});

export const SHELL_PANTRY_PRICE = 4;
/** New players start with a small allowance so the first pantry refill is possible. */
export const getShells = (game: GameState) => game.shells ?? 6;

const addKnowledge = (prev: GameState, gain: number): PlayerStats => ({ ...getStats(prev), knowledge: getStats(prev).knowledge + gain });

// ---------------------------------------------------------------- helpers

const ISLAND_RADIUS = 22;
// Past the shallow beach shelf (waterline is R+1.9), where the water is deep enough to swim and snorkel.
const SWIM_RING = ISLAND_RADIUS + 4.2;

/** Offshore point straight out from the island centre past the station. */
const offshore = (station: GameItem, ring = SWIM_RING) => {
  const [x, , z] = station.position;
  const len = Math.hypot(x, z);
  const dir = len > 0.5 ? [x / len, z / len] : [Math.sin(station.rotation[1]), Math.cos(station.rotation[1])];
  return { position: [dir[0] * ring, 0, dir[1] * ring] as [number, number, number], rotation: [0, Math.atan2(dir[0], dir[1]), 0] as [number, number, number] };
};
const backToShore = (station: GameItem): [number, number, number] => {
  const [x, , z] = station.position;
  const len = Math.hypot(x, z) || 1;
  const back = Math.min(len, ISLAND_RADIUS - 1.5) - 1;
  return [(x / len) * back, 0, (z / len) * back];
};

/** Position `dist` in front of the station along its facing direction. */
export const inFront = (station: GameItem, dist: number): [number, number, number] => {
  const a = station.rotation[1];
  return [station.position[0] + Math.sin(a) * dist, 0, station.position[2] + Math.cos(a) * dist];
};

// ---------------------------------------------------------------- snorkelling

const SEA_LIFE: CollectionEntry[] = [
  { id: 'clownfish', name: '흰동가리', icon: '🐠', note: '말미잘 사이로 숨바꼭질하던 작은 친구' },
  { id: 'starfish', name: '불가사리', icon: '⭐', note: '모래 위에서 느긋하게 쉬고 있었어요' },
  { id: 'shell', name: '분홍 소라 껍데기', icon: '🐚', note: '귀에 대면 파도 소리가 들릴 것 같아요' },
  { id: 'coral', name: '산호 정원', icon: '🪸', note: '알록달록한 산호가 숲처럼 펼쳐져 있었어요' },
  { id: 'turtle', name: '바다거북', icon: '🐢', note: '천천히, 아주 천천히 곁을 지나갔어요' },
  { id: 'ray', name: '가오리', icon: '🌊', note: '날개처럼 지느러미를 펄럭이며 미끄러졌어요' },
  { id: 'seahorse', name: '해마', icon: '🦄', note: '해초에 꼬리를 감고 살랑살랑' },
  { id: 'octopus', name: '꼬마 문어', icon: '🐙', note: '바위 틈에서 눈만 빼꼼 내밀었어요' },
  { id: 'bluetang', name: '블루탱', icon: '🐟', note: '파란 몸에 노란 꼬리, 산호 사이를 바쁘게 오갔어요' },
  { id: 'babyfish', name: '아기 물고기 떼', icon: '✨', note: '손톱만 한 아기 물고기들이 반짝반짝 몰려다녔어요' },
  { id: 'needlefish', name: '학공치', icon: '🗡️', note: '뾰족한 주둥이로 수면 가까이를 쌩 지나갔어요' },
  { id: 'trevally', name: '커다란 전갱이', icon: '🐋', note: '은회색 큰 물고기가 느긋하게 순찰 중이었어요' },
  { id: 'sergeant', name: '줄무늬 자리돔', icon: '🦓', note: '흑백 줄무늬가 또렷한 물고기들이 떼지어 다녔어요' },
  { id: 'triggerfish', name: '트리거피쉬', icon: '😤', note: '둥지 근처에선 화를 내며 쫓아와요. 조심!' },
];

// ---------------------------------------------------------------- reading

export const READS_PER_BOOK = 5;
const KNOWLEDGE_PER_READ = 3;
const KNOWLEDGE_FINISH_BONUS = 15;

export const BOOKS: ActivityCourse[] = [
  { id: 'slow_growth', tag: '자기계발', name: '천천히 단단해지는 법', icon: '📗', seconds: 12, motion: '밑줄을 그으며 읽는 중', description: '서두르지 않아도 괜찮다는 작은 습관 이야기' },
  { id: 'sea_post', tag: '소설', name: '바다 마을 우체국', icon: '📘', seconds: 12, motion: '다음 장이 궁금해 책장을 넘기는 중', description: '부치지 못한 편지가 도착하는 섬마을 이야기' },
  { id: 'star_science', tag: '과학 교양', name: '별을 세는 밤의 과학', icon: '📙', seconds: 12, motion: '고개를 끄덕이며 읽는 중', description: '밤하늘과 파도에 숨은 과학을 쉽게 풀어요' },
  { id: 'island_kitchen', tag: '에세이', name: '섬 부엌 노트', icon: '📕', seconds: 12, motion: '레시피를 상상하며 읽는 중', description: '제철 재료로 차리는 느긋한 한 끼' },
  { id: 'wave_poems', tag: '시집', name: '파도의 문장들', icon: '📓', seconds: 12, motion: '한 줄씩 소리 내어 읽는 중', description: '짧은 시를 천천히 음미해요' },
];

// ---------------------------------------------------------------- cocktails

export const COCKTAILS: ActivityCourse[] = [
  { id: 'sunset', name: '선셋 오렌지', icon: '🌅', seconds: 12, motion: '쉐킷쉐킷 흔드는 중', description: '노을빛 오렌지에서 체리 레드로', needs: { orange: 2, cherry: 1 }, gradient: ['#ffe29a', '#ffb347', '#ff5e62'] },
  { id: 'mojito', name: '라임 민트 모히토', icon: '🍃', seconds: 12, motion: '민트를 살살 으깨는 중', description: '맑은 연두에서 싱그러운 초록으로', needs: { lime: 2, mint: 1 }, gradient: ['#f4ffe8', '#c6f29a', '#62c46a'] },
  { id: 'pink_lemonade', name: '핑크 레모네이드', icon: '🍓', seconds: 12, motion: '딸기를 갈아 레몬과 섞는 중', description: '레몬 옐로에서 딸기 핑크로', needs: { lemon: 1, strawberry: 2 }, gradient: ['#fff6b8', '#ffc4d0', '#ff7aa2'] },
  { id: 'cherry_blossom', name: '체리 블라썸', icon: '🌸', seconds: 12, motion: '체리 시럽을 천천히 붓는 중', description: '벚꽃 핑크에서 깊은 체리로', needs: { cherry: 2, lemon: 1 }, gradient: ['#ffe3ef', '#ff9cc2', '#b3134a'] },
  { id: 'blue_lagoon', name: '블루 라군', icon: '🏝️', seconds: 14, motion: '얼음 위로 층을 쌓는 중', description: '하늘색에서 에메랄드 바다로', needs: { lime: 1, orange: 1 }, gradient: ['#d9fbff', '#6fe0f0', '#1f9fb8'] },
  { id: 'cucumber_cooler', name: '오이 쿨러', icon: '🥒', seconds: 10, motion: '오이 리본을 감는 중', description: '투명한 민트빛 그라데이션', needs: { cucumber: 1, lime: 1, mint: 1 }, gradient: ['#ffffff', '#d8f8e4', '#8fdcb0'] },
  { id: 'coconut_juice', name: '시원한 코코넛 주스', icon: '🥥', seconds: 10, motion: '코코넛 물을 따르고 과육을 긁는 중', description: '투명한 코코넛 워터에서 밀키한 크림빛으로', needs: { coconut: 1 }, gradient: ['#ffffff', '#f6f1e4', '#e9dcc0'] },
  { id: 'coco_lime', name: '코코 라임 쿨러', icon: '🌴', seconds: 12, motion: '코코넛과 라임을 셰이커에 흔드는 중', description: '크림빛에서 상큼한 라임 그린으로', needs: { coconut: 1, lime: 1, mint: 1 }, gradient: ['#fbf7ea', '#e3f5c9', '#9bd67a'] },
  { id: 'carrot_sunrise', name: '캐롯 선라이즈', icon: '🥕', seconds: 12, motion: '당근 주스를 층층이 붓는 중', description: '복숭아빛에서 진한 코랄로', needs: { carrot: 2, orange: 1 }, gradient: ['#ffe9d1', '#ffb27a', '#f2643c'] },
];

// ---------------------------------------------------------------- meals

export const PICNIC_TABLE_IDS = ['picnic_table_small', 'picnic_table_bistro', 'picnic_table_gingham', 'picnic_table_log'];
export const TABLE_ITEM_IDS = [...PICNIC_TABLE_IDS, 'camping_table'];
const MEALS: ActivityCourse[] = RECIPES.map(r => ({ id: r.id, meal: r.id, name: r.name, icon: r.icon, seconds: 8, motion: CUP_RECIPES.includes(r.id) ? '호호 불며 한 모금씩' : '냠냠 맛있게 먹는 중', description: '' }));

/** The table nearest to `from`, or undefined when the island has none. */
export const SPREAD_MAX = 6;
/** Eat everything set out on a table together: one sit-down meal, extra rest for each extra dish. */
export function eatSpread(prev: GameState, tableId: string): GameState {
  const table = prev.placedItems.find(i => i.id === tableId);
  const spread: string[] = table?.itemState?.spread ?? [];
  if (!table || !spread.length) return prev;
  const first = spread[0];
  const next = startActivity({ ...prev, meals: { ...prev.meals, [first]: (prev.meals?.[first] ?? 0) + 1 } }, 'eat', first, tableId);
  if (next === prev || !next.activityJob) return prev;
  return { ...addRestState(next, (spread.length - 1) * 6), placedItems: next.placedItems.map(i => i.id === tableId ? { ...i, itemState: { ...i.itemState, spread: [], eatingSpread: spread } } : i) };
}
const addRestState = (g: GameState, n: number): GameState => n > 0 ? { ...g, stats: addRest(g, n, Date.now()) } : g;
export function nearestTable(game: GameState, from: [number, number, number]) {
  return game.placedItems
    .filter(i => TABLE_ITEM_IDS.includes(i.itemId))
    .sort((a, b) => Math.hypot(a.position[0] - from[0], a.position[2] - from[2]) - Math.hypot(b.position[0] - from[0], b.position[2] - from[2]))[0];
}

// ---------------------------------------------------------------- nomad work (IT roles)

export interface NomadJob { id: string; name: string; icon: string; vibe: string }
export const NOMAD_JOBS: NomadJob[] = [
  { id: 'frontend', name: '프론트엔드 개발자', icon: '🖥️', vibe: '픽셀과 컴포넌트를 사랑하는 사람' },
  { id: 'backend', name: '백엔드 개발자', icon: '🗄️', vibe: '서버가 조용하면 행복한 사람' },
  { id: 'designer', name: '프로덕트 디자이너', icon: '🎨', vibe: '여백 1px에 진심인 사람' },
  { id: 'pm', name: '프로덕트 매니저', icon: '📋', vibe: '모두를 한 방향으로 모으는 사람' },
  { id: 'data', name: '데이터 분석가', icon: '📊', vibe: '숫자 뒤의 이야기를 찾는 사람' },
  { id: 'ai', name: 'AI 엔지니어', icon: '🤖', vibe: '프롬프트와 에이전트를 길들이는 사람' },
];

/** Three tiers per role: quick / normal / deep work. */
const tier = (job: string, i: number, name: string, icon: string, motion: string, result: string): ActivityCourse => {
  const t = [{ seconds: 10, restCost: 8, pay: 3 }, { seconds: 20, restCost: 15, pay: 7 }, { seconds: 30, restCost: 22, pay: 12 }][i];
  return { id: `${job}_${i}`, tag: job, name, icon, motion, result, description: `🐚 +${t.pay} · 휴식 -${t.restCost}`, ...t };
};
export const NOMAD_TASKS: ActivityCourse[] = [
  tier('frontend', 0, '디자인 QA: 버튼 2px 맞추기', '📐', '개발자도구로 픽셀 재는 중', '✅ 디자이너가 "완벽해요!" 이모지를 남겼어요'),
  tier('frontend', 1, '다크모드에서만 나는 버그 잡기', '🌗', 'CSS 변수 추적하는 중', '🐛 버그 잡았다! 다크모드가 드디어 어두워졌어요'),
  tier('frontend', 2, '레거시 화면 새 프레임워크로 이사', '🚚', '컴포넌트를 하나씩 옮기는 중', '🚀 마이그레이션 완료, 번들 크기 -40%!'),
  tier('backend', 0, '슬로우 쿼리 인덱스 추가', '🐢', 'EXPLAIN 결과 노려보는 중', '⚡ 3초 걸리던 API가 80ms가 됐어요'),
  tier('backend', 1, '온콜 알림 대응 · 핫픽스 배포', '🚨', '로그를 뒤지며 원인 찾는 중', '🧯 장애 해결! 회고 문서는 내일 써요'),
  tier('backend', 2, '거대한 서비스 쪼개기 설계', '🧩', '아키텍처 다이어그램 그리는 중', '🏗️ 설계 리뷰 통과, 팀원들이 박수를 보냈어요'),
  tier('designer', 0, '아이콘 세트 1px 다듬기', '✏️', '베지어 핸들 만지는 중', '✨ 아이콘이 한결 또렷해졌어요'),
  tier('designer', 1, '디자인 시스템 컴포넌트 정리', '🧱', '변수와 토큰 이름 붙이는 중', '📚 이제 누구나 같은 버튼을 써요'),
  tier('designer', 2, '앱 리브랜딩 시안 3종', '🎨', '무드보드와 씨름하는 중', '🌈 B안이 만장일치로 채택됐어요'),
  tier('pm', 0, '15분 스탠드업 진행', '☕', '안건을 빠르게 정리하는 중', '⏱️ 정확히 15분에 끝났어요. 전설이 됐어요'),
  tier('pm', 1, '신규 기능 PRD 작성', '📝', '사용자 스토리 쓰는 중', '📄 PRD 공유 완료, 댓글 23개가 달렸어요'),
  tier('pm', 2, '분기 OKR 정렬 워크숍', '🎯', '우선순위를 줄 세우는 중', '🧭 팀 모두가 같은 방향을 보게 됐어요'),
  tier('data', 0, '대시보드 지표 하나 고치기', '📈', 'SQL 조인 다시 짜는 중', '✅ 숫자가 드디어 맞아요'),
  tier('data', 1, 'A/B 테스트 결과 해석', '🧪', 'p-value와 눈싸움하는 중', '📊 B안 전환율 +12%, 출시 결정!'),
  tier('data', 2, '이탈 예측 모델 학습', '🔮', '피처 엔지니어링 하는 중', '🎯 AUC 0.91 달성, 리텐션 팀이 기뻐해요'),
  tier('ai', 0, '프롬프트 한 줄 다듬기', '💬', '예시를 바꿔 끼우는 중', '🪄 답변 품질이 눈에 띄게 좋아졌어요'),
  tier('ai', 1, 'RAG 검색 파이프라인 튜닝', '🔎', '청크 크기를 실험하는 중', '📚 환각이 줄고 출처가 정확해졌어요'),
  tier('ai', 2, '에이전트 평가셋 돌리기', '🤖', '평가 결과를 분석하는 중', '🏆 성공률 92%! 데모 데이에 발표해요'),
];

// ---------------------------------------------------------------- collections for new activities

const CONSTELLATIONS: CollectionEntry[] = [
  { id: 'star_cross', name: '남십자자리', icon: '✝️', note: '남쪽 하늘의 길잡이 별' },
  { id: 'star_orion', name: '오리온자리', icon: '🏹', note: '허리띠의 세 별이 반짝였어요' },
  { id: 'star_scorpius', name: '전갈자리', icon: '🦂', note: '붉은 안타레스가 심장처럼 빛났어요' },
  { id: 'star_cassiopeia', name: '카시오페이아', icon: '👑', note: 'W 모양을 찾았어요' },
  { id: 'star_dipper', name: '북두칠성', icon: '🥄', note: '국자 모양 일곱 별' },
  { id: 'star_lyra', name: '거문고자리', icon: '🎵', note: '직녀별 베가가 유난히 밝았어요' },
  { id: 'star_milkyway', name: '은하수', icon: '🌌', note: '하늘을 가로지르는 별빛 강' },
  { id: 'star_shooting', name: '별똥별', icon: '🌠', note: '소원을 빌 틈도 없이 지나갔어요' },
];

const FISH: CollectionEntry[] = [
  { id: 'fish_sardine', name: '정어리', icon: '🐟', note: '은빛 비늘이 반짝반짝' },
  { id: 'fish_snapper', name: '붉돔', icon: '🐠', note: '오늘 저녁거리로 딱이에요' },
  { id: 'fish_mackerel', name: '고등어', icon: '🐟', note: '푸른 줄무늬가 멋져요' },
  { id: 'fish_puffer', name: '복어', icon: '🐡', note: '놀라서 빵빵해졌다가 풀어줬어요' },
  { id: 'fish_squid', name: '꼬마 오징어', icon: '🦑', note: '먹물 한 번 뿜고 도망갔어요' },
  { id: 'fish_tuna', name: '참치', icon: '🐟', note: '묵직한 손맛! 반짝이는 은빛 참치예요' },
  { id: 'fish_boot', name: '낡은 장화', icon: '👢', note: '…바다 청소를 했다고 치죠' },
];

export const FISH_CATCH_RATE = 0.45;
export const FISH_LIST = FISH;
/** Fish that can go to the kitchen (the rest are released or thrown away). */
export const EDIBLE_FISH = ['fish_sardine', 'fish_snapper', 'fish_mackerel', 'fish_squid', 'fish_tuna'];

/** Pick a reward id from a weighted list with a pre-rolled number. */
const pick = (ids: string[] = [], roll: number) => ids[Math.min(ids.length - 1, Math.floor(roll * ids.length))];
const addFind = (prev: GameState, id: string) => ({ ...prev.seaFinds, [id]: (prev.seaFinds?.[id] ?? 0) + 1 });
/** Place the avatar `dist` in front of the station, facing it. */
const facing = (station: GameItem, dist: number, y = 0) => {
  const a = station.rotation[1];
  return { position: [station.position[0] + Math.sin(a) * dist, y, station.position[2] + Math.cos(a) * dist] as [number, number, number], rotation: [0, a + Math.PI, 0] as [number, number, number] };
};
export const surfLevel = (game: GameState) => Math.floor((game.skills?.surf ?? 0) / 3) + 1;

// ---------------------------------------------------------------- snacks

const addSnack = (prev: GameState, id: string, n: number) => ({ ...prev.snacks, [id]: (prev.snacks?.[id] ?? 0) + n });
export const BUNGEO_FLAVORS = [
  { id: 'bung_red', name: '팥 붕어빵', icon: '🐟', filling: '#6b2a2a', motion: '팥을 듬뿍 넣는 중' },
  { id: 'bung_cream', name: '슈크림 붕어빵', icon: '🍮', filling: '#f6d77a', motion: '슈크림을 살살 넣는 중' },
  { id: 'bung_choco', name: '초코 붕어빵', icon: '🍫', filling: '#4a2c1a', motion: '초코를 콕콕 넣는 중' },
];
const SNACKS: ActivityCourse[] = [
  { id: 'marshmallow', snack: 'marshmallow', name: '구운 마시멜로', icon: '🍡', seconds: 5, motion: '호호 불어서 냠냠', description: '휴식 +5' },
  { id: 'tteok', snack: 'tteok', name: '꿀 가래떡 꼬치', icon: '🍢', seconds: 6, motion: '조청 콕 찍어서 쫀득쫀득', description: '휴식 +8' },
  { id: 'sweet_potato', snack: 'sweet_potato', name: '군고구마', icon: '🍠', seconds: 7, motion: '호호 껍질 벗기며 한 입', description: '휴식 +8' },
  { id: 'salmon', snack: 'salmon', name: '연어 꼬치구이', icon: '🍣', seconds: 7, motion: '레몬 뿌려서 냠', description: '휴식 +8' },
  ...BUNGEO_FLAVORS.map(f => ({ id: f.id, snack: f.id, name: f.name, icon: f.icon, seconds: 6, motion: '따끈할 때 꼬리부터 냠', description: '휴식 +8' })),
];

// ---------------------------------------------------------------- registry

export const TIMED_ACTIVITIES: TimedActivityDef[] = [
  {
    id: 'snorkel',
    stationItemIds: ['snorkel_spot'],
    pose: 'SNORKEL',
    verb: '스노클링',
    storyEvent: 'snorkeled',
    collectionName: '바다 도감',
    collection: SEA_LIFE,
    courses: [
      { id: 'reef', name: '얕은 산호초 한 바퀴', icon: '🐠', seconds: 15, motion: '산호 사이를 둥둥 떠다니는 중', description: '물안경 너머로 작은 물고기들을 만나요.', finds: ['clownfish', 'clownfish', 'coral', 'coral', 'starfish', 'shell'] },
      { id: 'turtle', name: '바다거북 찾아 떠나기', icon: '🐢', seconds: 25, motion: '조용히 발차기하며 거북이를 찾는 중', description: '조금 더 먼 바다로. 운이 좋으면 거북이를 만나요.', finds: ['turtle', 'turtle', 'ray', 'coral', 'octopus'] },
      { id: 'cove', name: '비밀 바위틈 탐험', icon: '🐙', seconds: 20, motion: '바위틈을 살며시 들여다보는 중', description: '바위 사이 숨은 친구들을 찾아봐요.', finds: ['octopus', 'seahorse', 'seahorse', 'shell', 'starfish'] },
    ],
    placeAvatar: station => {
      const [x, , z] = station.position;
      const len = Math.hypot(x, z);
      // Swim offshore straight out from the island centre past the spot.
      const dir = len > 0.5 ? [x / len, z / len] : [Math.sin(station.rotation[1]), Math.cos(station.rotation[1])];
      return { position: [dir[0] * SWIM_RING, 0, dir[1] * SWIM_RING], rotation: [0, Math.atan2(dir[0], dir[1]), 0] };
    },
    returnAvatar: station => {
      const [x, , z] = station.position;
      const len = Math.hypot(x, z) || 1;
      const back = Math.min(len, ISLAND_RADIUS - 1.5) - 1;
      return [(x / len) * back, 0, (z / len) * back];
    },
    complete: (prev, course, _station, roll, now) => {
      const finds = course.finds ?? [];
      const findId = finds[Math.min(finds.length - 1, Math.floor(roll * finds.length))];
      const found = SEA_LIFE.find(c => c.id === findId);
      const seen = prev.seaFinds ?? {};
      return {
        patch: { seaFinds: { ...seen, [findId]: (seen[findId] ?? 0) + 1 }, stats: addRest(prev, 10, now), shells: getShells(prev) + 1 },
        message: found
          ? `${found.icon} ${found.name}${seen[findId] ? '을(를) 또 만났어요.' : '을(를) 처음 만났어요! 바다 도감에 기록했어요.'} · 휴식 +10 · 🐚 +1`
          : '🤿 즐거운 스노클링이었어요. 휴식 +10 · 🐚 +1',
      };
    },
  },
  {
    id: 'read',
    stationItemIds: ['reading_nook'],
    pose: 'READ',
    verb: '독서',
    storyEvent: 'read',
    courses: BOOKS,
    placeAvatar: station => ({ position: [station.position[0], 0.12, station.position[2]], rotation: [0, station.rotation[1], 0] }),
    returnAvatar: station => inFront(station, 1.3),
    complete: (prev, course) => {
      const progress = prev.bookProgress ?? {};
      const before = progress[course.id] ?? 0;
      const reread = before >= READS_PER_BOOK;
      const after = Math.min(READS_PER_BOOK, before + 1);
      const finished = !reread && after === READS_PER_BOOK;
      const gain = reread ? 1 : KNOWLEDGE_PER_READ + (finished ? KNOWLEDGE_FINISH_BONUS : 0);
      return {
        patch: { bookProgress: { ...progress, [course.id]: after }, stats: addKnowledge(prev, gain) },
        message: finished
          ? `🎉 『${course.name}』 완독! 취미 +${gain}`
          : reread
            ? `${course.icon} 『${course.name}』 다시 읽기 · 취미 +${gain}`
            : `${course.icon} 『${course.name}』 ${after}/${READS_PER_BOOK} 읽었어요 · 취미 +${gain}`,
      };
    },
  },
  {
    id: 'float',
    stationItemIds: ['swim_ring_stand', 'duck_float'],
    pose: 'FLOAT',
    verb: '튜브 놀이',
    storyEvent: 'floated',
    courses: [
      { id: 'drift', name: '둥실둥실 떠다니기', icon: '🛟', seconds: 12, motion: '튜브에 기대 하늘 보는 중', description: '파도에 몸을 맡겨요. 휴식 +20' },
      { id: 'splash', name: '첨벙첨벙 발장구', icon: '💦', seconds: 10, motion: '신나게 발장구 치는 중', description: '물보라를 일으키며 놀아요. 휴식 +12 · 🐚 +1' },
    ],
    placeAvatar: station => offshore(station, ISLAND_RADIUS + 3.8),
    returnAvatar: backToShore,
    complete: (prev, course, _station, _roll, now) => course.id === 'splash'
      ? { patch: { stats: addRest(prev, 12, now), shells: getShells(prev) + 1 }, message: '💦 시원하게 놀았어요! 휴식 +12 · 발밑에서 🐚 +1' }
      : { patch: { stats: addRest(prev, 20, now) }, message: '🛟 둥실둥실, 마음까지 가벼워졌어요 · 휴식 +20' },
  },
  {
    id: 'nap',
    stationItemIds: ['palm_hammock'],
    pose: 'NAP',
    verb: '해먹 낮잠',
    storyEvent: 'rested',
    courses: [
      { id: 'short', name: '살랑살랑 토막잠', icon: '😴', seconds: 12, motion: '바람에 흔들리며 꾸벅꾸벅', description: '휴식 +25' },
      { id: 'long', name: '파도 소리 들으며 푹 자기', icon: '💤', seconds: 25, motion: 'Zzz… 깊은 낮잠 중', description: '휴식 +50' },
    ],
    placeAvatar: station => {
      // Lie along the hammock: feet at the +x end, head toward -x.
      const a = station.rotation[1];
      // Feet at +0.72; with the body tilted head-up by 0.2 rad, back, feet and head (on the
      // cushion at -0.36) all stay just above the fabric (bottom y≈0.5 in the middle).
      return { position: [station.position[0] + Math.cos(a) * 0.72, 0.6, station.position[2] - Math.sin(a) * 0.72], rotation: [0, a + Math.PI / 2, 0] };
    },
    returnAvatar: station => inFront(station, 1.4),
    complete: (prev, course, _s, _r, now) => ({ patch: { stats: addRest(prev, course.id === 'long' ? 50 : 25, now) }, message: course.id === 'long' ? '💤 개운하게 푹 잤어요 · 휴식 +50' : '😴 짧지만 달콤한 낮잠 · 휴식 +25' }),
  },
  {
    id: 'roast',
    stationItemIds: ['campfire'],
    pose: 'ROAST',
    verb: '모닥불 꼬치구이',
    storyEvent: 'roasted',
    courses: [
      { id: 'golden', name: '마시멜로 노릇노릇 굽기', icon: '🍡', seconds: 8, motion: '꼬치를 천천히 돌리는 중', description: '마시멜로 4개 꼬치. 실패 없는 황금빛. 휴식 +12' },
      { id: 'brave', name: '마시멜로 겉바속촉 도전', icon: '🔥', seconds: 14, motion: '불에 가까이… 조심조심', description: '성공하면 최고의 맛! 가끔 타요. 휴식 +25' },
      { id: 'tteok', name: '가래떡 꼬치 굽기', icon: '🍢', seconds: 10, motion: '말랑한 가래떡을 돌려가며 굽는 중', description: '겉은 바삭 속은 쫀득, 조청 찍어 먹기. 휴식 +14' },
      { id: 'sweet_potato', name: '고구마 구이', icon: '🍠', seconds: 14, motion: '호일에 싼 고구마를 굴리는 중', description: '꿀처럼 달콤한 군고구마. 휴식 +16' },
      { id: 'salmon', name: '연어 꼬치구이', icon: '🍣', seconds: 12, motion: '연어 기름이 지글지글', description: '레몬 한 조각 곁들인 연어 꼬치. 휴식 +16' },
    ],
    // Seated on the ground: avatar y = seat height - hip height (0.34).
    placeAvatar: station => facing(station, 1.05, -0.29),
    returnAvatar: station => inFront(station, 1.6),
    complete: (prev, course, _s, roll, now) => {
      if (course.id === 'brave' && roll < 0.3) return { patch: { stats: addRest(prev, 8, now) }, message: '🔥 앗, 까맣게 탔어요… 그래도 웃음이 났어요 · 휴식 +8' };
      if (course.id === 'tteok' || course.id === 'sweet_potato' || course.id === 'salmon') {
        const gain = course.id === 'tteok' ? 14 : 16;
        const line = ({ tteok: '🍢 노릇노릇 가래떡 완성! 조청 찍어 먹어요', sweet_potato: '🍠 껍질이 터질 만큼 잘 익었어요! 호호 불어 먹어요', salmon: '🍣 연어가 지글지글 맛있게 구워졌어요!' } as Record<string, string>)[course.id];
        return { patch: { stats: addRest(prev, gain, now), snacks: addSnack(prev, course.id, 1) }, message: `${line} · 휴식 +${gain}`, next: { activityId: 'snack', courseId: course.id } };
      }
      // Roasted well: straight into eating it.
      return {
        patch: { stats: addRest(prev, course.id === 'brave' ? 25 : 12, now), snacks: addSnack(prev, 'marshmallow', 1) },
        message: course.id === 'brave' ? '🍡 겉은 바삭, 속은 쫀득! 호호 불어서 냠 · 휴식 +25' : '🍡 황금빛으로 구워졌어요! 호호 불어서 냠 · 휴식 +12',
        next: { activityId: 'snack', courseId: 'marshmallow' },
      };
    },
  },
  {
    id: 'sunset',
    stationItemIds: ['coastal_bench'],
    pose: 'SIT',
    verb: '노을 바라보기',
    storyEvent: 'sunsetRest',
    courses: [
      { id: 'watch', name: '노을이 질 때까지 바라보기', icon: '🌅', seconds: 15, motion: '하늘이 물드는 걸 바라보는 중', description: '노을·분홍 하늘 시간에만 · 휴식 +30', onlyTimes: [TimeOfDay.SUNSET, TimeOfDay.PINK] },
      { id: 'rest', name: '벤치에 앉아 바다 보기', icon: '🪑', seconds: 10, motion: '파도 소리를 듣는 중', description: '언제든 · 휴식 +12' },
    ],
    placeAvatar: station => ({ position: [station.position[0], 0.12, station.position[2]], rotation: [0, station.rotation[1], 0] }),
    returnAvatar: station => inFront(station, 1.2),
    complete: (prev, c, _s, _r, now) => c.id === 'rest'
      ? { patch: { stats: addRest(prev, 12, now) }, message: '🪑 파도 소리에 마음이 잔잔해졌어요 · 휴식 +12' }
      : { patch: { stats: addRest(prev, 30, now) }, message: '🌅 오늘의 노을을 마음에 담았어요 · 휴식 +30' },
  },
  {
    id: 'stars',
    stationItemIds: ['star_blanket'],
    pose: 'LIE',
    verb: '별 보기',
    storyEvent: 'stargazed',
    collectionName: '별자리 도감',
    collection: CONSTELLATIONS,
    courses: [
      { id: 'look', name: '누워서 별자리 찾기', icon: '✨', seconds: 15, motion: '손가락으로 별을 이어보는 중', description: '밤에만 · 휴식 +20', onlyTimes: [TimeOfDay.NIGHT, TimeOfDay.DAWN], finds: CONSTELLATIONS.map(c => c.id) },
    ],
    // Lying with the head (≈1.08 from the feet) on the pillow at local z -0.53.
    placeAvatar: station => ({ position: [station.position[0], 0.17, station.position[2] + 0.55], rotation: [0, 0, 0] }),
    returnAvatar: station => inFront(station, 1.5),
    complete: (prev, course, _s, roll, now) => {
      const id = pick(course.finds, roll);
      const c = CONSTELLATIONS.find(x => x.id === id);
      return { patch: { seaFinds: addFind(prev, id), stats: addRest(prev, 20, now) }, message: `${c?.icon ?? '✨'} ${c?.name ?? '별'}${prev.seaFinds?.[id] ? '을(를) 또 찾았어요' : '을(를) 처음 찾았어요! 별자리 도감에 기록'} · 휴식 +20` };
    },
  },
  {
    id: 'fish',
    stationItemIds: ['fishing_spot'],
    pose: 'FISH',
    verb: '낚시',
    storyEvent: 'fished',
    collectionName: '물고기 도감',
    collection: FISH,
    courses: [
      { id: 'cast', name: '찌 바라보며 기다리기', icon: '🎣', seconds: 14, motion: '찌가 움직이길 기다리는 중', description: '두 번에 한 번쯤 잡혀요 · 잡은 물고기는 보관함에 · 휴식 +12', finds: ['fish_tuna', 'fish_sardine', 'fish_sardine', 'fish_snapper', 'fish_mackerel', 'fish_mackerel', 'fish_puffer', 'fish_squid', 'fish_boot'] },
      { id: 'deep', name: '먼 바다로 참치 낚시', icon: '🐟', seconds: 20, motion: '낚싯줄을 길게 던지고 버티는 중', description: '큰 물고기가 잘 잡혀요 · 참치를 노려봐요 · 휴식 +12', finds: ['fish_tuna', 'fish_tuna', 'fish_mackerel', 'fish_snapper'] },
    ],
    placeAvatar: station => {
      // Sit at the seaward end of the little deck, facing the sea (+z of the deck).
      const a = station.rotation[1];
      return { position: [station.position[0] + Math.sin(a) * 0.9, -0.18, station.position[2] + Math.cos(a) * 0.9], rotation: [0, a, 0] };
    },
    returnAvatar: station => inFront(station, -1.2),
    complete: (prev, course, _s, roll, now) => {
      // About 45% of casts catch something; the rest are a gentle miss.
      if (roll >= FISH_CATCH_RATE) {
        return { patch: { stats: addRest(prev, 8, now) }, message: ['🎣 찌가 살짝 흔들렸지만… 놓쳤어요', '🌊 오늘은 물고기들이 수줍은가 봐요', '🎣 미끼만 쏙 먹고 도망갔어요'][Math.floor((roll - FISH_CATCH_RATE) / (1 - FISH_CATCH_RATE) * 3) % 3] + ' · 휴식 +8' };
      }
      const id = pick(course.finds, roll / FISH_CATCH_RATE);
      const f = FISH.find(x => x.id === id);
      return {
        patch: { fishBox: { ...prev.fishBox, [id]: (prev.fishBox?.[id] ?? 0) + 1 }, seaFinds: addFind(prev, id), stats: addRest(prev, 12, now) },
        message: `${f?.icon ?? '🐟'} ${f?.name ?? '물고기'}을(를) 낚았어요! 보관함에 넣었어요 · 휴식 +12`,
      };
    },
  },
  {
    id: 'surf',
    stationItemIds: ['surfboard_rack', 'surfboard'],
    pose: 'SURF',
    verb: '서핑',
    storyEvent: 'surfed',
    courses: [
      { id: 'small', name: '잔잔한 파도 타기', icon: '🌊', seconds: 10, motion: '중심을 잡는 중', description: '쉬운 파도 · 성공 시 휴식 +12 · 🐚 +1' },
      { id: 'big', name: '큰 파도에 도전', icon: '🏄', seconds: 18, motion: '파도 위를 미끄러지는 중!', description: '레벨이 오를수록 성공률 UP · 성공 시 휴식 +20 · 🐚 +3' },
    ],
    placeAvatar: station => offshore(station, ISLAND_RADIUS + 3),
    returnAvatar: backToShore,
    complete: (prev, course, _s, roll, now) => {
      const lvl = surfLevel(prev);
      const chance = Math.min(0.95, (course.id === 'small' ? 0.75 : 0.4) + lvl * 0.08);
      const skills = { ...prev.skills, surf: (prev.skills?.surf ?? 0) + (roll < chance ? 1 : 0.5) };
      if (roll >= chance) return { patch: { skills, stats: addRest(prev, 5, now) }, message: '💦 와이프아웃! 물을 잔뜩 먹었지만 조금 늘었어요 · 휴식 +5' };
      const big = course.id === 'big';
      return { patch: { skills, stats: addRest(prev, big ? 20 : 12, now), shells: getShells(prev) + (big ? 3 : 1) }, message: `🏄 ${big ? '큰 파도를 끝까지 탔어요!' : '부드럽게 파도를 탔어요'} · 휴식 +${big ? 20 : 12} · 🐚 +${big ? 3 : 1}` };
    },
  },
  {
    id: 'weave',
    stationItemIds: ['flower_bowl'],
    pose: 'WEAVE',
    verb: '꽃 목걸이 만들기',
    storyEvent: 'wove',
    courses: [
      { id: 'lei', name: '프랑지파니 레이 엮기', icon: '🌺', seconds: 14, motion: '꽃을 한 송이씩 엮는 중', description: '완성하면 목에 걸어요 · 휴식 +15' },
    ],
    placeAvatar: station => facing(station, 0.8, -0.29),
    returnAvatar: station => inFront(station, 1.3),
    complete: (prev, _c, _s, _r, now) => ({
      patch: { stats: addRest(prev, 15, now), avatar: { ...prev.avatar, accessories: prev.avatar.accessories.includes('FLOWER_LEI') ? prev.avatar.accessories : [...prev.avatar.accessories, 'FLOWER_LEI'] } },
      message: '🌺 향긋한 꽃 목걸이 완성! 목에 걸었어요 · 휴식 +15',
    }),
  },
  {
    id: 'letter',
    stationItemIds: ['mailbox'],
    pose: 'WRITE',
    verb: '편지 쓰기',
    storyEvent: 'wroteLetter',
    courses: [
      { id: 'bottle', name: '한 줄 편지 써서 유리병에 띄우기', icon: '💌', seconds: 12, motion: '한 글자씩 꾹꾹 눌러 쓰는 중', description: '오늘의 좋은 일 한 가지 · 휴식 +15' },
    ],
    placeAvatar: station => facing(station, 0.7),
    returnAvatar: station => inFront(station, 1.3),
    complete: (prev, _c, _s, _r, now) => ({
      patch: { stats: addRest(prev, 15, now), letters: [{ text: prev.letterDraft?.trim() || '오늘도 잘 쉬었다.', at: now }, ...(prev.letters ?? [])].slice(0, 30), letterDraft: '' },
      message: '💌 편지를 유리병에 담아 바다로 띄웠어요 · 휴식 +15',
    }),
  },
  {
    id: 'meditate',
    stationItemIds: ['singing_bowl'],
    pose: 'MEDITATE',
    verb: '명상',
    storyEvent: 'meditated',
    courses: [
      { id: 'breath', name: '싱잉볼 호흡 명상', icon: '🔔', seconds: 30, motion: '들이쉬고… 내쉬고…', description: '종소리에 맞춰 천천히 숨 쉬어요 · 휴식 +35' },
    ],
    placeAvatar: station => facing(station, 0.75),
    returnAvatar: station => inFront(station, 1.4),
    complete: (prev, _c, _s, _r, now) => ({ patch: { stats: addRest(prev, 35, now) }, message: '🔔 마음이 고요해졌어요 · 휴식 +35' }),
  },
  {
    id: 'bungeo',
    stationItemIds: ['bungeoppang_cart'],
    pose: 'GRILL',
    verb: '붕어빵 굽기',
    storyEvent: 'bungeo',
    courses: BUNGEO_FLAVORS.map(f => ({ id: f.id, name: f.name, icon: f.icon, seconds: f.id === 'bung_choco' ? 12 : 10, motion: `반죽 붓고 ${f.motion} · 뒤집기!`, description: '3마리 구워서 하나는 바로 먹어요' })),
    // Baker stands behind the cart (-z side), facing the customer side.
    placeAvatar: station => {
      const a = station.rotation[1];
      return { position: [station.position[0] - Math.sin(a) * 0.62, 0, station.position[2] - Math.cos(a) * 0.62], rotation: [0, a, 0] };
    },
    returnAvatar: station => inFront(station, 1.2),
    complete: (prev, course) => ({
      patch: { snacks: addSnack(prev, course.id, 3) },
      message: `${course.icon} 바삭한 ${course.name} 3마리 완성! 하나는 바로 냠`,
      next: { activityId: 'snack', courseId: course.id },
    }),
  },
  {
    id: 'yoga',
    stationItemIds: ['yoga_mat'],
    pose: 'YOGA',
    verb: '요가',
    storyEvent: 'rested',
    courses: [
      { id: 'flow', name: '세 가지 자세 흐름', icon: '🧘', seconds: 10, motion: '나무 → 전사 → 앞으로 숙이기', description: '나무 자세, 전사 자세, 앞으로 숙이기를 번갈아 해요. 휴식 +15' },
      { id: 'roll_back', name: '폼롤러 등 풀기', icon: '🧻', seconds: 10, motion: '으으— 시원해… 등을 데굴데굴', description: '뭉친 등과 어깨를 폼롤러로 풀어요. 휴식 +14', pose: 'ROLL' },
      { id: 'roll_calf', name: '폼롤러 종아리 풀기', icon: '🦵', seconds: 10, motion: '종아리를 앞뒤로 굴리는 중', description: '하루 종일 걸은 다리를 풀어요. 휴식 +12', pose: 'ROLL' },
    ],
    placeAvatar: station => ({ position: [station.position[0], 0, station.position[2]], rotation: [0, station.rotation[1], 0] }),
    returnAvatar: station => inFront(station, 1.2),
    complete: (prev, course, _station, _roll, now) => course.id === 'flow'
      ? { patch: { stats: addRest(prev, 15, now) }, message: '🧘 몸이 한결 가벼워졌어요 · 휴식 +15' }
      : { patch: { stats: addRest(prev, course.id === 'roll_back' ? 14 : 12, now) }, message: course.id === 'roll_back' ? '🧻 우두둑— 등이 시원하게 풀렸어요 · 휴식 +14' : '🦵 다리가 가뿐해졌어요 · 휴식 +12' },
  },
  {
    id: 'work',
    stationItemIds: ['nomad_desk'],
    pose: 'WORK',
    verb: '노마드 워크',
    storyEvent: 'worked',
    courses: NOMAD_TASKS,
    placeAvatar: station => {
      const a = station.rotation[1];
      // Chair sits 0.55 behind the desk, facing it.
      return { position: [station.position[0] - Math.sin(a) * 0.55, 0.1, station.position[2] - Math.cos(a) * 0.55], rotation: [0, a, 0] };
    },
    returnAvatar: station => inFront(station, -1.4),
    complete: (prev, course, _station, _roll, now) => {
      const pay = course.pay ?? 3;
      return { patch: { shells: getShells(prev) + pay, stats: spendRest(prev, course.restCost ?? 0, now) }, message: `${course.result ?? `💻 ${course.name} 완료!`} · 🐚 +${pay} · 휴식 -${course.restCost ?? 0}` };
    },
  },
  {
    id: 'mix',
    stationItemIds: ['cocktail_bar'],
    pose: 'MIX',
    verb: '칵테일 만들기',
    storyEvent: 'mixed',
    courses: COCKTAILS,
    placeAvatar: station => {
      const a = station.rotation[1];
      // Bartender stands behind the counter (-z side), facing the guest side.
      return { position: [station.position[0] - Math.sin(a) * 0.6, 0, station.position[2] - Math.cos(a) * 0.6], rotation: [0, a, 0] };
    },
    returnAvatar: station => inFront(station, 1.3),
    complete: (prev, course) => ({
      patch: { drinks: { ...prev.drinks, [course.id]: (prev.drinks?.[course.id] ?? 0) + 1 }, placedItems: prev.placedItems.map(i => i.id === prev.activityJob?.stationId ? { ...i, itemState: { ...i.itemState, drink: course.id } } : i) },
      message: `${course.icon} ${course.name} 완성! 칵테일 바에서 마실 수 있어요.`,
    }),
  },
  {
    id: 'eat',
    // Started from the kitchen menu with a table (or the kitchen itself) as the station.
    stationItemIds: [...TABLE_ITEM_IDS, 'outdoor_kitchen'],
    pose: 'EAT',
    verb: '식사',
    courses: MEALS,
    placeAvatar: station => {
      const a = station.rotation[1];
      if (station.itemId === 'outdoor_kitchen') {
        // Kitchen island: sit on the middle bar stool at the back overhang, facing the counter.
        return local(station, -0.15, -0.98, 0);
      }
      // Picnic table benches sit 0.8 from the centre (seat top 0.34, matching the seated pose).
      const depth = PICNIC_TABLE_IDS.includes(station.itemId) ? 0.8 : 0.7;
      return { position: [station.position[0] - Math.sin(a) * depth, 0, station.position[2] - Math.cos(a) * depth], rotation: [0, a, 0] };
    },
    returnAvatar: station => inFront(station, station.itemId === 'outdoor_kitchen' ? -1.8 : -1.5),
    complete: (prev, course, _station, _roll, now) => ({
      patch: { stats: addRest(prev, 10, now), storyEvents: { ...prev.storyEvents, ...(course.id === 'drip' ? { coffee: true } : CUP_RECIPES.includes(course.id) ? {} : { dinner: true }) } },
      message: `${course.icon} ${course.name}, 천천히 맛있게 먹었어요 · 휴식 +10`,
    }),
  },
  {
    id: 'sip',
    // Listed after 'mix' so tapping the bar opens the mixing menu; started from its "마시기" buttons.
    stationItemIds: ['cocktail_bar'],
    pose: 'EAT',
    verb: '칵테일 타임',
    storyEvent: 'sipped',
    courses: COCKTAILS.map(c => ({ ...c, needs: undefined, drink: c.id, seconds: 8, motion: '한 모금씩 음미하는 중' })),
    placeAvatar: station => {
      const a = station.rotation[1];
      // Guest stool on the +z side (seat top 0.51), facing the counter.
      const side = Math.sin(a + Math.PI / 2) * 0.5, sideZ = Math.cos(a + Math.PI / 2) * 0.5;
      return { position: [station.position[0] + Math.sin(a) * 0.75 + side, 0.17, station.position[2] + Math.cos(a) * 0.75 + sideZ], rotation: [0, a + Math.PI, 0] };
    },
    returnAvatar: station => inFront(station, 1.6),
    complete: (prev, course, _station, _roll, now) => ({ patch: { stats: addRest(prev, 12, now) }, message: `${course.icon} ${course.name}, 노을빛처럼 달콤했어요 · 휴식 +12` }),
  },
  {
    id: 'soda',
    stationItemIds: ['soda_cooler'],
    pose: 'ACT',
    verb: '병소다 마시기',
    storyEvent: 'sipped',
    courses: SODAS.map(s => ({ id: s.id, name: s.name, icon: s.icon, seconds: 7, motion: '뚜껑을 따고 꿀꺽꿀꺽', description: '얼음에 꽂혀 있던 시원한 병소다 · 휴식 +8' })),
    placeAvatar: station => {
      const a = station.rotation[1];
      return { position: [station.position[0] + Math.sin(a) * 0.75, 0, station.position[2] + Math.cos(a) * 0.75], rotation: [0, a + Math.PI, 0] };
    },
    returnAvatar: station => inFront(station, 1.3),
    complete: (prev, course, _s, _r, now) => ({ patch: { stats: addRest(prev, 8, now) }, message: `${course.icon} ${course.name} 한 병 원샷! 톡 쏘고 달콤해요 · 휴식 +8` }),
  },
  {
    id: 'icebox',
    stationItemIds: ['ice_box'],
    pose: 'ACT',
    verb: '시원한 음료 꺼내 마시기',
    storyEvent: 'sipped',
    courses: ICEBOX_DRINKS.map(d => ({ id: d.id, name: d.name, icon: d.icon, seconds: 6, motion: '얼음 사이에서 꺼내 꿀꺽꿀꺽', description: '휴식 +8' })),
    placeAvatar: station => {
      const a = station.rotation[1];
      return { position: [station.position[0] + Math.sin(a) * 0.8, 0, station.position[2] + Math.cos(a) * 0.8], rotation: [0, a + Math.PI, 0] };
    },
    returnAvatar: station => inFront(station, 1.3),
    complete: (prev, course, _s, _r, now) => ({ patch: { stats: addRest(prev, 8, now) }, message: `${course.icon} 얼음장처럼 시원한 ${course.name}! · 휴식 +8` }),
  },
  {
    id: 'soak',
    stationItemIds: ['japanese_onsen', 'nordic_sauna', 'sauna_barrel', 'sauna_smoke', 'sauna_sento', 'sauna_kiln', 'beach_pool', 'blue_lagoon', 'onsen_hinoki', 'onsen_rock_pool', 'onsen_milky', 'onsen_yuzu', 'onsen_foot', 'onsen_greentea', 'onsen_sakura', 'onsen_lavender', 'onsen_rose'],
    pose: 'SIT',
    verb: '휴식',
    storyEvent: 'rested',
    courses: [
      { id: 'short', name: '잠깐 몸 녹이기', icon: '♨️', seconds: 10, motion: '따뜻함에 어깨가 풀리는 중', description: '휴식 +20' },
      { id: 'long', name: '푹 쉬고 나오기', icon: '🧖', seconds: 20, motion: '눈을 감고 깊게 숨 쉬는 중', description: '휴식 +45' },
      { id: 'loyly', name: '로울리: 달군 돌에 물 붓기', icon: '💨', seconds: 15, motion: '국자로 물을 끼얹는 중 · 치익!', description: '핀란드식 증기 목욕. 휴식 +55', onlyAt: ['nordic_sauna', 'sauna_barrel', 'sauna_smoke'], pose: 'LOYLY' },
    ],
    placeAvatar: station => {
      if (station.itemId === 'onsen_foot') {
        // On the low bench (seat top 0.36 → y 0.02), feet hanging down into the trough in front.
        const a = station.rotation[1];
        return { position: [station.position[0] - Math.sin(a) * 0.45, 0.02, station.position[2] - Math.cos(a) * 0.45], rotation: [0, a, 0] };
      }
      // Seat height so the water comes up to the chest in each bath.
      const y = ({ beach_pool: -0.35, nordic_sauna: 0.22, sauna_barrel: 0.22, sauna_smoke: 0.22, sauna_sento: 0.22, sauna_kiln: 0.1, onsen_hinoki: 0.02, onsen_yuzu: 0.05, onsen_greentea: 0.05, onsen_sakura: 0.05, onsen_lavender: 0.05, onsen_rose: 0.05, onsen_rock_pool: -0.14 } as Record<string, number>)[station.itemId] ?? -0.1;
      return { position: [station.position[0], y * saunaScale(station), station.position[2]], rotation: [0, station.rotation[1], 0] };
    },
    returnAvatar: station => inFront(station, saunaScale(station) * (({ beach_pool: 2.6, nordic_sauna: 2.1, sauna_barrel: 2.3, sauna_smoke: 2.4, sauna_sento: 2.2, sauna_kiln: 2.0, blue_lagoon: 2.8, onsen_rock_pool: 2.6, onsen_hinoki: 1.8, onsen_yuzu: 1.6, onsen_greentea: 1.6, onsen_sakura: 1.6, onsen_lavender: 1.6, onsen_rose: 1.6, onsen_foot: 0.9 } as Record<string, number>)[station.itemId] ?? 2)),
    complete: (prev, course, station, _roll, now) => {
      if (course.id === 'loyly') return { patch: { stats: addRest(prev, 55, now) }, message: '💨 치이익— 뜨끈한 증기에 온몸이 풀렸어요 · 휴식 +55' };
      const gain = course.id === 'long' ? 45 : 20;
      const place = ({ beach_pool: '🏊 바다가 보이는 인피니티 풀', nordic_sauna: '🧖 개운한 사우나', sauna_barrel: '🛢️ 동그란 배럴 사우나에서 땀 쭉', sauna_smoke: '🌫️ 은은한 훈연 향 스모크 사우나', sauna_sento: '♨️ 사우나 → 냉탕 → 외기욕, 완벽하게 정돈됐어요', sauna_kiln: '🔥 뜨끈한 숯가마에서 지지고 나왔어요', blue_lagoon: '🩵 우윳빛 블루라군', onsen_hinoki: '🪵 은은한 히노키 향 노천탕', onsen_rock_pool: '🪨 물소리 가득한 암반 온천', onsen_milky: '🥛 매끈매끈 유황 온천', onsen_yuzu: '🍋 상큼한 유자탕', onsen_greentea: '🍵 쌉싸름하고 향긋한 녹차탕', onsen_sakura: '🌸 꽃잎 동동 벚꽃탕', onsen_lavender: '💜 마음이 차분해지는 라벤더탕', onsen_rose: '🌹 로맨틱한 장미 꽃잎탕', onsen_foot: '🦶 발끝까지 따뜻한 족욕' } as Record<string, string>)[station?.itemId ?? ''] ?? '♨️ 따끈한 온천';
      return { patch: { stats: addRest(prev, gain, now) }, message: `${place} · 휴식 +${gain}` };
    },
  },
];

/** Ukulele songs: chord progression (played by UkuleleAudio) and tempo in beats per minute. */
export const UKE_SONGS = [
  { id: 'aloha', name: '알로하 스트럼', icon: '🌺', seconds: 12, bpm: 112, chords: ['C', 'G', 'Am', 'F'], motion: '다운-다운-업-업-다운-업' },
  { id: 'lullaby', name: '바다 자장가', icon: '🌙', seconds: 15, bpm: 72, chords: ['C', 'Am', 'F', 'G'], motion: '파도 소리에 맞춰 천천히' },
  { id: 'camp', name: '신나는 캠프송', icon: '🔥', seconds: 12, bpm: 132, chords: ['G', 'D', 'Em', 'C'], motion: '발 구르며 신나게' },
];

TIMED_ACTIVITIES.push({
  id: 'uke',
  stationItemIds: ['ukulele_stool'],
  pose: 'UKE',
  verb: '우쿨렐레 연주',
  storyEvent: 'ukulele',
  courses: UKE_SONGS.map(s => ({ id: s.id, name: s.name, icon: s.icon, seconds: s.seconds, motion: s.motion, description: `${s.chords.join(' – ')} · 휴식 +20` })),
  // Sit on the stool (seat top 0.46 → avatar y 0.12), facing out (+z).
  placeAvatar: station => ({ position: [station.position[0], 0.12, station.position[2]], rotation: [0, station.rotation[1], 0] }),
  returnAvatar: station => inFront(station, 1.2),
  complete: (prev, course, _s, _r, now) => {
    const friends = prev.partners.length;
    return {
      patch: { stats: addRest(prev, 20, now), ...(friends ? { friendship: Object.fromEntries(prev.partners.map(p => [p.id, (prev.friendship?.[p.id] ?? 0) + 1])) } : {}) },
      message: `${course.icon} ${course.name} 연주 끝!${friends ? ' 친구들이 박수를 쳐줬어요 👏 우정 +1' : ''} · 휴식 +20`,
    };
  },
});

/**
 * Quick interactions for props that had no reaction. One course per prop (course id = item id).
 * `kind` drives the 'ACT' pose animation; SIT / LIE / COOK reuse existing poses.
 */
export interface QuickAction { label: string; icon: string; seconds: number; pose: PoseType; kind?: string; dist: number; y?: number; /** Sit in the item facing the same way it does (chairs), instead of facing it. */ sitIn?: boolean; rest: number; shells?: number; gives?: Record<string, number>; message: string }
export const QUICK_ACTIONS: Record<string, QuickAction> = {
  ocean_swing: { label: '바다 그네 타기', icon: '🌊', seconds: 10, pose: 'SIT', dist: 0, y: 0.18, sitIn: true, rest: 14, message: '🌊 발끝에 파도가 찰랑, 그네가 살랑 — 길리 섬 기분 그대로' },
  tree_palm: { label: '코코넛 따기', icon: '🥥', seconds: 6, pose: 'ACT', kind: 'shake', dist: 0.6, rest: 4, gives: { coconut: 2 }, message: '🥥 야자수를 흔들었더니 코코넛 두 개가 툭! 칵테일 바에서 주스로 만들 수 있어요' },
  tree_twin_palm: { label: '코코넛 따기', icon: '🥥', seconds: 6, pose: 'ACT', kind: 'shake', dist: 0.7, rest: 4, gives: { coconut: 2 }, message: '🥥 코코넛 두 개를 땄어요! 칵테일 바에서 주스로 만들 수 있어요' },
  egg_swing_chair: { label: '행잉 체어에 쏙 앉기', icon: '🪺', seconds: 10, pose: 'SIT', dist: 0.05, y: 0.62, sitIn: true, rest: 12, message: '🪺 살랑살랑 흔들리며 바다 바람을 느꼈어요' },
  beach_cabana: { label: '카바나에서 낮잠', icon: '⛱️', seconds: 12, pose: 'SIT', dist: 0.1, y: 0.2, sitIn: true, rest: 16, message: '⛱️ 커튼 사이로 바람이 솔솔, 꿀같은 휴식' },
  twin_hammock: { label: '해먹에서 흔들흔들', icon: '🌴', seconds: 10, pose: 'SIT', dist: 0.9, y: 0.55, sitIn: true, rest: 14, message: '🌴 야자수 그늘 아래 해먹, 완벽한 오후' },
  resort_parasol: { label: '파라솔 아래 선베드에 앉기', icon: '🏖️', seconds: 10, pose: 'SIT', dist: 0.3, y: 0.2, sitIn: true, rest: 12, message: '🏖️ 하얀 파라솔 아래, 투몬 비치 기분' },
  foot_wash: { label: '발에 묻은 모래 씻기', icon: '🚰', seconds: 5, pose: 'ACT', kind: 'shower', dist: 0.45, rest: 5, message: '🚰 발가락 사이 모래까지 깨끗!' },
  bbq_grill: { label: '바베큐 꼬치 굽기', icon: '🍖', seconds: 12, pose: 'ACT', kind: 'shake', dist: 0.95, rest: 14, message: '🍖 지글지글 꼬치랑 소시지, 옥수수까지 노릇노릇! 야외에서 먹으니 꿀맛' },
  rocky_point: { label: '바위곶에서 바다 바라보기', icon: '🪨', seconds: 8, pose: 'IDLE', dist: 1.6, rest: 8, message: '🪨 끝없이 펼쳐진 에메랄드 바다… 마음이 탁 트여요' },
  beach_shower: { label: '시원하게 샤워하기', icon: '🚿', seconds: 7, pose: 'ACT', kind: 'shower', dist: 0.42, rest: 10, message: '🚿 소금기를 씻어내고 개운해졌어요' },
  lifeguard_tower: { label: '바다 멀리 바라보기', icon: '🛟', seconds: 7, pose: 'ACT', kind: 'look', dist: 1.3, rest: 6, message: '🛟 저 멀리 돌고래가 보였어요!' },
  striped_parasol: { label: '파라솔 그늘에서 쉬기', icon: '⛱️', seconds: 10, pose: 'SIT', dist: 0.5, rest: 12, message: '⛱️ 시원한 그늘에서 한숨 돌렸어요' },
  bali_parasol: { label: '파라솔 아래서 쉬기', icon: '⛱️', seconds: 10, pose: 'SIT', dist: 0.5, rest: 12, message: '⛱️ 바람이 살랑, 기분 좋은 그늘이에요' },
  bali_daybed: { label: '데이베드에 누워 낮잠', icon: '🛋️', seconds: 12, pose: 'NAP', dist: 0, rest: 18, message: '🛋️ 푹신한 데이베드에서 늘어지게 쉬었어요' },
  outrigger_canoe: { label: '카누에 앉아 보기', icon: '🛶', seconds: 8, pose: 'SIT', dist: 0, y: 0.05, sitIn: true, rest: 8, message: '🛶 노를 저어 바다로 나가는 상상을 했어요' },
  camping_chair: { label: '캠핑 의자에 앉기', icon: '🪑', seconds: 8, pose: 'SIT', dist: 0.04, y: 0.1, sitIn: true, rest: 8, message: '🪑 느긋하게 기대앉았어요' },
  xmas_sleigh: { label: '썰매에 타 보기', icon: '🛷', seconds: 8, pose: 'SIT', dist: 0, y: 0.28, sitIn: true, rest: 8, message: '🛷 루돌프, 출발! 기분만큼은 하늘을 날아요' },
  pond: { label: '잉어에게 밥 주기', icon: '🐟', seconds: 8, pose: 'ACT', kind: 'crouch', dist: 1.7, rest: 8, message: '🐟 잉어들이 뻐끔뻐끔 모여들었어요' },
  sandcastle: { label: '모래성 쌓기', icon: '🏰', seconds: 10, pose: 'ACT', kind: 'crouch', dist: 0.8, rest: 10, message: '🏰 탑을 하나 더 올렸어요!' },
  teddy_bear: { label: '꼭 안아주기', icon: '🧸', seconds: 6, pose: 'ACT', kind: 'hug', dist: 0.45, rest: 8, message: '🧸 포근해서 마음이 말랑해졌어요' },
  snowman: { label: '눈사람 꼭 안아주기', icon: '☃️', seconds: 6, pose: 'ACT', kind: 'hug', dist: 0.55, rest: 6, message: '☃️ 차갑지만 웃음이 나요' },
  snow_pile: { label: '눈 뭉쳐 던지기', icon: '❄️', seconds: 7, pose: 'ACT', kind: 'throw', dist: 0.8, rest: 8, message: '❄️ 슝— 눈뭉치가 멀리 날아갔어요' },
  radio: { label: '음악 틀고 춤추기', icon: '📻', seconds: 9, pose: 'ACT', kind: 'dance', dist: 0.9, rest: 12, message: '📻 신나게 한 곡 췄어요!' },
  game_console: { label: '게임 한 판', icon: '🎮', seconds: 10, pose: 'ACT', kind: 'game', dist: 0.75, y: -0.29, rest: 10, message: '🎮 이겼다! 한 판만 더…?' },
  laptop: { label: '좋아하는 영상 보기', icon: '💻', seconds: 10, pose: 'ACT', kind: 'game', dist: 0.75, y: -0.29, rest: 10, message: '💻 고양이 영상에 한참 웃었어요' },
  suitcase: { label: '짐 풀기', icon: '🧳', seconds: 8, pose: 'ACT', kind: 'crouch', dist: 0.7, rest: 6, message: '🧳 수영복이랑 선크림을 꺼냈어요' },
  coffee_cup: { label: '커피 마시기', icon: '☕', seconds: 6, pose: 'ACT', kind: 'drink', dist: 0.5, rest: 8, message: '☕ 따뜻한 커피 한 모금' },
  coconut_juice: { label: '코코넛 주스 마시기', icon: '🥥', seconds: 6, pose: 'ACT', kind: 'drink', dist: 0.5, rest: 8, message: '🥥 달콤하고 시원해요' },
  coffee_pot: { label: '커피 따라 마시기', icon: '☕', seconds: 6, pose: 'ACT', kind: 'drink', dist: 0.6, rest: 8, message: '☕ 캠핑 커피는 언제나 맛있어요' },
  marshmallow: { label: '마시멜로 먹기', icon: '🍡', seconds: 5, pose: 'ACT', kind: 'eat', dist: 0.5, rest: 5, message: '🍡 말랑말랑 달콤해요' },
  tangerine: { label: '귤 까먹기', icon: '🍊', seconds: 6, pose: 'ACT', kind: 'eat', dist: 0.5, rest: 6, message: '🍊 새콤달콤한 귤 한 알' },
  tteokbokki: { label: '떡볶이 먹기', icon: '🌶️', seconds: 6, pose: 'ACT', kind: 'eat', dist: 0.5, rest: 8, message: '🌶️ 매콤달콤 최고!' },
  pineapple_skewer: { label: '파인애플 꼬치 먹기', icon: '🍍', seconds: 6, pose: 'ACT', kind: 'eat', dist: 0.5, rest: 6, message: '🍍 육즙이 팡팡!' },
  asparagus_skewer: { label: '아스파라거스 꼬치 먹기', icon: '🌿', seconds: 6, pose: 'ACT', kind: 'eat', dist: 0.5, rest: 6, message: '🌿 아삭하고 고소해요' },
  choco_cookie: { label: '쿠키 먹기', icon: '🍪', seconds: 5, pose: 'ACT', kind: 'eat', dist: 0.5, rest: 6, message: '🍪 바삭! 피스타치오 향이 좋아요' },
  gingerbread_house: { label: '지붕 쿠키 한 조각 맛보기', icon: '🍪', seconds: 6, pose: 'ACT', kind: 'eat', dist: 0.95, rest: 6, message: '🍪 쉿, 아무도 못 봤겠죠?' },
  pot: { label: '냄비 저어주기', icon: '🍲', seconds: 7, pose: 'COOK', dist: 0.6, rest: 5, message: '🍲 보글보글 맛있는 냄새가 나요' },
  ramen_pot: { label: '라면 냄비 저어주기', icon: '🍜', seconds: 7, pose: 'COOK', dist: 0.6, rest: 5, message: '🍜 꼬들꼬들하게 익었어요' },
  camping_burner: { label: '물 끓이기', icon: '🔥', seconds: 7, pose: 'COOK', dist: 0.6, rest: 5, message: '🔥 보글보글 물이 끓어요' },
  xmas_tree: { label: '오너먼트 달기', icon: '🎄', seconds: 7, pose: 'ACT', kind: 'decorate', dist: 1.15, rest: 8, message: '🎄 반짝이는 오너먼트를 하나 더 달았어요' },
  xmas_gifts: { label: '선물 열어보기', icon: '🎁', seconds: 6, pose: 'ACT', kind: 'open', dist: 0.75, rest: 6, shells: 3, message: '🎁 짜잔! 조개조각 3개가 들어 있었어요' },
  xmas_reindeer: { label: '루돌프 쓰다듬기', icon: '🦌', seconds: 6, pose: 'ACT', kind: 'pet', dist: 0.9, rest: 8, message: '🦌 루돌프 코가 더 반짝였어요' },
  snow_globe: { label: '스노우볼 흔들어 보기', icon: '🔮', seconds: 6, pose: 'ACT', kind: 'shake', dist: 0.6, rest: 6, message: '🔮 눈송이가 소복소복 내려요' },
  lantern: { label: '랜턴 불빛 보며 불멍', icon: '🏮', seconds: 10, pose: 'MEDITATE', dist: 0.7, rest: 12, message: '🏮 일렁이는 불빛에 마음이 차분해졌어요' },
  candle: { label: '촛불 앞에서 쉬기', icon: '🕯️', seconds: 10, pose: 'MEDITATE', dist: 0.6, rest: 12, message: '🕯️ 은은한 촛불처럼 마음이 따뜻해요' },
};

TIMED_ACTIVITIES.push({
  id: 'tea',
  // Started from the table menu ("차 내려 마시기"): kettle → teapot → cup → sip, all on the table.
  stationItemIds: [...TABLE_ITEM_IDS],
  pose: 'EAT',
  verb: '티타임',
  courses: TEAS.map(t => ({ id: t.id, name: t.name, icon: t.icon, seconds: 26, motion: '차를 내리는 중', description: `${t.note} · 휴식 +14` })),
  placeAvatar: station => {
    const a = station.rotation[1];
    const depth = PICNIC_TABLE_IDS.includes(station.itemId) ? 0.8 : 0.7;
    return { position: [station.position[0] - Math.sin(a) * depth, 0, station.position[2] - Math.cos(a) * depth], rotation: [0, a, 0] };
  },
  returnAvatar: station => inFront(station, -1.5),
  complete: (prev, course, _station, _roll, now) => ({
    patch: { stats: addRest(prev, 14, now), storyEvents: { ...prev.storyEvents, teaTime: true } },
    message: `${course.icon} ${course.name} 한 잔, 마음까지 따뜻해졌어요 · 휴식 +14`,
  }),
});

TIMED_ACTIVITIES.push({
  id: 'quick',
  stationItemIds: Object.keys(QUICK_ACTIONS),
  pose: 'ACT',
  verb: '잠깐 쉬기',
  courses: Object.entries(QUICK_ACTIONS).map(([itemId, q]) => ({ id: itemId, name: q.label, icon: q.icon, seconds: q.seconds, motion: q.label, description: `휴식 +${q.rest}${q.shells ? ` · 🐚 +${q.shells}` : ''}${q.gives ? Object.entries(q.gives).map(([k, n]) => ` · ${INGREDIENT_ICONS[k] ?? ''} +${n}`).join('') : ''}`, onlyAt: [itemId], pose: q.pose })),
  placeAvatar: station => {
    if (station.itemId === 'bali_daybed') {
      // Lie along the bed: feet at local +z 0.75, head on the cushions at -z. Mattress top is 0.56 and the
      // back sits 0.11 behind the pivot (NAP raises the head end by 0.2 rad onto the cushions).
      const a = station.rotation[1];
      return { position: [station.position[0] + Math.sin(a) * 0.75, 0.64, station.position[2] + Math.cos(a) * 0.75], rotation: [0, a, 0] };
    }
    const q = QUICK_ACTIONS[station.itemId];
    if (q?.sitIn) {
      const a = station.rotation[1];
      return { position: [station.position[0] + Math.sin(a) * q.dist, q.y ?? 0, station.position[2] + Math.cos(a) * q.dist], rotation: [0, a, 0] };
    }
    return facing(station, q?.dist ?? 0.8, q?.y ?? 0);
  },
  returnAvatar: station => inFront(station, Math.max(1.1, (QUICK_ACTIONS[station.itemId]?.dist ?? 0.8) + 0.6)),
  complete: (prev, course, _s, _r, now) => {
    const q = QUICK_ACTIONS[course.id];
    const pantry = q?.gives ? { ...(prev.pantry ?? STARTER_PANTRY) } : undefined;
    if (pantry && q?.gives) Object.entries(q.gives).forEach(([k, n]) => { pantry[k] = (pantry[k] ?? 0) + n; });
    return { patch: { stats: addRest(prev, q?.rest ?? 5, now), ...(q?.shells ? { shells: getShells(prev) + q.shells } : {}), ...(pantry ? { pantry } : {}) }, message: `${q?.message ?? '잠깐 쉬었어요'} · 휴식 +${q?.rest ?? 5}` };
  },
});

/** Volunteering: helping the island earns shell pieces (and feels good). */
export const VOLUNTEER_TASKS = [
  { id: 'turtles', name: '아기 거북이 방생', icon: '🐢', seconds: 12, kind: 'crouch', pay: 6, motion: '아기 거북이가 바다로 가는 길을 지켜주는 중', result: '🐢 아기 거북이 셋이 무사히 바다에 닿았어요!' },
  { id: 'cleanup', name: '해변 쓰레기 줍기', icon: '🧹', seconds: 10, kind: 'crouch', pay: 5, motion: '집게로 하나하나 줍는 중', result: '🧹 모래사장이 반짝반짝해졌어요' },
  { id: 'coral', name: '산호 묘목 심기', icon: '🪸', seconds: 15, kind: 'snorkel', pay: 8, motion: '산호 조각을 바위에 꼭 고정하는 중', result: '🪸 작은 산호 정원이 하나 생겼어요' },
  { id: 'seabird', name: '다친 바다새 돌보기', icon: '🐦', seconds: 10, kind: 'pet', pay: 5, motion: '날개에 붕대를 감아주는 중', result: '🐦 기운을 차린 바다새가 날아올랐어요' },
  { id: 'mangrove', name: '맹그로브 묘목 심기', icon: '🌱', seconds: 12, kind: 'crouch', pay: 6, motion: '갯벌에 묘목을 꾹꾹 심는 중', result: '🌱 섬을 지켜줄 맹그로브가 자랄 거예요' },
];

TIMED_ACTIVITIES.push({
  id: 'volunteer',
  stationItemIds: ['volunteer_hut'],
  pose: 'ACT',
  verb: '봉사활동',
  storyEvent: 'volunteered',
  courses: VOLUNTEER_TASKS.map(v => ({ id: v.id, name: v.name, icon: v.icon, seconds: v.seconds, motion: v.motion, description: `🐚 +${v.pay} · 휴식 +5`, pay: v.pay, result: v.result, pose: v.kind === 'snorkel' ? 'SNORKEL' : 'ACT' })),
  placeAvatar: station => facing(station, 1.0),
  // Turtles, clean-up and mangroves happen at the waterline; coral planting is offshore.
  placeCourse: (station, course) => {
    if (course.id === 'coral') return offshore(station, ISLAND_RADIUS + 2);
    if (course.id === 'seabird') return undefined;
    const p = offshore(station, ISLAND_RADIUS - 1.6);
    return { position: p.position, rotation: p.rotation };
  },
  returnAvatar: station => inFront(station, 1.4),
  complete: (prev, course, _s, _r, now) => ({
    patch: { shells: getShells(prev) + (course.pay ?? 5), stats: addRest(prev, 5, now), skills: { ...prev.skills, volunteer: (prev.skills?.volunteer ?? 0) + 1 } },
    message: `${course.result} · 🐚 +${course.pay} · 휴식 +5`,
  }),
});

/** Sea slide: climb the ladder, whoosh down the slide, splash into the lagoon — on a loop. */
export const SLIDE_LOOP_MS = 3200;
TIMED_ACTIVITIES.push({
  id: 'slide',
  stationItemIds: ['sea_slide'],
  pose: 'SLIDE',
  verb: '미끄럼틀',
  storyEvent: 'slid',
  courses: [
    { id: 'splash', name: '첨벙! 미끄럼 세 번 타기', icon: '🛝', seconds: 10, motion: '꺄— 첨벙!', description: '사다리 오르고 슝— 바다로 퐁당 · 휴식 +15' },
  ],
  // The avatar works in the slide's own frame (see Player 'SLIDE'), anchored at the tower.
  placeAvatar: station => ({ position: [station.position[0], 0, station.position[2]], rotation: [0, station.rotation[1], 0] }),
  returnAvatar: station => inFront(station, -1.4),
  complete: (prev, _c, _s, _r, now) => ({ patch: { stats: addRest(prev, 15, now) }, message: '🛝 시원하게 세 번 첨벙! 기분 최고 · 휴식 +15' }),
});

/** Handicrafts: make goods at the craft table, keep them in a basket, sell them for shell pieces. */
export const CRAFT_GOODS = [
  { id: 'scrunchie', name: '곱창 머리끈', icon: '🎀', tag: 'hand', seconds: 8, restCost: 3, price: 3, motion: '한 땀 한 땀 손바느질 중' },
  { id: 'pouch', name: '린넨 파우치', icon: '👛', tag: 'hand', seconds: 12, restCost: 5, price: 5, motion: '지퍼를 달고 공그르기 중' },
  { id: 'coaster', name: '뜨개 코스터', icon: '🧶', tag: 'knit', seconds: 10, restCost: 4, price: 4, motion: '코바늘로 동글동글 뜨는 중' },
  { id: 'ecobag', name: '꽃무늬 에코백', icon: '👜', tag: 'machine', seconds: 15, restCost: 6, price: 7, motion: '재봉틀 드르르륵—' },
  { id: 'beanie', name: '폼폼 뜨개 비니', icon: '🧢', tag: 'knit', seconds: 20, restCost: 8, price: 11, motion: '대바늘로 겉뜨기 안뜨기 중' },
  { id: 'apron', name: '리넨 앞치마', icon: '🦺', tag: 'machine', seconds: 20, restCost: 9, price: 10, motion: '주머니를 박음질하는 중' },
  { id: 'scarf', name: '포근한 목도리', icon: '🧣', tag: 'knit', seconds: 30, restCost: 12, price: 16, motion: '길게 길게 목도리를 뜨는 중' },
  { id: 'bracelet', name: '파스텔 비즈 팔찌', icon: '📿', tag: 'beads', seconds: 10, restCost: 4, price: 5, motion: '비즈를 하나씩 골라 꿰는 중' },
  { id: 'keyring', name: '조개 비즈 키링', icon: '🔑', tag: 'beads', seconds: 14, restCost: 5, price: 7, motion: '조개 참을 달고 매듭 짓는 중' },
  { id: 'stitch', name: '하트 십자수 액자', icon: '🖼️', tag: 'stitch', seconds: 18, restCost: 7, price: 10, motion: '수틀에 X자로 한 땀씩 수놓는 중' },
];
/** Every 5 things made raise the price by one shell (up to +5). */
export const craftBonus = (game: GameState) => Math.min(5, Math.floor((game.skills?.craft ?? 0) / 5));
export const CRAFT_TAG_NAMES: Record<string, string> = { hand: '손바느질', knit: '뜨개', machine: '재봉틀', beads: '비즈공예', stitch: '십자수' };
TIMED_ACTIVITIES.push({
  id: 'craft',
  stationItemIds: ['craft_table'],
  pose: 'CRAFT',
  verb: '수공예',
  storyEvent: 'crafted',
  courses: CRAFT_GOODS.map(g => ({ id: g.id, tag: g.tag, name: g.name, icon: g.icon, seconds: g.seconds, restCost: g.restCost, motion: g.motion, description: `${CRAFT_TAG_NAMES[g.tag]} · 판매가 🐚 ${g.price} · 휴식 -${g.restCost}` })),
  placeAvatar: station => {
    const a = station.rotation[1];
    return { position: [station.position[0] - Math.sin(a) * 0.55, 0.1, station.position[2] - Math.cos(a) * 0.55], rotation: [0, a, 0] };
  },
  returnAvatar: station => inFront(station, -1.4),
  complete: (prev, course, _s, _r, now) => {
    const g = CRAFT_GOODS.find(x => x.id === course.id);
    return {
      patch: { crafts: { ...prev.crafts, [course.id]: (prev.crafts?.[course.id] ?? 0) + 1 }, skills: { ...prev.skills, craft: (prev.skills?.craft ?? 0) + 1 }, stats: spendRest(prev, course.restCost ?? 0, now) },
      message: `${g?.icon} ${g?.name} 완성! 바구니에 넣었어요 · 휴식 -${course.restCost ?? 0}`,
      // Hold the finished piece up for a moment to admire it.
      next: { activityId: 'craftshow', courseId: course.id },
    };
  },
});
TIMED_ACTIVITIES.push({
  id: 'craftshow',
  stationItemIds: [],
  pose: 'ACT',
  verb: '완성품 자랑',
  courses: CRAFT_GOODS.map(g => ({ id: g.id, name: `${g.name} 자랑하기`, icon: g.icon, seconds: 3, motion: '짜잔! 완성!', description: '' })),
  placeAvatar: station => {
    const a = station.rotation[1];
    return { position: [station.position[0] - Math.sin(a) * 0.95, 0, station.position[2] - Math.cos(a) * 0.95], rotation: [0, a + Math.PI, 0] };
  },
  returnAvatar: station => inFront(station, -1.4),
  complete: (_p, course) => ({ patch: {}, message: `✨ 짜잔! ${CRAFT_GOODS.find(g => g.id === course.id)?.name ?? '작품'} 정말 예쁘게 나왔어요` }),
});

/** Outdoor cinema: sink into the sofa with popcorn and watch a film on the big screen. */
TIMED_ACTIVITIES.push({
  id: 'movie',
  stationItemIds: ['outdoor_cinema'],
  pose: 'MOVIE',
  verb: '영화 보기',
  storyEvent: 'watched',
  courses: [
    { id: 'magic', name: '별빛 마법학교와 비밀 지팡이', icon: '🪄', seconds: 15, motion: '두근두근… 마법 주문 따라 하는 중', description: '촛불이 떠다니는 마법학교 판타지 · 휴식 +22' },
    { id: 'ninja', name: '바람의 닌자 소년', icon: '🍥', seconds: 15, motion: '분신술! 손에 땀을 쥐는 중', description: '지붕 위를 달리는 열혈 닌자 애니 · 휴식 +22' },
    { id: 'ifwe', name: '어쩌면, 그때 우리', icon: '☂️', seconds: 15, motion: '비 오는 밤… 눈물 한 방울', description: '한 우산 아래 두 사람의 멜로 · 휴식 +22' },
    { id: 'sunrise', name: '해 뜨기 전, 비엔나행 기차', icon: '🚆', seconds: 15, motion: '대사 하나하나에 설레는 중', description: '밤새 이야기하는 기차 로맨스 · 휴식 +22' },
    { id: 'walking_house', name: '언덕을 걷는 덜컹 오두막', icon: '🏚️', seconds: 15, motion: '덜컹덜컹 오두막이 걸어가요', description: '구름 위를 걷는 따뜻한 판타지 애니 · 휴식 +22' },
    { id: 'ocean', name: '바다 다큐: 고래의 노래', icon: '🐋', seconds: 15, motion: '고래가 지나가요… 우와', description: '잔잔한 자연 다큐 · 휴식 +22 · 취미 +1' },
  ],
  placeAvatar: station => ({ position: [station.position[0], 0.02, station.position[2]], rotation: [0, station.rotation[1], 0] }),
  returnAvatar: station => inFront(station, -1.4),
  complete: (prev, course, _s, _r, now) => {
    const gain = 22;
    const knowledge = course.id === 'ocean' ? { knowledge: (getStats(prev).knowledge ?? 0) + 1 } : {};
    const line = ({ magic: '🪄 나도 지팡이 하나 갖고 싶어졌어요', ninja: '🍥 엔딩곡까지 따라 불렀어요!', ifwe: '☂️ 마지막 장면에서 눈물이 핑…', sunrise: '🚆 해 뜨는 장면이 오래 남아요', walking_house: '🏚️ 덜컹 오두막에 살고 싶어졌어요', ocean: '🐋 고래 노랫소리가 아직도 귓가에 맴돌아요' } as Record<string, string>)[course.id] ?? '🎬 재밌게 봤어요';
    return { patch: { stats: { ...addRest(prev, gain, now), ...knowledge } }, message: `${line} · 휴식 +${gain}${course.id === 'ocean' ? ' · 취미 +1' : ''}` };
  },
});

/** Self-care bathhouse: wash your hair, scrub, shower with a favourite gel, or sink into a bubble bath. */
const local = (station: GameItem, x: number, z: number, y = 0) => {
  const a = station.rotation[1];
  return { position: [station.position[0] + x * Math.cos(a) + z * Math.sin(a), y, station.position[2] - x * Math.sin(a) + z * Math.cos(a)] as [number, number, number], rotation: [0, a, 0] as [number, number, number] };
};
export const SELFCARE_KINDS: Record<string, string> = { mirror: 'mirror', hair: 'hairwash', scrub: 'scrub', gel_rose: 'shower', gel_honey: 'shower', gel_mint: 'shower' };
TIMED_ACTIVITIES.push({
  id: 'selfcare',
  stationItemIds: ['selfcare_bath'],
  pose: 'ACT',
  verb: '나를 가꾸는 시간',
  storyEvent: 'pampered',
  courses: [
    { id: 'hair', name: '샴푸바로 머리 감기', icon: '🧴', seconds: 10, motion: '거품 몽글몽글 두피 마사지 중', description: '보송보송 개운한 머리 · 휴식 +12' },
    { id: 'scrub', name: '슈가 바디 스크럽', icon: '🍬', seconds: 10, motion: '설탕 스크럽으로 동글동글 문지르는 중', description: '매끈매끈 반질반질 · 휴식 +12' },
    { id: 'gel_rose', name: '로즈 젤리 샤워젤', icon: '🌹', seconds: 8, motion: '장미향 거품 샤워 중', description: '좋아하는 장미향으로 샤워 · 휴식 +12' },
    { id: 'gel_honey', name: '허니 샤워젤', icon: '🍯', seconds: 8, motion: '달콤한 꿀 향 샤워 중', description: '포근한 꿀 향으로 샤워 · 휴식 +12' },
    { id: 'gel_mint', name: '민트 샤워젤', icon: '🌿', seconds: 8, motion: '화— 시원한 민트 샤워 중', description: '상쾌한 민트로 샤워 · 휴식 +12' },
    { id: 'bomb_galaxy', name: '갤럭시 배쓰밤 거품목욕', icon: '🌌', seconds: 18, motion: '배쓰밤이 보랏빛으로 퐁퐁 퍼지는 중', description: '반짝이는 보랏빛 거품목욕 · 휴식 +32', pose: 'TUB' },
    { id: 'mirror', name: '거울 보며 스킨케어', icon: '🪞', seconds: 10, motion: '토닥토닥 크림 바르고 거울 속 나에게 미소', description: '세안하고 토너·크림까지 · 휴식 +12' },
    { id: 'bomb_rose', name: '장미 버블바 거품목욕', icon: '🛁', seconds: 18, motion: '몽글몽글 핑크 거품에 파묻히는 중', description: '핑크 거품 가득한 목욕 · 휴식 +32', pose: 'TUB' },
  ],
  placeAvatar: station => local(station, 1.0, 0.05),
  placeCourse: (station, course) => {
    // Bath: sit at the tub's left end, leaning back, legs stretched along the tub toward +x.
    if (course.id.startsWith('bomb_')) { const p = local(station, -1.2, 0.05, -0.24); return { ...p, rotation: [0, station.rotation[1] + Math.PI / 2, 0] }; }
    // Vanity: stand in front of the mirror, facing the wall.
    if (course.id === 'mirror') { const p = local(station, 0.3, -0.2); return { ...p, rotation: [0, station.rotation[1] + Math.PI, 0] }; }
    return local(station, 1.0, 0.05);
  },
  returnAvatar: station => inFront(station, 1.4),
  complete: (prev, course, _s, _r, now) => {
    const gain = course.id.startsWith('bomb_') ? 32 : 12;
    const line = ({ mirror: '🪞 촉촉해진 피부, 거울 속 내가 반짝반짝', hair: '🧴 머리가 보송보송, 향기가 솔솔', scrub: '🍬 피부가 매끈매끈 반짝반짝', gel_rose: '🌹 장미향이 온몸에 은은하게', gel_honey: '🍯 달콤한 꿀 향에 기분까지 포근', gel_mint: '🌿 화— 머리끝까지 상쾌해요', bomb_galaxy: '🌌 반짝이는 보랏빛 물속에서 푹 쉬었어요', bomb_rose: '🛁 핑크 거품 속에서 녹아내리는 기분' } as Record<string, string>)[course.id] ?? '✨ 나를 가꾸는 시간';
    return { patch: { stats: addRest(prev, gain, now) }, message: `${line} · 휴식 +${gain}` };
  },
});

/** Activities that happen right where the player stands (no prop needed), e.g. dancing. */
export const HERE_STATION = '__here__';
/** A spot in the sea the player tapped: `sea@x,z`. Acts as a virtual station for the 'sea' activity. */
export const seaStationId = (x: number, z: number) => `sea@${x.toFixed(2)},${z.toFixed(2)}`;
const seaStation = (id: string): GameItem | undefined => {
  if (!id.startsWith('sea@')) return undefined;
  const [x, z] = id.slice(4).split(',').map(Number);
  return { id, itemId: 'sea', name: '', icon: '', category: 'DECORATION' as GameItem['category'], position: [x, 0, z], rotation: [0, 0, 0] } as GameItem;
};
const hereStation = (prev: GameState): GameItem => ({ id: HERE_STATION, itemId: 'here', name: '', icon: '', category: 'DECORATION' as GameItem['category'], position: [prev.avatar.position[0], 0, prev.avatar.position[2]], rotation: [0, prev.avatar.rotation[1], 0] });
export const DANCES = [
  { id: 'aloha', name: '알로하 스텝', icon: '🌺', seconds: 10, motion: '살랑살랑 스텝-터치', description: '느긋한 섬마을 춤 · 휴식 +10' },
  { id: 'hula', name: '훌라훌라', icon: '🌊', seconds: 12, motion: '파도처럼 손을 흘려보내는 중', description: '파도와 바람을 그리는 손짓 · 휴식 +12' },
  { id: 'kpop', name: '케이팝 챌린지', icon: '🎤', seconds: 10, motion: '포인트 안무 각 잡는 중!', description: '8카운트 포인트 안무 · 휴식 +10' },
];
TIMED_ACTIVITIES.push({
  id: 'dance',
  stationItemIds: [],
  pose: 'DANCE',
  verb: '춤추기',
  storyEvent: 'danced',
  courses: DANCES,
  placeAvatar: station => ({ position: [station.position[0], 0, station.position[2]], rotation: [0, station.rotation[1], 0] }),
  returnAvatar: station => [station.position[0], 0, station.position[2]],
  complete: (prev, course, _s, _r, now) => {
    const gain = course.id === 'hula' ? 12 : 10;
    const line = ({ aloha: '🌺 알로하~ 마음까지 느긋해졌어요', hula: '🌊 파도처럼 부드럽게 춤췄어요', kpop: '🎤 완벽한 엔딩 포즈! 박수 짝짝' } as Record<string, string>)[course.id] ?? '💃 신나게 춤췄어요';
    return { patch: { stats: addRest(prev, gain, now) }, message: `${line} · 휴식 +${gain}` };
  },
});

/** Listening to a record or CD right where she stands (my albums are added by services/myMedia). tag = 'LP' | 'CD'. */
export const LISTEN_COURSES: ActivityCourse[] = [
  { id: 'album_island_radio', tag: 'LP', name: '섬 라디오 LP', icon: '💿', seconds: 30, motion: '♪ 파도 소리와 어쿠스틱 기타', description: '바늘을 올리면 지지직, 노래가 시작돼요 · 휴식 +10' },
  { id: 'album_summer_cd', tag: 'CD', name: '여름밤 믹스 CD', icon: '📀', seconds: 30, motion: '♪ 여름밤에 듣기 좋은 노래들', description: '직접 구운 믹스 CD · 휴식 +10' },
];
TIMED_ACTIVITIES.push({
  id: 'listen',
  stationItemIds: [],
  pose: 'MEDITATE',
  verb: '음악 감상',
  courses: LISTEN_COURSES,
  placeAvatar: station => ({ position: [station.position[0], 0, station.position[2]], rotation: [0, station.rotation[1], 0] }),
  returnAvatar: station => [station.position[0], 0, station.position[2]],
  complete: (prev, course, _s, _r, now) => ({ patch: { stats: addRest(prev, 10, now) }, message: `🎶 『${course.name}』 한 장을 끝까지 들었어요 · 휴식 +10` }),
});

/** Sand bath: dig a shallow pit, lie down and get buried up to the shoulders in warm sand. */
TIMED_ACTIVITIES.push({
  id: 'sandbath',
  stationItemIds: ['sand_bath'],
  pose: 'BURY',
  verb: '모래찜질',
  storyEvent: 'sandbathed',
  courses: [
    { id: 'dig', name: '모래 구덩이 파고 찜질하기', icon: '🏖️', seconds: 5, motion: '삽으로 영차영차 구덩이 파는 중', description: '구덩이를 파고 따끈한 모래 속에 쏙 · 휴식 +28', pose: 'ACT' },
    { id: 'bury', name: '따끈한 모래 이불', icon: '⏳', seconds: 15, motion: '따끈따끈… 몸이 사르르 녹는 중', description: '' },
  ],
  placeAvatar: station => facing(station, 0.9),
  placeCourse: (station, course) => course.id === 'bury' ? local(station, 0, 0.6, 0.06) : facing(station, 0.9),
  returnAvatar: station => inFront(station, 1.3),
  complete: (prev, course, _s, _r, now) => course.id === 'dig'
    ? { patch: {}, message: '🏖️ 구덩이 완성! 쏙 들어가 볼까요', next: { activityId: 'sandbath', courseId: 'bury' } }
    : { patch: { stats: addRest(prev, 28, now) }, message: '⏳ 따끈한 모래에 묻혀 온몸이 노곤노곤 · 휴식 +28' },
});

export const PHOTO_POSES = [
  { id: 'v', name: '브이 포즈', icon: '✌️' },
  { id: 'heart', name: '머리 위 하트', icon: '🫶' },
  { id: 'jump', name: '점프샷', icon: '🦘' },
  { id: 'wink', name: '볼 콕 윙크', icon: '😉' },
];
export const MAX_PHOTOS = 8;

TIMED_ACTIVITIES.push({
  id: 'photo',
  stationItemIds: ['photo_zone', 'photo_zone_flower'],
  pose: 'PHOTO',
  verb: '사진 찍기',
  storyEvent: 'photo',
  courses: PHOTO_POSES.map(p => ({ id: p.id, name: p.name, icon: p.icon, seconds: 6, motion: '하나, 둘, 셋… 찰칵!', description: '포즈를 잡으면 카메라가 찰칵! 앨범에 저장돼요' })),
  // Stand in the middle of the frame, facing the camera on its tripod (+z).
  placeAvatar: station => {
    const a = station.rotation[1];
    return { position: [station.position[0] + Math.sin(a) * 0.35, 0, station.position[2] + Math.cos(a) * 0.35], rotation: [0, a, 0] };
  },
  returnAvatar: station => inFront(station, 1.6),
  complete: (prev, course, _s, _r, now) => ({ patch: { stats: addRest(prev, 6, now) }, message: `📸 ${course.icon} 찰칵! 사진을 앨범에 저장했어요 · 휴식 +6` }),
});

// Hand-held snacks; listed last so their stations open their own activity menus first.
TIMED_ACTIVITIES.push({
  id: 'snack',
  stationItemIds: ['campfire', 'bungeoppang_cart'],
  pose: 'EAT',
  verb: '간식 타임',
  courses: SNACKS,
  placeAvatar: station => station.itemId === 'campfire' ? facing(station, 1.05, -0.29) : facing(station, 0.85),
  returnAvatar: station => inFront(station, station.itemId === 'campfire' ? 1.6 : 1.2),
  complete: (prev, course, _s, _r, now) => ({ patch: { stats: addRest(prev, course.id === 'marshmallow' ? 5 : 8, now) }, message: course.id === 'marshmallow' ? '🍡 달콤 쫀득! 손가락까지 달아요 · 휴식 +5' : course.id === 'tteok' ? '🍢 쫀득쫀득 고소해요 · 휴식 +8' : course.id === 'sweet_potato' ? '🍠 호박고구마처럼 달아요 · 휴식 +8' : course.id === 'salmon' ? '🍣 촉촉하고 고소한 연어! · 휴식 +8' : `${course.icon} 겉은 바삭 속은 촉촉 ${course.name} · 휴식 +8` }),
});

export const findActivity = (id?: string | null) => TIMED_ACTIVITIES.find(a => a.id === id);
export const findCourse = (job: Pick<ActivityJob, 'activityId' | 'courseId'>) => findActivity(job.activityId)?.courses.find(c => c.id === job.courseId);
export const activityForStation = (itemId: string) => TIMED_ACTIVITIES.find(a => a.stationItemIds.includes(itemId));

export const isBusy = (game: GameState) => !!(game.cookingJob || game.activityJob || game.tableCook);

export function startActivity(prev: GameState, activityId: string, courseId: string, stationId: string): GameState {
  const activity = findActivity(activityId);
  const course = activity?.courses.find(c => c.id === courseId);
  const station = stationId === HERE_STATION ? hereStation(prev) : seaStation(stationId) ?? prev.placedItems.find(i => i.id === stationId);
  if (!activity || !course || !station || isBusy(prev)) return prev;
  if (course.restCost && currentRest(prev) < course.restCost) return prev;
  if (course.onlyTimes && !course.onlyTimes.includes(prev.time)) return prev;
  if (course.meal && (prev.meals?.[course.meal] ?? 0) < 1) return prev;
  if (course.drink && (prev.drinks?.[course.drink] ?? 0) < 1) return prev;
  if (course.snack && (prev.snacks?.[course.snack] ?? 0) < 1) return prev;
  const pantry = { ...(prev.pantry ?? STARTER_PANTRY) };
  if (course.needs) {
    if (Object.entries(course.needs).some(([k, n]) => (pantry[k] ?? 0) < n)) return prev;
    Object.entries(course.needs).forEach(([k, n]) => { pantry[k] -= n; });
  }
  const startedAt = Date.now();
  const place = activity.placeCourse?.(station, course) ?? activity.placeAvatar(station);
  if (course.pose === 'LOYLY') {
    // Sit on the bench at the back of the sauna, turned toward the stove (local -0.8, +0.45).
    const a = station.rotation[1];
    place.position = [station.position[0] + Math.sin(a) * -0.45, 0.22, station.position[2] + Math.cos(a) * -0.45];
    place.rotation = [0, a + Math.atan2(-0.8, 0.9), 0];
  }
  return {
    ...prev,
    ...(course.needs ? { pantry } : {}),
    ...(course.meal ? { meals: { ...prev.meals, [course.meal]: (prev.meals?.[course.meal] ?? 0) - 1 } } : {}),
    ...(course.drink ? { drinks: { ...prev.drinks, [course.drink]: (prev.drinks?.[course.drink] ?? 0) - 1 } } : {}),
    ...(course.snack ? { snacks: { ...prev.snacks, [course.snack]: (prev.snacks?.[course.snack] ?? 0) - 1 } } : {}),
    cameraMode: 'ISLAND',
    activeBikeId: null,
    restingTentId: null,
    activityJob: { activityId, courseId, stationId, startedAt, finishAt: startedAt + course.seconds * 1000 },
    avatar: { ...prev.avatar, pose: course.pose ?? (station.itemId === 'onsen_foot' ? 'FOOTBATH' : activity.pose), position: place.position, rotation: place.rotation },
  };
}

function endAvatar(prev: GameState): GameState['avatar'] {
  const job = prev.activityJob;
  const station = job && (seaStation(job.stationId) ?? prev.placedItems.find(i => i.id === job.stationId));
  const activity = findActivity(job?.activityId);
  const position = station && activity ? activity.returnAvatar(station) : job?.stationId === HERE_STATION ? prev.avatar.position : [0, 0, 0] as [number, number, number];
  return { ...prev.avatar, pose: 'IDLE', position };
}

export function cancelActivity(prev: GameState): GameState {
  if (!prev.activityJob) return prev;
  const course = findCourse(prev.activityJob);
  const needs = course?.needs;
  const pantry = { ...(prev.pantry ?? STARTER_PANTRY) };
  if (needs) Object.entries(needs).forEach(([k, n]) => { pantry[k] = (pantry[k] ?? 0) + n; });
  const meals = course?.meal ? { meals: { ...prev.meals, [course.meal]: (prev.meals?.[course.meal] ?? 0) + 1 } } : {};
  const drinks = course?.drink ? { drinks: { ...prev.drinks, [course.drink]: (prev.drinks?.[course.drink] ?? 0) + 1 } } : {};
  const snacks = course?.snack ? { snacks: { ...prev.snacks, [course.snack]: (prev.snacks?.[course.snack] ?? 0) + 1 } } : {};
  return { ...prev, ...(needs ? { pantry } : {}), ...meals, ...drinks, ...snacks, activityJob: null, avatar: endAvatar(prev) };
}

/**
 * Completes a finished job. Returns the new state and a message for the player.
 * `roll` is passed in so a React state updater stays pure (same roll → same reward).
 */
const HOBBY_ACTIVITIES = ['fish', 'surf', 'weave', 'letter', 'uke', 'craft', 'craftshow', 'dance', 'photo', 'paint', 'kite', 'mix', 'paddle', 'volley', 'beachcomb', 'tidepool'];

export function completeActivity(prev: GameState, now: number, roll: number): { state: GameState; message?: string } {
  const job = prev.activityJob;
  if (!job || now < job.finishAt) return { state: prev };
  const activity = findActivity(job.activityId);
  const course = findCourse(job);
  if (!activity || !course) return { state: { ...prev, activityJob: null, avatar: { ...prev.avatar, pose: 'IDLE' } } };
  const station = prev.placedItems.find(i => i.id === job.stationId);
  const { patch, message: baseMessage, next } = activity.complete(prev, course, station, roll, now);
  // Hobby activities also raise the hobby score (reading and movies already add their own).
  const hobby = HOBBY_ACTIVITIES.includes(job.activityId);
  const message = hobby && baseMessage ? `${baseMessage} · 취미 +1` : baseMessage;
  const done: GameState = {
      ...prev,
      ...patch,
      ...(hobby ? { stats: { ...(patch.stats ?? getStats(prev)), knowledge: (patch.stats ?? getStats(prev)).knowledge + 1 } } : {}),
      activityJob: null,
      // Keep avatar changes from the reward (e.g. a lei now worn), then step out of the pose.
      avatar: endAvatar(patch.avatar ? { ...prev, avatar: patch.avatar } : prev),
      storyEvents: { ...prev.storyEvents, ...patch.storyEvents, ...(activity.storyEvent ? { [activity.storyEvent]: true } : {}) },
  };
  // Goose letters count finished activities.
  const counted = countQuest(done, [`act:${job.activityId}`, `act:${job.activityId}:${job.courseId}`, ...(course.tag ? [`tag:${course.tag}`] : [])]);
  // Chain into the follow-up activity (it starts now, so its timer begins at `now`).
  return { message, state: next ? startActivity(counted, next.activityId, next.courseId, job.stationId) : counted };
}

// ---------------------------------------------------------------- ocean play (kayak, boats, beachcombing, swimming, tide pools, plankton, volleyball, kites, painting)

/** Loop radius and centre (station-local) for paddling and canoe routes. */
export const PADDLE_LOOP = { cx: 0, cz: 6, r: 2.6 };
/** Swim race lane (station-local z from → to, out and back). */
export const SWIM_LANE = { from: 2.8, to: 10.5 };

TIMED_ACTIVITIES.push({
  id: 'paddle',
  stationItemIds: ['kayak_stand'],
  pose: 'PADDLE',
  verb: '카약 · 패들보드',
  storyEvent: 'paddled',
  courses: [
    { id: 'kayak', name: '노란 카약 타기', icon: '🛶', seconds: 15, motion: '찰박찰박 노 젓는 중', description: '잔잔한 바다를 한 바퀴 · 휴식 +18' },
    { id: 'sup', name: '패들보드 타기', icon: '🏄', seconds: 15, motion: '균형 잡으며 천천히 패들링', description: '서서 노 저으며 바다 산책 · 휴식 +18' },
  ],
  placeAvatar: station => local(station, PADDLE_LOOP.cx + PADDLE_LOOP.r, PADDLE_LOOP.cz, 0),
  returnAvatar: station => inFront(station, -1.3),
  complete: (prev, course, _s, _r, now) => ({ patch: { stats: addRest(prev, 18, now) }, message: course.id === 'kayak' ? '🛶 바다 위를 미끄러지듯 한 바퀴! · 휴식 +18' : '🏄 한 번도 안 빠지고 완주! · 휴식 +18' }),
});

const BOAT_LOG: CollectionEntry[] = [
  { id: 'dolphin', name: '돌고래 무리', icon: '🐬', note: '배를 따라 나란히 점프했어요' },
  { id: 'flyingfish', name: '날치', icon: '🐟', note: '물 위를 휙 날아갔어요' },
  { id: 'glass_turtle', name: '유리 아래 바다거북', icon: '🐢', note: '배 밑으로 느긋하게 지나갔어요' },
  { id: 'glass_coral', name: '테이블 산호', icon: '🪸', note: '유리 바닥 아래 산호 숲' },
  { id: 'mudskipper', name: '짱뚱어', icon: '🐸', note: '갯벌 위로 폴짝' },
  { id: 'mangrove_crab', name: '라군 꽃게', icon: '🦀', note: '모래 사이로 옆걸음질' },
  { id: 'kingfisher', name: '물총새', icon: '🐦', note: '파란 깃털이 번쩍' },
];
TIMED_ACTIVITIES.push({
  id: 'boat',
  stationItemIds: ['boat_pier'],
  pose: 'BOAT',
  verb: '보트 투어',
  storyEvent: 'boated',
  collectionName: '보트 투어 일지',
  collection: BOAT_LOG,
  courses: [
    { id: 'cruise', name: '해질녘 돌고래 크루즈', icon: '🐬', seconds: 20, motion: '돌고래가 나란히 헤엄쳐요', description: '섬을 한 바퀴 돌며 돌고래 만나기 · 휴식 +25', finds: ['dolphin', 'dolphin', 'flyingfish'] },
    { id: 'glass', name: '유리바닥 보트', icon: '🪟', seconds: 16, motion: '발밑 유리로 산호 구경 중', description: '배 바닥 유리로 산호와 물고기 · 휴식 +20', finds: ['glass_coral', 'glass_coral', 'glass_turtle'] },
    { id: 'canoe', name: '라군 카누', icon: '🛶', seconds: 16, motion: '잔잔한 라군에서 노 젓는 중', description: '맑은 물 위 카누 산책 · 휴식 +20', finds: ['mudskipper', 'mangrove_crab', 'kingfisher'] },
    { id: 'jetski', name: '제트스키', icon: '🚤', seconds: 14, motion: '부아앙~ 물보라를 가르며 질주!', description: '섬 바깥을 신나게 한 바퀴 · 휴식 +22', finds: ['flyingfish', 'dolphin', 'flyingfish'] },
    { id: 'pedal', name: '오리 패들보트', icon: '🦆', seconds: 18, motion: '페달 콩콩 밟으며 둥실둥실', description: '얕은 바다를 느긋하게 한 바퀴 · 휴식 +20', finds: ['glass_turtle', 'kingfisher', 'glass_coral'] },
  ],
  placeAvatar: station => local(station, 0, 5, 0),
  returnAvatar: station => inFront(station, -1.3),
  complete: (prev, course, _s, roll, now) => {
    const id = pick(course.finds, roll);
    const f = BOAT_LOG.find(x => x.id === id);
    const gain = course.id === 'cruise' ? 25 : course.id === 'jetski' ? 22 : 20;
    return { patch: { seaFinds: addFind(prev, id), stats: addRest(prev, gain, now) }, message: `${f?.icon} ${f?.name}을(를) 만났어요! ${f?.note} · 휴식 +${gain}` };
  },
});

const BEACH_FINDS: CollectionEntry[] = [
  { id: 'sea_glass', name: '바다유리', icon: '💎', note: '파도에 동글동글 다듬어진 초록 유리' },
  { id: 'star_sand', name: '별모래', icon: '⭐', note: '작은 별 모양 모래알' },
  { id: 'bottle_letter', name: '유리병 편지', icon: '🍾', note: '"언젠가 이 섬에 다시 올게"' },
  { id: 'old_coin', name: '옛날 동전', icon: '🪙', note: '어느 배에서 떨어졌을까?' },
  { id: 'pearl', name: '작은 진주', icon: '🦪', note: '조개 속에서 반짝' },
  { id: 'treasure_chest', name: '작은 보물상자', icon: '🧰', note: '안에 조개조각이 가득!' },
];
TIMED_ACTIVITIES.push({
  id: 'beachcomb',
  stationItemIds: ['treasure_sign'],
  pose: 'ACT',
  verb: '조개 줍기 · 보물찾기',
  storyEvent: 'beachcombed',
  collectionName: '모래사장 보물',
  collection: BEACH_FINDS,
  courses: [
    { id: 'shells', name: '조개 줍기', icon: '🐚', seconds: 10, motion: '반짝이는 조개 하나 둘', description: '조개조각 🐚 +3~6 · 가끔 바다유리', finds: ['sea_glass', 'star_sand', 'pearl'] },
    { id: 'treasure', name: '지도 따라 보물찾기', icon: '🗺️', seconds: 15, motion: 'X 표시를 삽으로 파는 중', description: '운 좋으면 보물상자! · 휴식 +10', finds: ['bottle_letter', 'old_coin', 'treasure_chest'] },
  ],
  placeAvatar: station => facing(station, 1.0),
  returnAvatar: station => inFront(station, 1.8),
  complete: (prev, course, _s, roll, now) => {
    if (course.id === 'shells') {
      const n = 3 + Math.floor(roll * 4);
      const extra = roll > 0.6 ? pick(course.finds, (roll - 0.6) / 0.4) : null;
      const f = extra ? BEACH_FINDS.find(x => x.id === extra) : null;
      return { patch: { shells: getShells(prev) + n, stats: addRest(prev, 8, now), ...(extra ? { seaFinds: addFind(prev, extra) } : {}) }, message: `🐚 조개조각 ${n}개를 주웠어요${f ? ` · ${f.icon} ${f.name}도 발견!` : ''}` };
    }
    const id = roll < 0.35 ? 'treasure_chest' : roll < 0.7 ? 'old_coin' : 'bottle_letter';
    const f = BEACH_FINDS.find(x => x.id === id)!;
    const bonus = id === 'treasure_chest' ? 20 : id === 'old_coin' ? 6 : 2;
    return { patch: { shells: getShells(prev) + bonus, seaFinds: addFind(prev, id), stats: addRest(prev, 10, now) }, message: `${f.icon} ${f.name} 발견! ${f.note} · 🐚 +${bonus}` };
  },
});

// Tap anywhere on the sea: swim, snorkel or float right there (no item needed).
TIMED_ACTIVITIES.push({
  id: 'sea',
  stationItemIds: [],
  pose: 'SWIM',
  verb: '바다 놀이',
  storyEvent: 'floated',
  courses: [
    { id: 'swim', name: '바다 수영', icon: '🏊', seconds: 45, motion: '방향키나 바다를 눌러 헤엄쳐요', description: '휴식 +10 · 자유롭게 헤엄치기', pose: 'SWIM' },
    { id: 'snorkel', name: '스노클링', icon: '🤿', seconds: 60, motion: '방향키나 바다를 눌러 헤엄쳐요', description: '휴식 +10 · 가끔 🐚 · 자유롭게 헤엄치기', pose: 'SNORKEL' },
    { id: 'float', name: '튜브 타기', icon: '🛟', seconds: 12, motion: '둥실둥실 떠다니는 중', description: '휴식 +15', pose: 'FLOAT' },
  ],
  placeAvatar: station => offshore(station, Math.min(Math.max(Math.hypot(station.position[0], station.position[2]), ISLAND_RADIUS + 4.2), ISLAND_RADIUS + 9)),
  returnAvatar: backToShore,
  complete: (prev, course, _s, roll, now) => course.id === 'float'
    ? { patch: { stats: addRest(prev, 15, now) }, message: '🛟 둥실둥실 · 휴식 +15' }
    : course.id === 'snorkel' && roll > 0.5
      ? { patch: { stats: addRest(prev, 10, now), shells: getShells(prev) + 2 }, message: '🤿 반짝이는 조개 발견! · 🐚 +2 · 휴식 +10' }
      : { patch: { stats: addRest(prev, 10, now) }, message: course.id === 'swim' ? '🏊 시원하게 헤엄쳤어요 · 휴식 +10' : '🤿 물고기랑 인사했어요 · 휴식 +10' },
});

TIMED_ACTIVITIES.push({
  id: 'swimrace',
  stationItemIds: ['swim_buoys'],
  pose: 'SWIM',
  verb: '바다 수영 레이스',
  storyEvent: 'raced',
  courses: [{ id: 'race', name: '부표까지 왕복 레이스', icon: '🏊', seconds: 12, motion: '첨벙첨벙 전력 자유형!', description: '순위에 따라 🐚 +3~8 · 휴식 +10' }],
  placeAvatar: station => local(station, 0, SWIM_LANE.from, 0),
  returnAvatar: station => inFront(station, -1.2),
  complete: (prev, _c, _s, roll, now) => {
    const [rank, pay] = roll < 0.35 ? ['🥇 1등', 8] : roll < 0.7 ? ['🥈 2등', 5] : ['🥉 3등', 3];
    return { patch: { shells: getShells(prev) + (pay as number), stats: addRest(prev, 10, now) }, message: `🏊 ${rank}으로 들어왔어요! · 🐚 +${pay} · 휴식 +10` };
  },
});

const TIDE_LIFE: CollectionEntry[] = [
  { id: 'hermit_crab', name: '소라게', icon: '🦀', note: '집을 이고 총총' },
  { id: 'anemone', name: '말미잘', icon: '🌺', note: '손끝을 대면 오므라들어요' },
  { id: 'urchin', name: '성게', icon: '🟣', note: '뾰족뾰족, 눈으로만 봐요' },
  { id: 'baby_octopus', name: '아기 문어', icon: '🐙', note: '돌 틈에 쏙 숨었어요' },
  { id: 'blue_star', name: '파란 불가사리', icon: '💙', note: '하늘색 별 하나' },
  { id: 'sea_cucumber', name: '해삼', icon: '🥒', note: '느릿느릿 꼼지락' },
];
TIMED_ACTIVITIES.push({
  id: 'tidepool',
  stationItemIds: ['tide_pool'],
  pose: 'ACT',
  verb: '조수 웅덩이 탐험',
  storyEvent: 'tidepooled',
  collectionName: '조수 웅덩이 친구들',
  collection: TIDE_LIFE,
  courses: [{ id: 'explore', name: '바위 웅덩이 들여다보기', icon: '🦀', seconds: 10, motion: '돌 밑을 살짝 들춰보는 중', description: '물이 빠진 바위틈 생물 찾기 · 휴식 +12', finds: TIDE_LIFE.map(t => t.id) }],
  placeAvatar: station => facing(station, 1.2),
  returnAvatar: station => inFront(station, -1.6),
  complete: (prev, course, _s, roll, now) => {
    const id = pick(course.finds, roll);
    const f = TIDE_LIFE.find(x => x.id === id);
    return { patch: { seaFinds: addFind(prev, id), stats: addRest(prev, 12, now) }, message: `${f?.icon} ${f?.name} 발견! ${f?.note} · 휴식 +12` };
  },
});

TIMED_ACTIVITIES.push({
  id: 'plankton',
  stationItemIds: ['plankton_cove'],
  pose: 'ACT',
  verb: '야광 플랑크톤',
  storyEvent: 'glowed',
  courses: [{ id: 'wade', name: '밤바다 걸으며 빛 만들기', icon: '✨', seconds: 14, motion: '발 닿는 곳마다 파랗게 반짝', description: '밤·새벽에만 · 휴식 +22', onlyTimes: [TimeOfDay.NIGHT, TimeOfDay.DAWN] }],
  placeAvatar: station => { const p = local(station, 0, 2.4, -0.22); return p; },
  returnAvatar: station => inFront(station, -1.2),
  complete: (prev, _c, _s, _r, now) => ({ patch: { stats: addRest(prev, 22, now) }, message: '✨ 은하수를 걷는 것 같았어요 · 휴식 +22' }),
});

TIMED_ACTIVITIES.push({
  id: 'volley',
  stationItemIds: ['volleyball_court'],
  pose: 'VOLLEY',
  verb: '비치발리볼',
  storyEvent: 'volleyed',
  courses: [{ id: 'rally', name: '덕덕이와 랠리', icon: '🏐', seconds: 12, motion: '꽥! 덕덕이가 헤딩으로 받아요', description: '덕덕이와 랠리 · 휴식 +10' }],
  placeAvatar: station => local(station, 0, -1.7, 0),
  returnAvatar: station => inFront(station, -3.4),
  complete: (prev, _c, _s, roll, now) => ({ patch: { stats: addRest(prev, 10, now) }, message: `🏐 덕덕이와 랠리 ${8 + Math.floor(roll * 15)}번 성공! 꽥꽥, 모래 위에서 신나게 · 휴식 +10` }),
});

export const KITES = [
  { id: 'ray', name: '리본 가오리연', icon: '🪁', colors: ['#ff8fb1', '#ffd6e4', '#ffd86b'] },
  { id: 'fish', name: '라벤더 물고기 연', icon: '🐟', colors: ['#b89cff', '#e3d8ff', '#ffd86b'] },
  { id: 'rainbow', name: '무지개 연', icon: '🌈', colors: ['#ff8a8a', '#ffc46b', '#ffe98a', '#8fe0a8', '#8fcfff', '#c1a6ff'] },
  { id: 'star', name: '반짝 별 연', icon: '⭐', colors: ['#ffd84a', '#fff2a8', '#ff9fb4'] },
  { id: 'heart', name: '하트 연', icon: '💗', colors: ['#ff6f91', '#ffc2d1', '#ffffff'] },
  { id: 'octopus', name: '문어 연', icon: '🐙', colors: ['#ff9f7a', '#ffd2bd', '#ff7a8a'] },
];
TIMED_ACTIVITIES.push({
  id: 'kite',
  stationItemIds: ['kite_stand'],
  pose: 'ACT',
  verb: '연날리기',
  storyEvent: 'kited',
  courses: KITES.map(k => ({ id: k.id, name: `${k.name} 날리기`, icon: k.icon, seconds: 12, motion: '바람을 타고 높이높이', description: '바닷바람에 연 날리기 · 휴식 +14' })),
  placeAvatar: station => facing(station, 1.2),
  returnAvatar: station => inFront(station, 1.6),
  complete: (prev, course, _s, _r, now) => ({ patch: { stats: addRest(prev, 14, now) }, message: `${KITES.find(k => k.id === course.id)?.icon ?? '🪁'} 하늘 높이 날았어요! · 휴식 +14` }),
});

TIMED_ACTIVITIES.push({
  id: 'paint',
  stationItemIds: ['sea_easel'],
  pose: 'PAINT',
  verb: '바다 그림 그리기',
  storyEvent: 'painted',
  courses: PAINT_SCENES.map(s => ({ id: s.id, name: `${s.name} 그리기`, icon: s.icon, seconds: 20, motion: '붓으로 슥슥, 색을 덧칠하는 중', description: '완성작은 앨범에 저장돼요 · 휴식 +20' })),
  // Stand behind the easel (local -z), looking past it at the sea.
  placeAvatar: station => local(station, 0.15, -0.55, 0),
  returnAvatar: station => inFront(station, -1.5),
  complete: (prev, course, _s, _r, now) => {
    const src = paintingDataUrl(course.id);
    const scene = PAINT_SCENES.find(s => s.id === course.id);
    return {
      patch: { stats: addRest(prev, 20, now), ...(src ? { photos: [{ src, at: now, pose: `paint:${course.id}` }, ...(prev.photos ?? [])].slice(0, MAX_PHOTOS) } : {}) },
      message: `🎨 '${scene?.name}' 완성! 앨범에 걸어뒀어요 · 휴식 +20`,
    };
  },
});
