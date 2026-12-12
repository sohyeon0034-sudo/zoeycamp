import { ItemCategory, ItemBlueprint, FloorType } from './types';

export const ISLAND_THEMES = [
  { id: 'forest', name: 'Pine Forest', url: 'https://picsum.photos/id/10/800/600' },
  { id: 'beach', name: 'Sunny Beach', url: 'https://picsum.photos/id/1047/800/600' },
  { id: 'meadow', name: 'Flower Meadow', url: 'https://picsum.photos/id/28/800/600' },
  { id: 'mountain', name: 'High Peaks', url: 'https://picsum.photos/id/29/800/600' },
];

export const FLOOR_OPTIONS = [
    { id: FloorType.GRASS, name: 'Fresh Grass', color: '#57b864', icon: '🌿' },
    { id: FloorType.SNOW, name: 'Snowy Ground', color: '#f1f2f6', icon: '❄️' },
    { id: FloorType.SAND, name: 'Sandy Beach', color: '#f7d794', icon: '🏖️' },
    { id: FloorType.DIRT, name: 'Dirt Path', color: '#cd6133', icon: '🟤' },
];

export const AVAILABLE_ITEMS: ItemBlueprint[] = [
  // Plants (Nature)
  { id: 'tree_pine', name: '소나무', icon: '🌲', category: ItemCategory.PLANT },
  { id: 'tree_round', name: '둥근 나무', icon: '🌳', category: ItemCategory.PLANT },
  { id: 'tree_zelkova', name: '느티나무', icon: '🥦', category: ItemCategory.PLANT },
  { id: 'tree_birch', name: '자작나무', icon: '🎋', category: ItemCategory.PLANT },
  { id: 'tree_palm', name: '야자수', icon: '🌴', category: ItemCategory.PLANT },
  { id: 'tree_lemon', name: '레몬 나무', icon: '🍋', category: ItemCategory.PLANT },
  { id: 'tree_baobab', name: '바오밥 나무', icon: '🌳', category: ItemCategory.PLANT },
  { id: 'mini_tree', name: '작은 트리', icon: '🎄', category: ItemCategory.PLANT },
  { id: 'fairy_jar', name: '병 속 요정 전구', icon: '✨', category: ItemCategory.DECORATION },
  { id: 'tea_lights', name: '티라이트 캔들 3개', icon: '🕯️', category: ItemCategory.DECORATION },
  { id: 'glow_mushrooms', name: '빛나는 버섯', icon: '🍄', category: ItemCategory.DECORATION },
  { id: 'solar_stake', name: '정원 태양광 조명', icon: '💡', category: ItemCategory.DECORATION },
  { id: 'paper_lantern_mini', name: '작은 종이등', icon: '🏮', category: ItemCategory.DECORATION },
  { id: 'shell_lamp', name: '조개 램프', icon: '🐚', category: ItemCategory.DECORATION },
  { id: 'zen_garden', name: '돌 정원 (가레산스이)', icon: '🪨', category: ItemCategory.DECORATION },
  { id: 'stepping_stones', name: '징검돌 산책길', icon: '🪨', category: ItemCategory.DECORATION },
  { id: 'shishi_odoshi', name: '대나무 물레방아 (시시오도시)', icon: '🎋', category: ItemCategory.DECORATION },
  { id: 'herb_planter', name: '라벤더 허브 화분', icon: '🌿', category: ItemCategory.DECORATION },
  { id: 'kayak_stand', name: '카약·패들보드 대여소', icon: '🛶', category: ItemCategory.FURNITURE },
  { id: 'boat_pier', name: '보트 투어 선착장', icon: '⛵', category: ItemCategory.FURNITURE },
  { id: 'treasure_sign', name: '보물찾기 해변', icon: '🗺️', category: ItemCategory.FURNITURE },
  { id: 'swim_buoys', name: '수영 레이스 부표', icon: '🏊', category: ItemCategory.FURNITURE },
  { id: 'tide_pool', name: '조수 웅덩이', icon: '🦀', category: ItemCategory.FURNITURE },
  { id: 'plankton_cove', name: '야광 바다', icon: '✨', category: ItemCategory.FURNITURE },
  { id: 'volleyball_court', name: '비치발리볼 코트', icon: '🏐', category: ItemCategory.FURNITURE },
  { id: 'kite_stand', name: '연날리기 언덕', icon: '🪁', category: ItemCategory.FURNITURE },
  { id: 'sea_easel', name: '바다 그림 이젤', icon: '🎨', category: ItemCategory.FURNITURE },
  { id: 'ocean_swing', name: '바다 그네', icon: '🌊', category: ItemCategory.FURNITURE },
  { id: 'sand_bath', name: '모래찜질 자리', icon: '🏖️', category: ItemCategory.FURNITURE },
  { id: 'selfcare_bath', name: '셀프케어 배쓰하우스', icon: '🛁', category: ItemCategory.FURNITURE },
  { id: 'outdoor_cinema', name: '별빛 야외 영화관', icon: '🎬', category: ItemCategory.FURNITURE },
  { id: 'craft_table', name: '수공예 테이블', icon: '🧵', category: ItemCategory.FURNITURE },
  { id: 'sea_slide', name: '바다 미끄럼틀', icon: '🛝', category: ItemCategory.FURNITURE },
  { id: 'volunteer_hut', name: '봉사활동 센터', icon: '💚', category: ItemCategory.FURNITURE },
  { id: 'ukulele_stool', name: '우쿨렐레 의자', icon: '🎸', category: ItemCategory.FURNITURE },
  { id: 'photo_zone', name: '🎄 크리스마스 포토존', icon: '📸', category: ItemCategory.DECORATION },
  { id: 'photo_zone_flower', name: '꽃 아치 포토존', icon: '📸', category: ItemCategory.DECORATION },
  { id: 'xmas_tree', name: '🎄 크리스마스 트리', icon: '🎄', category: ItemCategory.DECORATION },
  { id: 'xmas_gifts', name: '🎄 선물 상자 더미', icon: '🎁', category: ItemCategory.DECORATION },
  { id: 'xmas_wreath', name: '🎄 리스 스탠드', icon: '💚', category: ItemCategory.DECORATION },
  { id: 'candy_cane_lights', name: '🎄 캔디케인 전구 아치', icon: '🍭', category: ItemCategory.DECORATION },
  { id: 'xmas_reindeer', name: '🎄 루돌프 순록', icon: '🦌', category: ItemCategory.DECORATION },
  { id: 'xmas_sleigh', name: '🎄 산타 썰매', icon: '🛷', category: ItemCategory.DECORATION },
  { id: 'gingerbread_house', name: '🎄 진저브레드 하우스', icon: '🏠', category: ItemCategory.DECORATION },
  { id: 'snow_globe', name: '🎄 스노우볼', icon: '🔮', category: ItemCategory.DECORATION },
  { id: 'tree_twin_palm', name: '쌍둥이 코코넛 야자', icon: '🌴', category: ItemCategory.PLANT },
  { id: 'tree_banana', name: '바나나 나무', icon: '🍌', category: ItemCategory.PLANT },
  { id: 'tree_traveler', name: '여인목 (부채 야자)', icon: '🪭', category: ItemCategory.PLANT },
  { id: 'tree_plumeria', name: '프랑지파니 나무', icon: '🌼', category: ItemCategory.PLANT },
  { id: 'tree_hibiscus', name: '히비스커스 덤불', icon: '🌺', category: ItemCategory.PLANT },
  { id: 'tree_monstera', name: '몬스테라', icon: '🪴', category: ItemCategory.PLANT },
  { id: 'tree_bird_paradise', name: '극락조화', icon: '🐦', category: ItemCategory.PLANT },

  // Furniture
  { id: 'bicycle', name: '민트 바구니 자전거', icon: '🚲', category: ItemCategory.VEHICLE },
  { id: 'yoga_mat', name: '힐링 요가 매트', icon: '🧘', category: ItemCategory.FURNITURE },
  { id: 'coast_arc_lamp', name: '해변 산책로 곡선 가로등', icon: '💡', category: ItemCategory.DECORATION },
  { id: 'coast_globe_lamp', name: '민트색 쌍구 가로등', icon: '💡', category: ItemCategory.DECORATION },
  { id: 'nautical_lamp', name: '유리 항구 가로등', icon: '🏮', category: ItemCategory.DECORATION },
  { id: 'coast_bollard', name: '산책로 낮은 조명', icon: '🔆', category: ItemCategory.DECORATION },
  { id: 'beach_shower', name: '해변 야외 샤워기', icon: '🚿', category: ItemCategory.DECORATION },
  { id: 'lifeguard_tower', name: '해변 구조대 타워', icon: '🛟', category: ItemCategory.DECORATION },
  { id: 'surfboard_rack', name: '파스텔 서핑보드 거치대', icon: '🏄', category: ItemCategory.DECORATION },
  { id: 'striped_parasol', name: '민트 스트라이프 파라솔', icon: '⛱️', category: ItemCategory.FURNITURE },
  { id: 'coastal_bench', name: '해변 산책로 벤치', icon: '🪑', category: ItemCategory.FURNITURE },
  { id: 'nordic_sauna', name: '북유럽 우드 사우나', icon: '🧖', category: ItemCategory.FURNITURE },
  { id: 'japanese_onsen', name: '일본식 노천 온천', icon: '♨️', category: ItemCategory.FURNITURE },
  { id: 'onsen_hinoki', name: '히노키 노천탕', icon: '🪵', category: ItemCategory.FURNITURE },
  { id: 'onsen_rock_pool', name: '돌정원 암반 온천', icon: '🪨', category: ItemCategory.FURNITURE },
  { id: 'onsen_milky', name: '우윳빛 유황 온천', icon: '🥛', category: ItemCategory.FURNITURE },
  { id: 'onsen_yuzu', name: '유자 노천탕', icon: '🍋', category: ItemCategory.FURNITURE },
  { id: 'onsen_greentea', name: '녹차 노천탕', icon: '🍵', category: ItemCategory.FURNITURE },
  { id: 'onsen_sakura', name: '벚꽃 노천탕', icon: '🌸', category: ItemCategory.FURNITURE },
  { id: 'onsen_lavender', name: '라벤더 노천탕', icon: '💜', category: ItemCategory.FURNITURE },
  { id: 'onsen_rose', name: '장미 꽃잎탕', icon: '🌹', category: ItemCategory.FURNITURE },
  { id: 'onsen_foot', name: '족욕 정자', icon: '🦶', category: ItemCategory.FURNITURE },
  { id: 'vegetable_patch', name: '나의 작은 텃밭', icon: '🌱', category: ItemCategory.PLANT },
  { id: 'outdoor_kitchen', name: '작은 야외 주방', icon: '🍳', category: ItemCategory.FURNITURE },
  { id: 'snorkel_spot', name: '스노클링 포인트', icon: '🤿', category: ItemCategory.FURNITURE },
  { id: 'reading_nook', name: '독서 의자와 책장', icon: '📚', category: ItemCategory.FURNITURE },
  { id: 'nomad_desk', name: '노마드 워크 데스크', icon: '💻', category: ItemCategory.FURNITURE },
  { id: 'fruit_tree', name: '수확하는 과일나무', icon: '🍊', category: ItemCategory.PLANT },
  { id: 'swim_ring_stand', name: '튜브 놀이 거치대', icon: '🛟', category: ItemCategory.FURNITURE },
  { id: 'bungeoppang_cart', name: '붕어빵 노점', icon: '🐟', category: ItemCategory.FURNITURE },
  { id: 'star_blanket', name: '별 보기 담요와 망원경', icon: '🔭', category: ItemCategory.FURNITURE },
  { id: 'fishing_spot', name: '작은 낚시 데크', icon: '🎣', category: ItemCategory.FURNITURE },
  { id: 'singing_bowl', name: '명상 싱잉볼', icon: '🔔', category: ItemCategory.DECORATION },
  { id: 'blue_lagoon', name: '블루라군 온천', icon: '🩵', category: ItemCategory.FURNITURE },
  { id: 'outrigger_canoe', name: '아우트리거 카누', icon: '🛶', category: ItemCategory.DECORATION },
  { id: 'palm_hammock', name: '야자수 해먹', icon: '🌴', category: ItemCategory.FURNITURE },
  { id: 'cocktail_bar', name: '그라데이션 칵테일 바', icon: '🍹', category: ItemCategory.FURNITURE },
  { id: 'bali_parasol', name: '발리 태슬 파라솔', icon: '⛱️', category: ItemCategory.FURNITURE },
  { id: 'bali_daybed', name: '리조트 데이베드', icon: '🛋️', category: ItemCategory.FURNITURE },
  { id: 'bamboo_screen', name: '대나무 파티션', icon: '🎋', category: ItemCategory.FURNITURE },
  { id: 'flower_bowl', name: '프랑지파니 꽃 수반', icon: '🌺', category: ItemCategory.DECORATION },
  { id: 'stone_lantern', name: '발리 석등', icon: '🏮', category: ItemCategory.DECORATION },
  { id: 'festoon_lights', name: '감성 전구 가랜드', icon: '💡', category: ItemCategory.DECORATION },
  { id: 'bamboo_torch', name: '대나무 횃불 조명', icon: '🔥', category: ItemCategory.DECORATION },
  { id: 'rain_shelter', name: '비를 피하는 오두막', icon: '🛖', category: ItemCategory.FURNITURE },
  { id: 'sunbed', name: '선베드', icon: '🏖️', category: ItemCategory.FURNITURE },
  { id: 'picnic_mat', name: '피크닉 매트', icon: '🏁', category: ItemCategory.FURNITURE },
  { id: 'orange_mat', name: '동그란 매트', icon: '🟠', category: ItemCategory.FURNITURE },
  { id: 'camping_chair', name: '캠핑 의자', icon: '🪑', category: ItemCategory.FURNITURE },
  { id: 'camping_table', name: '캠핑 테이블', icon: '🪵', category: ItemCategory.FURNITURE },
  { id: 'camping_box', name: '수납 상자', icon: '📦', category: ItemCategory.FURNITURE },
  { id: 'picnic_table_small', name: '피크닉 테이블', icon: '🧺', category: ItemCategory.FURNITURE },
  
  // Decoration
  { id: 'snowman', name: '눈사람', icon: '☃️', category: ItemCategory.DECORATION },
  { id: 'snow_pile', name: '쌓인 눈', icon: '❄️', category: ItemCategory.DECORATION },
  { id: 'lantern', name: '캠핑 랜턴', icon: '🏮', category: ItemCategory.DECORATION },
  { id: 'wood_lamp', name: '원목 가로등', icon: '💡', category: ItemCategory.DECORATION },
  { id: 'candle', name: '촛불', icon: '🕯️', category: ItemCategory.DECORATION },
  { id: 'flashlight', name: '손전등', icon: '🔦', category: ItemCategory.DECORATION },
  { id: 'campfire', name: '모닥불', icon: '🔥', category: ItemCategory.DECORATION },
  { id: 'duck_float', name: '오리 튜브', icon: '🛟', category: ItemCategory.DECORATION },
  { id: 'duck_feet', name: '오리 장식', icon: '🦆', category: ItemCategory.DECORATION },
  { id: 'pond', name: '작은 연못', icon: '💧', category: ItemCategory.DECORATION },
  { id: 'sandcastle', name: '모래성', icon: '🏰', category: ItemCategory.DECORATION },
  { id: 'surfboard', name: '서핑보드', icon: '🏄', category: ItemCategory.DECORATION },
  { id: 'gingham_diary', name: '체크무늬 다이어리', icon: '📔', category: ItemCategory.DECORATION },
  { id: 'lily_phonograph', name: '백합 축음기', icon: '📻', category: ItemCategory.FURNITURE },
  { id: 'beach_pool', name: '비치뷰 인피니티 풀', icon: '🏊', category: ItemCategory.FURNITURE },
  { id: 'mailbox', name: '우편함', icon: '📮', category: ItemCategory.DECORATION },
  { id: 'teddy_bear', name: '곰 인형', icon: '🧸', category: ItemCategory.DECORATION },
  { id: 'books', name: '책 더미', icon: '📚', category: ItemCategory.DECORATION },
  { id: 'radio', name: '레트로 라디오', icon: '📻', category: ItemCategory.DECORATION },
  { id: 'game_console', name: '게임기', icon: '🎮', category: ItemCategory.DECORATION },
  { id: 'laptop', name: '노트북', icon: '💻', category: ItemCategory.DECORATION },
  { id: 'suitcase', name: '분홍 캐리어', icon: '🧳', category: ItemCategory.DECORATION },
  { id: 'first_aid', name: '구급 상자', icon: '⛑️', category: ItemCategory.DECORATION },

  // Food
  { id: 'coffee_cup', name: '테이크아웃 커피', icon: '🥤', category: ItemCategory.FOOD },
  { id: 'marshmallow', name: '마시멜로', icon: '🍡', category: ItemCategory.FOOD },
  { id: 'tangerine', name: '귤', icon: '🍊', category: ItemCategory.FOOD },
  { id: 'tteokbokki', name: '떡볶이', icon: '🍢', category: ItemCategory.FOOD },
  { id: 'pineapple_skewer', name: '파인애플 꼬치', icon: '🍍', category: ItemCategory.FOOD },
  { id: 'asparagus_skewer', name: '아스파라거스 꼬치', icon: '🥦', category: ItemCategory.FOOD },
  { id: 'coconut_juice', name: '코코넛 주스', icon: '🥥', category: ItemCategory.FOOD },
  { id: 'pot', name: '요리 냄비', icon: '🍲', category: ItemCategory.FOOD },
  { id: 'coffee_pot', name: '드립 커피포트', icon: '☕', category: ItemCategory.FOOD },
  { id: 'camping_burner', name: '캠핑 버너', icon: '🍳', category: ItemCategory.FOOD },
  { id: 'ramen_pot', name: '라면 양은 냄비', icon: '🍜', category: ItemCategory.FOOD },
  { id: 'spoon_chopsticks', name: '수저 세트', icon: '🥢', category: ItemCategory.FOOD },
  { id: 'choco_cookie', name: '피스타치오 초코 쿠키', icon: '🍪', category: ItemCategory.FOOD },
];

