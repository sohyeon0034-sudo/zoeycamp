import { BORA_ISLAND, GILI_ISLAND, GREEK_ISLAND, HAWAII_ISLAND, ICELAND_ISLAND, MALDIVES_ISLAND, OLUDENIZ_ISLAND, PHUKET_ISLAND } from './friendIslands';

/**
 * 여행 추천템 코너 — the second tab of the 섬 웰니스 가게.
 * Pick where you're going and when you leave; the corner shows what to wear and what to pack there,
 * and when the trip is close it shows only products marked for fast delivery.
 *
 * Same rules as the wellness shop (services/wellnessShop.ts, docs/travel-picks.md):
 * - `link` takes a 쿠팡 파트너스 link (링크 생성 → 상품 링크). Empty means "아직 연결 전".
 * - Prices are examples only and disappear once a link is set (쿠팡 prices change).
 * - `fast: true` means "this card should be a 로켓배송 product". Keep it true only if the product you
 *   link shows 로켓배송 on 쿠팡; set it to false for 직구·판매자 배송 items, or the badge would mislead.
 * - Every card carries the "광고" label and the shop shows 쿠팡's disclosure sentence on top.
 */

export type TripWhen = 'soon' | 'week' | 'later';
export const TRIP_WHEN: { id: TripWhen; label: string; hint: string }[] = [
  { id: 'soon', label: '2~3일 안에 떠나요', hint: '빠른 배송 표시가 있는 것만 보여줘요. 주문 전에 쿠팡 상품 페이지에서 도착 예정일을 꼭 확인해요.' },
  { id: 'week', label: '이번 주 안에', hint: '빠른 배송 상품을 먼저 보여줘요. 옷은 사이즈 교환할 시간까지 생각해서 지금 주문하면 좋아요.' },
  { id: 'later', label: '2주 넘게 남았어요', hint: '여유 있어요. 해외 직구 상품도 괜찮아요.' },
];

export type PickKind = 'look' | 'pack';
export interface TravelPick {
  id: string;
  kind: PickKind;
  name: string;
  blurb: string;
  /** Example price in won, shown only while the product has no link. */
  price?: number;
  emoji: string;
  tint: [string, string];
  /** Should be a 로켓배송 product (see note above). */
  fast?: boolean;
  /** 쿠팡 파트너스 link. Empty means not connected yet. */
  link?: string;
}

export interface TravelSpot {
  id: string;
  name: string;
  /** Places this covers, so players find "their" trip. */
  places: string;
  emoji: string;
  mood: string;
  /** One checked fact or plain tip worth knowing before packing. */
  tip?: string;
  /** Islands in the game that feel like this trip; tapping one sails there. */
  islands: string[];
  picks: TravelPick[];
}

const SEA: [string, string] = ['#dff4f6', '#b4e2e8'];
const SAND: [string, string] = ['#fff1d6', '#f6d9a4'];
const LEAF: [string, string] = ['#e4f2dc', '#c4e0b4'];
const PINK: [string, string] = ['#fde4ea', '#f6c3d1'];
const LILAC: [string, string] = ['#ece6fa', '#d3c8f0'];
const SNOW: [string, string] = ['#eef3fb', '#cfdcf1'];