// --- Female Avatar Assets ---
export const AVATAR_OUTFITS = [
  { id: 'LAVENDER_CARDIGAN', name: '라벤더 크롭 가디건 + 새틴 스커트', icon: '💜' },
  { id: 'WHITE_TOWEL_WRAP', name: '하얀 수건 두르기', icon: '🧖' },
  { id: 'WHITE_LONG_DRESS', name: '흰 롱 원피스', icon: '🤍' },
  { id: 'OFFSHOULDER_SKIRT', name: '숄더넥 블라우스 + 플리츠 치마', icon: '🎀' },
  { id: 'GREEN_TANK_FLORAL', name: '풀색 나시 + 노란 꽃무늬 치마', icon: '🌼' },
  { id: 'GREEN_ONEPIECE', name: 'Green Onepiece', icon: '💚' },
  { id: 'BURGUNDY_SWEAT_JEAN_SKIRT', name: 'Burgundy Sweat + Denim Skirt', icon: '👚' },
  { id: 'JEANS_BLOUSE', name: 'Jeans & White', icon: '👖' },
  { id: 'YELLOW_SHORTS', name: 'Yellow & Black', icon: '👕' },
  { id: 'BLACK_CHIC', name: '올블랙 드레스', icon: '🖤' },
  { id: 'GPP_HOODIE', name: 'gpp 회색 후디', icon: '🩶' },
  { id: 'PINK_BIKINI', name: 'Pink Bikini', icon: '👙' },
  { id: 'SKY_BIKINI_SKIRT', name: 'Sky Bikini + Skirt', icon: '💙' },
  { id: 'PURPLE_BIKINI_GRADIENT_SKIRT', name: 'Purple Bikini + Gradient Skirt', icon: '💜' },
  { id: 'BLACK_ONEPIECE', name: 'Black Swimsuit', icon: '🩱' },
  { id: 'NEON_ONEPIECE', name: '네온 그라데이션 수영복', icon: '🌈' },
];

export const AVATAR_SHOES = [
  { id: 'RED_CANVAS', name: 'Red Canvas', icon: '👟' },
  { id: 'BLACK_BOOTS', name: 'Black Boots', icon: '👢' },
  { id: 'COGNAC_KNEE_BOOTS', name: '코냑 롱부츠', icon: '👢' },
  { id: 'CREAM_FLUFFY_BOOTS', name: '크림 털부츠', icon: '🧦' },
  { id: 'GREEN_SNEAKERS', name: 'Green Kicks', icon: '🟢' },
  { id: 'BLACK_SANDALS', name: 'Sandals', icon: '🩴' },
  { id: 'BAREFOOT', name: 'Barefoot', icon: '🦶' },
];

export const AVATAR_HAIRSTYLES = [
  { id: 'SHORT', name: 'Bob', icon: '👩🏻‍🦰' },
  { id: 'LONG', name: 'Long', icon: '👩🏻' },
  { id: 'PONYTAIL', name: 'Ponytail', icon: '👱🏻‍♀️' },
  { id: 'PONYTAIL_PINK', name: 'Ponytail (Pink Tie)', icon: '🎀' },
  { id: 'BUN_GREEN', name: 'Top Bun (Green Tie)', icon: '🟢' },
  { id: 'HIPPIE', name: 'Hippie Perm', icon: '🌀' },
];