export const TRAVEL_SPOTS: TravelSpot[] = [
  {
    id: 'sea_asia', name: '동남아 해변', places: '다낭 · 나트랑 · 푸켓 · 발리 · 세부', emoji: '🌴',
    mood: '덥고 습한 날씨, 하루의 반은 물놀이', tip: '물에 들어갈 일이 많아서 래시가드와 방수 파우치가 제일 자주 쓰여요.',
    islands: [PHUKET_ISLAND, GILI_ISLAND],
    picks: [
      { id: 'sa_linen_shirt', kind: 'look', name: '린넨 오버핏 셔츠', blurb: '수영복 위에 툭 걸치면 바로 리조트 룩.', price: 29000, emoji: '👔', tint: SAND, fast: true, link: '' },
      { id: 'sa_flower_dress', kind: 'look', name: '플라워 롱 원피스', blurb: '야자수 앞 사진은 이걸로. 구김이 덜한 소재로 골라요.', price: 39000, emoji: '👗', tint: PINK, fast: true, link: '' },
      { id: 'sa_rashguard', kind: 'look', name: '래시가드 세트', blurb: '햇볕 강한 바다에서 등이 타지 않게.', price: 45000, emoji: '🏊', tint: SEA, fast: true, link: '' },
      { id: 'sa_aqua_shoes', kind: 'pack', name: '아쿠아슈즈', blurb: '산호와 바위가 많은 해변에서 발을 지켜요.', price: 15000, emoji: '🩴', tint: SEA, fast: true, link: '' },
      { id: 'sa_dry_pouch', kind: 'pack', name: '방수 휴대폰 파우치', blurb: '호핑 투어 배 위에서도 사진을 찍어요.', price: 9900, emoji: '📱', tint: LEAF, fast: true, link: '' },
      { id: 'sa_hand_fan', kind: 'pack', name: '휴대용 미니 선풍기', blurb: '야시장 줄 설 때 은근히 제일 고마운 물건.', price: 19000, emoji: '🌀', tint: LILAC, fast: true, link: '' },
    ],
  },
  {
    id: 'pacific', name: '괌 · 하와이 · 몰디브', places: '괌 · 사이판 · 하와이 · 몰디브', emoji: '🌺',
    mood: '맑은 바다와 리조트 수영장, 스노클링', tip: '하와이에서는 2021년부터 옥시벤존·옥티녹세이트가 든 선크림을 팔지 않아요. 성분을 확인한 선크림을 챙겨 가요.',
    islands: [HAWAII_ISLAND, MALDIVES_ISLAND, BORA_ISLAND],
    picks: [
      { id: 'pc_aloha_shirt', kind: 'look', name: '알로하 셔츠', blurb: '꽃무늬 하나면 공항부터 여행 기분.', price: 32000, emoji: '🌺', tint: PINK, fast: true, link: '' },
      { id: 'pc_crochet_cover', kind: 'look', name: '크로셰 비치 커버업', blurb: '수영장에서 레스토랑까지 그대로.', price: 35000, emoji: '🧶', tint: SAND, fast: true, link: '' },
      { id: 'pc_rattan_bag', kind: 'look', name: '라탄 비치백', blurb: '타월과 선크림을 넣고 동그랗게 들어요.', price: 25000, emoji: '👜', tint: SAND, fast: true, link: '' },
      { id: 'pc_snorkel_mask', kind: 'pack', name: '풀페이스 스노클 마스크', blurb: '열대어를 보러 바로 물속으로.', price: 29000, emoji: '🤿', tint: SEA, fast: true, link: '' },
      { id: 'pc_reef_sunscreen', kind: 'pack', name: '성분 확인 선크림', blurb: '옥시벤존·옥티녹세이트가 없는 제품으로 골라요.', price: 18000, emoji: '🧴', tint: LEAF, fast: true, link: '' },
      { id: 'pc_quickdry_towel', kind: 'pack', name: '속건 비치 타월', blurb: '가볍게 접히고 금방 말라요.', price: 16000, emoji: '🏖️', tint: SEA, fast: true, link: '' },
    ],
  },
  {
    id: 'onsen', name: '일본 온천 마을', places: '유후인 · 벳푸 · 하코네 · 교토', emoji: '♨️',
    mood: '골목 산책, 노천탕, 료칸에서 느긋하게', tip: '일본 콘센트는 11자형이라 돼지코(어댑터)가 있어야 해요. 220V 전용 고데기는 일본에서 잘 안 데워져요.',
    islands: [],
    picks: [
      { id: 'on_knit_cardigan', kind: 'look', name: '가벼운 니트 가디건', blurb: '유카타 위에도, 골목 산책에도 걸치기 좋아요.', price: 35000, emoji: '🧥', tint: LILAC, fast: true, link: '' },
      { id: 'on_wide_pants', kind: 'look', name: '편한 와이드 팬츠', blurb: '하루 2만 보 걷는 날에도 편하게.', price: 29000, emoji: '👖', tint: SAND, fast: true, link: '' },
      { id: 'on_bath_pouch', kind: 'pack', name: '온천 목욕 파우치', blurb: '작은 수건과 스킨케어를 한 번에 들고 가요.', price: 12000, emoji: '👝', tint: PINK, fast: true, link: '' },
      { id: 'on_plug_adapter', kind: 'pack', name: '11자형 돼지코 어댑터', blurb: '일본 콘센트에 한국 충전기를 꽂을 때.', price: 3000, emoji: '🔌', tint: SNOW, fast: true, link: '' },
      { id: 'on_coin_purse', kind: 'pack', name: '동전 지갑', blurb: '동전을 쓸 일이 많아서 따로 있으면 편해요.', price: 9000, emoji: '🪙', tint: SAND, fast: true, link: '' },
    ],
  },
  {
    id: 'europe', name: '유럽 · 지중해', places: '파리 · 바르셀로나 · 산토리니 · 이스탄불', emoji: '🏛️',
    mood: '하루 종일 걷는 도시 여행, 노을 보는 바닷가', tip: '사람 많은 관광지에서는 앞으로 메는 가방이 마음 편해요.',
    islands: [GREEK_ISLAND, OLUDENIZ_ISLAND],
    picks: [
      { id: 'eu_shirt_dress', kind: 'look', name: '셔츠 원피스', blurb: '성당도 바닷가도 한 벌로. 허리 끈으로 분위기 바꾸기.', price: 42000, emoji: '👗', tint: SEA, fast: true, link: '' },
      { id: 'eu_scarf', kind: 'look', name: '실크 스카프', blurb: '머리에, 목에, 가방에. 사진에 색 한 점.', price: 15000, emoji: '🧣', tint: PINK, fast: true, link: '' },
      { id: 'eu_sneakers', kind: 'look', name: '쿠션 좋은 스니커즈', blurb: '돌길을 오래 걸어도 발이 덜 아파요.', price: 59000, emoji: '👟', tint: LEAF, fast: true, link: '' },
      { id: 'eu_cross_bag', kind: 'pack', name: '지퍼 크로스백', blurb: '지퍼로 닫히고 앞으로 멜 수 있는 가방.', price: 29000, emoji: '👝', tint: SAND, fast: true, link: '' },
      { id: 'eu_umbrella', kind: 'pack', name: '초경량 접이식 우산', blurb: '갑자기 비 오는 날을 대비해 가방 속에.', price: 15000, emoji: '☂️', tint: LILAC, fast: true, link: '' },
      { id: 'eu_power_bank', kind: 'pack', name: '보조배터리', blurb: '지도 보고 사진 찍다 보면 금방 닳아요. 기내에만 들고 타요.', price: 25000, emoji: '🔋', tint: SNOW, fast: true, link: '' },
    ],
  },
  {
    id: 'jeju', name: '제주', places: '애월 · 협재 · 성산 · 서귀포', emoji: '🍊',
    mood: '바람 부는 해안 드라이브, 오름, 카페 투어', tip: '바닷바람이 세게 부는 날이 많아서 얇은 겉옷 하나가 든든해요.',
    islands: [],
    picks: [
      { id: 'jj_windbreaker', kind: 'look', name: '가벼운 바람막이', blurb: '해안 산책할 때 바람을 막아 줘요. 작게 접혀요.', price: 39000, emoji: '🧥', tint: SEA, fast: true, link: '' },
      { id: 'jj_bucket_hat', kind: 'look', name: '버킷햇', blurb: '오름 위 햇볕도, 바람에 날리는 머리도.', price: 19000, emoji: '👒', tint: SAND, fast: true, link: '' },
      { id: 'jj_trail_shoes', kind: 'look', name: '가벼운 트레킹화', blurb: '오름과 올레길을 걷는 날을 위해.', price: 59000, emoji: '🥾', tint: LEAF, fast: true, link: '' },
      { id: 'jj_car_mount', kind: 'pack', name: '차량용 휴대폰 거치대', blurb: '렌터카 내비 대신 휴대폰 지도로 다닐 때.', price: 12000, emoji: '🚗', tint: SNOW, fast: true, link: '' },
      { id: 'jj_picnic_mat', kind: 'pack', name: '방수 피크닉 매트', blurb: '바다 앞 잔디에서 귤 까먹기.', price: 15000, emoji: '🧺', tint: PINK, fast: true, link: '' },
    ],
  },
  {
    id: 'snow', name: '겨울 설경 여행', places: '삿포로 · 오타루 · 아이슬란드 · 핀란드', emoji: '❄️',
    mood: '눈 쌓인 거리, 오로라, 따뜻한 온천', tip: '눈길이 미끄러운 날이 많아서 신발에 끼우는 미끄럼 방지 덧신이 있으면 마음이 놓여요.',
    islands: [ICELAND_ISLAND],
    picks: [
      { id: 'sn_heat_inner', kind: 'look', name: '발열 내의 세트', blurb: '겉옷은 가볍게, 따뜻함은 안에서.', price: 29000, emoji: '🧦', tint: PINK, fast: true, link: '' },
      { id: 'sn_neck_warmer', kind: 'look', name: '플리스 넥워머', blurb: '목만 감싸도 체감 온도가 달라요.', price: 12000, emoji: '🧣', tint: LILAC, fast: true, link: '' },
      { id: 'sn_snow_boots', kind: 'look', name: '방수 스노우 부츠', blurb: '녹은 눈에 발이 젖지 않게.', price: 69000, emoji: '🥾', tint: SNOW, fast: true, link: '' },
      { id: 'sn_shoe_grips', kind: 'pack', name: '미끄럼 방지 신발 덧신', blurb: '빙판길에서 신발 위에 끼워요.', price: 9900, emoji: '🧊', tint: SNOW, fast: true, link: '' },
      { id: 'sn_hand_warmer', kind: 'pack', name: '붙이는 핫팩', blurb: '오로라 기다리는 밤에 주머니와 등에.', price: 9900, emoji: '🔥', tint: SAND, fast: true, link: '' },
      { id: 'sn_touch_gloves', kind: 'pack', name: '터치 장갑', blurb: '장갑 낀 채로 사진 찍고 지도 보기.', price: 12000, emoji: '🧤', tint: LEAF, fast: true, link: '' },
    ],
  },
];

/** The trip that matches the island the player is visiting, if any. */
export const spotForIsland = (island?: string | null) => (island ? TRAVEL_SPOTS.find(s => s.islands.includes(island)) : undefined);

/** Picks for a spot, filtered or ordered by how soon the trip is. */
export function picksFor(spot: TravelSpot, when: TripWhen): TravelPick[] {
  if (when === 'soon') return spot.picks.filter(p => p.fast);
  if (when === 'week') return [...spot.picks].sort((a, b) => Number(!!b.fast) - Number(!!a.fast));
  return spot.picks;
}

/** Packing checklist ("챙겼어요"), kept on this device only. */
const PACKED_KEY = 'zc-travel-packed';
export function getPacked(): string[] {
  try { return JSON.parse(localStorage.getItem(PACKED_KEY) ?? '[]'); } catch { return []; }
}
export function togglePacked(id: string): string[] {
  const now = getPacked();
  const next = now.includes(id) ? now.filter(x => x !== id) : [...now, id];
  try { localStorage.setItem(PACKED_KEY, JSON.stringify(next)); } catch { /* private mode */ }
  return next;
}