export const AVATAR_ACCESSORIES = [
  { id: 'RIBBON_BOW', name: '크림 리본 핀', icon: '🎀' },
  { id: 'HEADPHONES_NECK', name: '목에 건 헤드폰', icon: '🎧' },
  { id: 'FLOWER_LEI', name: '하와이 꽃 목걸이', icon: '🌺' },
  { id: 'HAT', name: 'Cap', icon: '🧢' },
  { id: 'HEADSET', name: 'Headset', icon: '🎧' },
  { id: 'EARRINGS', name: 'Earrings', icon: '✨' },
  { id: 'EARRINGS_HOOP', name: 'Hoop Earrings', icon: '⭕' },
  { id: 'FLOWER_PIN', name: 'Aloha Flower', icon: '🌺' },
  { id: 'SHELL_NECKLACE', name: '조개 목걸이', icon: '🐚' },
  { id: 'SCARF_WHITE', name: '흰색 얇은 스카프', icon: '🤍' },
  { id: 'SCARF_BLACK', name: '검은색 얇은 스카프', icon: '🖤' },
  { id: 'FLORAL_CAP', name: 'Floral Swim Cap', icon: '🌸' },
];

// --- Male Partner Assets ---
export const PARTNER_OUTFITS = [
  { id: 'WHITE_TOWEL_WRAP', name: '하얀 수건 두르기', icon: '🧖' },
    { id: 'BLACK_SUIT', name: 'Black Suit', icon: '🕴️' },
    { id: 'WHITE_SHIRT_JEANS', name: 'White & Jeans', icon: '👕' },
    { id: 'NAVY_HOODIE', name: 'Navy Hoodie', icon: '🧥' },
    { id: 'GREY_HOODIE', name: 'Grey Hoodie', icon: '🌪️' },
    { id: 'GPP_HOODIE', name: 'gpp 회색 후디', icon: '🩶' },
    { id: 'BLACK_BOXERS', name: 'Swim Shorts', icon: '🩳' },
    { id: 'BLACK_RASHGUARD', name: 'Rashguard', icon: '🏄' },
];

export const PARTNER_SHOES = [
    { id: 'GREY_SNEAKERS', name: 'Grey Kicks', icon: '👟' },
    { id: 'BLACK_SNEAKERS_M', name: 'Black Kicks', icon: '👞' },
    { id: 'BAREFOOT', name: 'Barefoot', icon: '🦶' },
];

export const PARTNER_HAIRSTYLES = [
    { id: 'SHORT', name: 'Bob', icon: '👦🏻' },
    { id: 'LONG', name: 'Long', icon: '🧑🏻' },
    { id: 'PONYTAIL', name: 'Ponytail', icon: '🧑🏻‍🦱' },
];

export const PARTNER_ACCESSORIES = [
    { id: 'FLOWER_LEI', name: '하와이 꽃 목걸이', icon: '🌺' },
    { id: 'GLASSES', name: 'Glasses', icon: '👓' },
    { id: 'HEADSET_WHITE', name: 'Headset', icon: '🎧' },
    { id: 'WATCH', name: 'Watch', icon: '⌚' },
    { id: 'KEYBOARD', name: 'Keyboard', icon: '⌨️' },
];

export const AVATAR_BLUSH = [
  { id: 'NONE', name: 'None', icon: '😐' },
  { id: 'HOT_PINK', name: 'Hot Pink', icon: '😳' },
];

export const PET_TYPES = [
  { type: 'Maltese', icon: '🐶', label: '말티즈', blurb: '하얀 솜털, 다정한 눈빛', names: ['구름', '솜이', '뭉치'] },
  { type: 'Dachshund', icon: '🌭', label: '닥스훈트', blurb: '짧은 다리, 긴 허리', names: ['소시지', '초코', '롱이'] },
  { type: 'Poodle', icon: '🐩', label: '푸들', blurb: '살구빛 폼폼 헤어', names: ['살구', '몽글', '푸딩'] },
  { type: 'Bichon', icon: '☁️', label: '비숑', blurb: '동그란 솜사탕 머리', names: ['마시멜로', '솜사탕', '보리'] },
  { type: 'Shiba', icon: '🐕', label: '시바', blurb: '도도한 말린 꼬리', names: ['콩이', '단풍', '시월'] },
  { type: 'ShihTzu', icon: '🎀', label: '시츄', blurb: '찰랑이는 비단털과 리본', names: ['리본', '꿀떡', '모찌'] },
  { type: 'Chihuahua', icon: '🐾', label: '치와와', blurb: '큰 귀, 큰 눈, 작은 용기', names: ['땅콩', '쪼꼬', '도토리'] },
  { type: 'Cocker', icon: '🦮', label: '코카스파니엘', blurb: '웨이브 귀가 찰랑찰랑', names: ['버터', '카라멜', '해피'] },
  { type: 'CheeseCat', icon: '🐱', label: '치즈냥', blurb: '줄무늬 오렌지 고양이', names: ['치즈', '귤이', '호박'] },
  { type: 'SpottedCat', icon: '🐆', label: '얼룩냥', blurb: '회색 얼룩무늬 고양이', names: ['얼룩이', '먹물', '나비'] },
  { type: 'Koala', icon: '🐨', label: '코알라', blurb: '유칼립투스를 꼭 안은', names: ['유칼', '포근이', '코코'] },
  { type: 'Quokka', icon: '🐻', label: '쿼카', blurb: '세상에서 제일 행복한 미소', names: ['방긋', '쿼콩', '스마일'] },
  { type: 'Turtle', icon: '🐢', label: '거북이', blurb: '느긋함의 대명사', names: ['느림보', '꼬북', '모래'] },
  { type: 'WhiteBird', icon: '🕊️', label: '하얀 새', blurb: '고개를 갸웃갸웃', names: ['하양', '깃털', '봄비'] },
];

export const TENT_PATTERNS = [
    { id: 'MINT_STRIPES', name: '민트 해변 스트라이프', icon: '🌊' },
    { id: 'PEACH_SCALLOP', name: '복숭아 스캘럽', icon: '🍑' },
    { id: 'LEMON_GINGHAM', name: '레몬 깅엄', icon: '🍋' },
    { id: 'LILAC_DAISY', name: '라일락 데이지', icon: '🌼' },
    { id: 'SKY_CLOUD', name: '하늘 구름', icon: '☁️' },
    { id: 'SAGE_SPRIG', name: '세이지 새싹', icon: '🌿' },
    { id: 'CORAL_WAVE', name: '코랄 물결', icon: '🪸' },
    { id: 'CREAM_BERRY', name: '크림 딸기', icon: '🍓' },
];

export const RUG_OPTIONS = [
    { id: 'CLOUD_SHAG', name: '구름 털러그', icon: '☁️' },
    { id: 'PASTEL_RINGS', name: '파스텔 링 러그', icon: '🌈' },
    { id: 'JUTE_ROUND', name: '라탄 원형 러그', icon: '🧺' },
    { id: 'BERBER', name: '베르베르 다이아', icon: '🔶' },
    { id: 'MINT_CHECK', name: '민트 체크 러그', icon: '🟩' },
    { id: 'DAISY_MAT', name: '데이지 꽃 러그', icon: '🌼' },
];

/** Items that only arrive as gifts (not in the shop). */
export const GIFT_ITEMS: ItemBlueprint[] = [
  { id: 'birthday_cake', name: '생일 케이크', icon: '🎂', category: ItemCategory.FOOD },
];
